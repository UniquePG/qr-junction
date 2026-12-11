import { prisma } from "../lib/prisma";
import { ensureDeliveryQr } from "../lib/restaurant/delivery";

async function main() {
  const r = await prisma.restaurant.findFirst({
    where: { id: 1 },
    select: { id: true, name: true, userId: true },
  });
  const ch = await prisma.restaurantDeliveryChannel.findUnique({ where: { restaurantId: 1 } });
  if (!r || !ch) throw new Error("missing fixture");

  const qr = await ensureDeliveryQr({
    restaurantId: r.id,
    ownerUserId: r.userId,
    restaurantName: r.name,
    menuId: ch.menuId,
    channelId: ch.id,
    qrCodeId: ch.qrCodeId,
    shareSlug: ch.shareSlug,
  });
  const row = await prisma.qRCode.findUnique({ where: { id: qr.qrCodeId } });
  if (!row) throw new Error("qr missing");

  console.log("TYPE", row.type);
  console.log("SHORT", row.shortCode);
  console.log("DEST", JSON.stringify(row.destination));

  const res = await fetch(`http://127.0.0.1:3000/q/${row.shortCode}`, { redirect: "manual" });
  console.log("HTTP", res.status);
  console.log("LOC", res.headers.get("location"));

  const okType = row.type === "RESTAURANT_DELIVERY";
  const loc = res.headers.get("location") || "";
  const okRedirect =
    (res.status === 307 || res.status === 302 || res.status === 308) &&
    loc.includes(`/order/${qr.shareSlug || ch.shareSlug}`);
  console.log(okType && okRedirect ? "PASS QR ensure + redirect" : "FAIL QR ensure + redirect");
  if (!(okType && okRedirect)) process.exitCode = 1;
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
