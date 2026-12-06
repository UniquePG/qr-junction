import { NextResponse } from "next/server";
import { Prisma, QRStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { restaurantAuth, restaurantErrorResponse } from "@/lib/restaurant/http";
import { auditFromContext, clientIp } from "@/lib/restaurant/audit";
import type { RestaurantContext } from "@/lib/restaurant/access";
import {
  normalizeQrCardDesign,
  type QrCardDesign,
} from "@/lib/restaurant/qrCardDesign";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

async function readQrCardDesign(restaurantId: number): Promise<unknown> {
  const row = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: { qrCardDesign: true },
  });
  return row?.qrCardDesign ?? null;
}

async function writeQrCardDesign(restaurantId: number, design: QrCardDesign) {
  await prisma.restaurant.update({
    where: { id: restaurantId },
    data: { qrCardDesign: design as Prisma.InputJsonValue },
  });
}

export async function GET(request: Request) {
  try {
    const auth = await restaurantAuth(request, ["tables.view", "menu.update"]);
    if (auth.error) return auth.error;
    const restaurantId = auth.ctx.restaurant.id;
    const raw = await readQrCardDesign(restaurantId);
    const design = normalizeQrCardDesign(raw);
    return NextResponse.json({ success: true, design });
  } catch (error: unknown) {
    return restaurantErrorResponse(error, "Internal Server Error");
  }
}

/**
 * Save restaurant-wide QR card design and cascade QR colors/logo
 * to venue table + menu QR codes that do not have a cardOverride.
 */
export async function PUT(request: Request) {
  try {
    const auth = await restaurantAuth(request, ["tables.manage", "menu.update"]);
    if (auth.error) return auth.error;
    return handleSave(request, auth.ctx);
  } catch (error: unknown) {
    return restaurantErrorResponse(error, "Internal Server Error");
  }
}

async function handleSave(request: Request, ctx: RestaurantContext) {
  const body = await request.json();
  const menuTheme = typeof body.menuTheme === "string" ? body.menuTheme : null;
  const design = normalizeQrCardDesign(body.design, menuTheme);
  const cascadeColors = body.cascadeColors !== false;
  const restaurantId = ctx.restaurant.id;

  await writeQrCardDesign(restaurantId, design);

  let cascaded = 0;
  if (cascadeColors) {
    const qrs = await prisma.qRCode.findMany({
      where: {
        restaurantId,
        status: { not: QRStatus.DELETED },
      },
      select: { id: true, customDesign: true },
    });

    for (const qr of qrs) {
      const custom = isRecord(qr.customDesign) ? { ...qr.customDesign } : {};
      if (isRecord(custom.cardOverride)) continue;

      const nextCustom = {
        ...custom,
        logoPreset: design.logoPreset,
      };

      await prisma.qRCode.update({
        where: { id: qr.id },
        data: {
          fgColor: design.fgColor,
          bgColor: design.bgColor,
          logoUrl: design.logoUrl,
          customDesign: nextCustom as Prisma.InputJsonValue,
        },
      });
      cascaded += 1;
    }
  }

  auditFromContext(ctx, {
    action: "qr_card_design.update",
    resourceType: "restaurant",
    resourceId: restaurantId,
    summary: `Updated restaurant QR card design (${design.themeId})`,
    meta: { themeId: design.themeId, cascaded },
    ip: clientIp(request),
  });

  try {
    const { cacheDel } = await import("@/lib/cache/redis");
    const { restaurantCacheKey } = await import("@/lib/cache/keys");
    await cacheDel(restaurantCacheKey(restaurantId, "tables"));
  } catch {
    /* cache optional */
  }

  return NextResponse.json({
    success: true,
    design: design as QrCardDesign,
    cascaded,
  });
}
