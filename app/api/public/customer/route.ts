import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { newCustomerPublicId } from "@/lib/orders/ids";
import { normalizePhone, phoneLookupVariants, toE164Input } from "@/lib/phone";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const phoneRaw = new URL(request.url).searchParams.get("phone")?.trim() || "";
  const variants = phoneLookupVariants(phoneRaw);
  if (!variants.length) {
    return NextResponse.json({ error: "Add a mobile number." }, { status: 400 });
  }

  const customer = await prisma.customer.findFirst({
    where: { phone: { in: variants } },
    select: {
      name: true,
      phone: true,
      addressLine1: true,
      addressLine2: true,
      city: true,
      district: true,
      state: true,
      postalCode: true,
      country: true,
      deliveryNotes: true,
    },
  });

  if (!customer) {
    return NextResponse.json({ customer: null });
  }

  return NextResponse.json({
    customer: {
      name: customer.name,
      phone: toE164Input(customer.phone) || customer.phone,
      address: customer.addressLine1
        ? {
            addressLine1: customer.addressLine1 || "",
            addressLine2: customer.addressLine2 || "",
            city: customer.city || "",
            district: customer.district || "",
            state: customer.state || "",
            postalCode: customer.postalCode || "",
            country: customer.country || "India",
            deliveryNotes: customer.deliveryNotes || "",
          }
        : null,
    },
  });
}

export async function PUT(request: Request) {
  const body = await request.json().catch(() => ({}));
  const name = String(body.name || "").replace(/\s+/g, " ").trim().slice(0, 60);
  const phone = normalizePhone(String(body.phone || ""));
  if (name.length < 1) {
    return NextResponse.json({ error: "Add a name." }, { status: 400 });
  }
  if (phone.length < 11 || phone.length > 15) {
    return NextResponse.json({ error: "Add a valid mobile number with country code." }, { status: 400 });
  }

  const address =
    body.address && typeof body.address === "object"
      ? {
          addressLine1: String(body.address.addressLine1 || "").trim().slice(0, 160) || null,
          addressLine2: String(body.address.addressLine2 || "").trim().slice(0, 160) || null,
          city: String(body.address.city || "").trim().slice(0, 80) || null,
          district: String(body.address.district || "").trim().slice(0, 80) || null,
          state: String(body.address.state || "").trim().slice(0, 80) || null,
          postalCode: String(body.address.postalCode || "").replace(/\s+/g, "").slice(0, 12) || null,
          country: String(body.address.country || "India").trim().slice(0, 80) || "India",
          deliveryNotes:
            String(body.address.deliveryNotes || "").replace(/\s+/g, " ").trim().slice(0, 160) || null,
        }
      : null;

  const variants = phoneLookupVariants(phone);
  const existing = await prisma.customer.findFirst({
    where: { phone: { in: variants } },
    select: { id: true, phone: true, publicId: true },
  });

  const data = {
    name,
    phone,
    ...(address
      ? {
          addressLine1: address.addressLine1,
          addressLine2: address.addressLine2,
          city: address.city,
          district: address.district,
          state: address.state,
          postalCode: address.postalCode,
          country: address.country,
          deliveryNotes: address.deliveryNotes,
        }
      : {}),
  };

  const customer = existing
    ? await prisma.customer.update({ where: { id: existing.id }, data })
    : await prisma.customer.create({
        data: {
          ...data,
          publicId: newCustomerPublicId(),
        },
      });

  return NextResponse.json({
    customer: {
      name: customer.name,
      phone: toE164Input(customer.phone) || customer.phone,
      address: customer.addressLine1
        ? {
            addressLine1: customer.addressLine1 || "",
            addressLine2: customer.addressLine2 || "",
            city: customer.city || "",
            district: customer.district || "",
            state: customer.state || "",
            postalCode: customer.postalCode || "",
            country: customer.country || "India",
            deliveryNotes: customer.deliveryNotes || "",
          }
        : null,
    },
  });
}
