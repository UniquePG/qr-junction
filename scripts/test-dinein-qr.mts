import { prisma } from "../lib/prisma";

async function main() {
  const menuQr = await prisma.qRCode.findFirst({
    where: { type: "RESTAURANT_MENU", restaurantId: 1, status: "ACTIVE" },
    select: { shortCode: true },
  });
  if (!menuQr) {
    console.log("SKIP no menu QR");
    return;
  }
  const res = await fetch(`http://127.0.0.1:3000/q/${menuQr.shortCode}`, { redirect: "manual" });
  const loc = res.headers.get("location") || "";
  console.log("MENU_QR", res.status, loc);
  const ok =
    (res.status === 307 || res.status === 302 || res.status === 308) && loc.includes("/menu/");
  console.log(ok ? "PASS dine-in menu QR still redirects to /menu/" : "FAIL menu QR");
  if (!ok) process.exitCode = 1;
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
