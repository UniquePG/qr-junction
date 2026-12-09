import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionDbUser } from "@/lib/authHelper";
import { publicUser } from "@/lib/otp";
import { isSuiteId } from "@/lib/auth/suites";

export async function PATCH(request: Request) {
  try {
    const user = await getSessionDbUser(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Invalid body." }, { status: 400 });
    }

    if (!Object.prototype.hasOwnProperty.call(body, "defaultSuite")) {
      return NextResponse.json({ error: "defaultSuite is required." }, { status: 400 });
    }

    const raw = (body as { defaultSuite?: unknown }).defaultSuite;
    let defaultSuite: "PLATFORM" | "RESTAURANT" | "REVIEWS" | null = null;
    if (raw !== null) {
      if (!isSuiteId(raw)) {
        return NextResponse.json(
          { error: "defaultSuite must be PLATFORM, RESTAURANT, REVIEWS, or null." },
          { status: 400 },
        );
      }
      defaultSuite = raw;
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        defaultSuite,
        suiteChosenAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      user: publicUser(updated),
    });
  } catch (error) {
    console.error("user/preferences failed:", error);
    return NextResponse.json({ error: "Failed to update preferences." }, { status: 500 });
  }
}
