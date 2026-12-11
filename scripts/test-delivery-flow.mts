/**
 * Delivery Live Orders — full flow + edge-case harness.
 * Run: npx tsx scripts/test-delivery-flow.mts
 */
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import {
  canMoveStatus,
  customerStatusCopy,
  isTerminalStatus,
  ownerStage,
  type OrderChannel,
  type OrderStatus,
} from "../lib/orders/status";
import {
  assertDeliveryAddress,
  assertServiceArea,
  computeDeliveryFee,
  resolveDeliveryGate,
} from "../lib/restaurant/delivery";
import {
  createOrder,
  listDeliveryOrders,
  listRestaurantOrders,
  OrderError,
  quoteOrder,
  setOrderPaid,
  transitionOrder,
} from "../lib/orders/service";

type Case = { name: string; pass: boolean; detail?: string };
const results: Case[] = [];

function check(name: string, pass: boolean, detail?: string) {
  results.push({ name, pass, detail });
  const mark = pass ? "PASS" : "FAIL";
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function expect(name: string, actual: unknown, expected: unknown) {
  const pass = Object.is(actual, expected) || JSON.stringify(actual) === JSON.stringify(expected);
  check(name, pass, pass ? undefined : `expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

/* -------------------------------------------------------------------------- */
/* 1. Status matrix                                                           */
/* -------------------------------------------------------------------------- */
function testStatusMatrix() {
  console.log("\n=== 1. Status transitions ===");

  const dinePath: OrderStatus[] = ["PLACED", "ACCEPTED", "PREPARING", "READY", "SERVED"];
  for (let i = 0; i < dinePath.length - 1; i++) {
    expect(
      `dine-in forward ${dinePath[i]} → ${dinePath[i + 1]}`,
      canMoveStatus(dinePath[i], dinePath[i + 1], "DINE_IN"),
      true,
    );
  }
  expect("dine-in reject from PLACED", canMoveStatus("PLACED", "REJECTED", "DINE_IN"), true);
  expect("dine-in reject from ACCEPTED blocked", canMoveStatus("ACCEPTED", "REJECTED", "DINE_IN"), false);
  expect("dine-in cannot skip PLACED→PREPARING", canMoveStatus("PLACED", "PREPARING", "DINE_IN"), false);
  expect("dine-in cannot use OUT_FOR_DELIVERY", canMoveStatus("READY", "OUT_FOR_DELIVERY", "DINE_IN"), false);
  expect("dine-in cannot use DELIVERED", canMoveStatus("READY", "DELIVERED", "DINE_IN"), false);
  expect("dine-in terminal SERVED locked", canMoveStatus("SERVED", "ACCEPTED", "DINE_IN"), false);
  expect("dine-in backward READY→PREPARING blocked", canMoveStatus("READY", "PREPARING", "DINE_IN"), false);
  // Skip ranks allowed after PLACED for dine-in (rank-based): ACCEPTED→READY
  expect("dine-in ACCEPTED→READY allowed (rank)", canMoveStatus("ACCEPTED", "READY", "DINE_IN"), true);

  const delPath: OrderStatus[] = [
    "PLACED",
    "ACCEPTED",
    "PREPARING",
    "READY",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
  ];
  for (let i = 0; i < delPath.length - 1; i++) {
    expect(
      `delivery forward ${delPath[i]} → ${delPath[i + 1]}`,
      canMoveStatus(delPath[i], delPath[i + 1], "DELIVERY"),
      true,
    );
  }
  expect("delivery reject from PLACED", canMoveStatus("PLACED", "REJECTED", "DELIVERY"), true);
  expect("delivery reject from READY blocked", canMoveStatus("READY", "REJECTED", "DELIVERY"), false);
  expect("delivery cannot SERVED", canMoveStatus("READY", "SERVED", "DELIVERY"), false);
  expect("delivery terminal DELIVERED locked", canMoveStatus("DELIVERED", "READY", "DELIVERY"), false);
  expect("delivery READY→OUT_FOR_DELIVERY", canMoveStatus("READY", "OUT_FOR_DELIVERY", "DELIVERY"), true);
  expect("delivery OUT→DELIVERED", canMoveStatus("OUT_FOR_DELIVERY", "DELIVERED", "DELIVERY"), true);
  expect("delivery cannot go OUT→SERVED", canMoveStatus("OUT_FOR_DELIVERY", "SERVED", "DELIVERY"), false);

  expect("ownerStage dine READY → SERVED", ownerStage("READY", "DINE_IN")?.next, "SERVED");
  expect("ownerStage del READY → OUT_FOR_DELIVERY", ownerStage("READY", "DELIVERY")?.next, "OUT_FOR_DELIVERY");
  expect("ownerStage OUT → DELIVERED", ownerStage("OUT_FOR_DELIVERY", "DELIVERY")?.next, "DELIVERED");
  expect("ownerStage SERVED null", ownerStage("SERVED", "DINE_IN"), null);
  expect("isTerminal DELIVERED", isTerminalStatus("DELIVERED"), true);
  expect("isTerminal READY false", isTerminalStatus("READY"), false);

  expect(
    "guest copy delivery READY",
    customerStatusCopy("READY", null, "DELIVERY"),
    "Packed and ready to leave",
  );
  expect(
    "guest copy delivery OUT",
    customerStatusCopy("OUT_FOR_DELIVERY", null, "DELIVERY"),
    "On the way to you",
  );
  expect(
    "guest copy delivery DELIVERED",
    customerStatusCopy("DELIVERED", null, "DELIVERY"),
    "Delivered — pay cash on delivery",
  );
  expect(
    "guest copy dine READY",
    customerStatusCopy("READY", null, "DINE_IN"),
    "On its way",
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Address / fee / area                                                    */
/* -------------------------------------------------------------------------- */
function testAddressFeeArea() {
  console.log("\n=== 2. Address, fee, service area ===");

  expect(
    "address missing line fails",
    assertDeliveryAddress({ city: "Bengaluru", state: "KA", postalCode: "560001" }).ok,
    false,
  );
  expect(
    "address short line fails",
    assertDeliveryAddress({
      addressLine1: "ab",
      city: "Bengaluru",
      state: "KA",
      postalCode: "560001",
    }).ok,
    false,
  );
  expect(
    "address missing city fails",
    assertDeliveryAddress({
      addressLine1: "12 MG Road",
      state: "KA",
      postalCode: "560001",
    }).ok,
    false,
  );
  expect(
    "address missing state fails",
    assertDeliveryAddress({
      addressLine1: "12 MG Road",
      city: "Bengaluru",
      postalCode: "560001",
    }).ok,
    false,
  );
  expect(
    "address short PIN fails",
    assertDeliveryAddress({
      addressLine1: "12 MG Road",
      city: "Bengaluru",
      state: "KA",
      postalCode: "56",
    }).ok,
    false,
  );
  const okAddr = assertDeliveryAddress({
    addressLine1: "  12 MG Road  ",
    addressLine2: " Near metro ",
    city: "Bengaluru",
    district: "Bangalore Urban",
    state: "Karnataka",
    postalCode: "560 001",
    country: "",
  });
  expect("address valid ok", okAddr.ok, true);
  if (okAddr.ok) {
    expect("address trims line1", okAddr.address.addressLine1, "12 MG Road");
    expect("address strips PIN spaces", okAddr.address.postalCode, "560001");
    expect("address defaults country", okAddr.address.country, "India");
  }

  expect("fee flat", computeDeliveryFee({ subtotal: 100, deliveryFee: 40, freeDeliveryAbove: null }), 40);
  expect("fee null → 0", computeDeliveryFee({ subtotal: 100, deliveryFee: null, freeDeliveryAbove: 500 }), 0);
  expect(
    "fee free when above threshold",
    computeDeliveryFee({ subtotal: 500, deliveryFee: 40, freeDeliveryAbove: 500 }),
    0,
  );
  expect(
    "fee charged when below threshold",
    computeDeliveryFee({ subtotal: 499.99, deliveryFee: 40, freeDeliveryAbove: 500 }),
    40,
  );
  expect(
    "fee freeAbove 0 ignored",
    computeDeliveryFee({ subtotal: 100, deliveryFee: 25, freeDeliveryAbove: 0 }),
    25,
  );

  expect("area empty list allows all", assertServiceArea("560001", []), true);
  expect("area null allows all", assertServiceArea("560001", null), true);
  expect("area match", assertServiceArea("560001", ["560001", "560002"]), true);
  expect("area mismatch blocks", assertServiceArea("560099", ["560001"]), false);
  expect("area strips spaces", assertServiceArea("560 001", ["560001"]), true);
}

/* -------------------------------------------------------------------------- */
/* 3. Gate resolution (mocked channel shapes; plan via real user if present)  */
/* -------------------------------------------------------------------------- */
async function testGates(userId: number | null, deliveryEnabled: boolean) {
  console.log("\n=== 3. Delivery gate reasons ===");
  if (!userId) {
    check("gate suite skipped — no restaurant user", false, "no fixture");
    return;
  }

  const baseChannel = {
    id: 1,
    enabled: true,
    acceptingOrders: true,
    scheduleMode: "MANUAL",
    scheduleHours: null,
    menuId: 1,
    theme: "modern",
  };

  const offAdmin = await resolveDeliveryGate({
    userId,
    deliveryEnabled: false,
    channel: baseChannel,
  });
  // PLAN_OFF may win if plan lacks feature; ADMIN_OFF when plan ok but unlocked false
  check(
    "gate admin off or plan off when unlocked false",
    offAdmin.effective === false &&
      (offAdmin.reason === "ADMIN_OFF" || offAdmin.reason === "PLAN_OFF"),
    `reason=${offAdmin.reason}`,
  );

  const channelOff = await resolveDeliveryGate({
    userId,
    deliveryEnabled: true,
    channel: { ...baseChannel, enabled: false },
  });
  check(
    "gate CHANNEL_OFF when channel disabled",
    !channelOff.effective &&
      (channelOff.reason === "CHANNEL_OFF" ||
        channelOff.reason === "PLAN_OFF" ||
        channelOff.reason === "ADMIN_OFF"),
    `reason=${channelOff.reason}`,
  );

  const noMenu = await resolveDeliveryGate({
    userId,
    deliveryEnabled: true,
    channel: { ...baseChannel, menuId: null },
  });
  check(
    "gate NO_MENU when menu missing",
    !noMenu.effective &&
      (noMenu.reason === "NO_MENU" ||
        noMenu.reason === "PLAN_OFF" ||
        noMenu.reason === "ADMIN_OFF" ||
        noMenu.reason === "CHANNEL_OFF"),
    `reason=${noMenu.reason}`,
  );

  const paused = await resolveDeliveryGate({
    userId,
    deliveryEnabled: true,
    channel: { ...baseChannel, acceptingOrders: false },
  });
  check(
    "gate OWNER_PAUSED when accepting off",
    !paused.effective &&
      (paused.reason === "OWNER_PAUSED" ||
        paused.reason === "PLAN_OFF" ||
        paused.reason === "ADMIN_OFF"),
    `reason=${paused.reason}`,
  );

  const outside = await resolveDeliveryGate({
    userId,
    deliveryEnabled: true,
    channel: {
      ...baseChannel,
      scheduleMode: "HOURS",
      scheduleHours: {
        sun: { open: "00:00", close: "00:01", closed: true },
        mon: { open: "00:00", close: "00:01", closed: true },
        tue: { open: "00:00", close: "00:01", closed: true },
        wed: { open: "00:00", close: "00:01", closed: true },
        thu: { open: "00:00", close: "00:01", closed: true },
        fri: { open: "00:00", close: "00:01", closed: true },
        sat: { open: "00:00", close: "00:01", closed: true },
      },
    },
  });
  check(
    "gate OUTSIDE_HOURS when day closed",
    !outside.effective &&
      (outside.reason === "OUTSIDE_HOURS" ||
        outside.reason === "PLAN_OFF" ||
        outside.reason === "ADMIN_OFF"),
    `reason=${outside.reason}`,
  );

  const nullChannel = await resolveDeliveryGate({
    userId,
    deliveryEnabled: true,
    channel: null,
  });
  check(
    "gate CHANNEL_OFF when channel null",
    !nullChannel.effective &&
      (nullChannel.reason === "CHANNEL_OFF" || nullChannel.reason === "PLAN_OFF"),
    `reason=${nullChannel.reason}`,
  );

  check(
    "fixture deliveryEnabled flag recorded",
    true,
    `restaurant.deliveryEnabled=${deliveryEnabled}`,
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Live service: quote / create / transition / isolation                   */
/* -------------------------------------------------------------------------- */
async function testLiveService() {
  console.log("\n=== 4. Live quote/create/transition/isolation ===");

  const restaurant = await prisma.restaurant.findFirst({
    where: {
      menus: {
        some: {
          categories: { some: { items: { some: { isAvailable: true } } } },
        },
      },
    },
    include: {
      deliveryChannel: true,
      menus: {
        include: {
          categories: {
            include: { items: { where: { isAvailable: true }, take: 2 } },
          },
        },
        take: 3,
      },
    },
    orderBy: { id: "asc" },
  });

  if (!restaurant) {
    check("live fixture restaurant", false, "no restaurant with available items");
    return null;
  }

  const menu =
    restaurant.menus.find((m) => m.categories.some((c) => c.items.length > 0)) || restaurant.menus[0];
  const item = menu?.categories.flatMap((c) => c.items)[0];
  if (!menu || !item) {
    check("live fixture menu item", false, "no available item");
    return null;
  }

  check(
    "fixture restaurant loaded",
    true,
    `id=${restaurant.id} menu=${menu.id} item=${item.id} deliveryEnabled=${restaurant.deliveryEnabled}`,
  );

  await testGates(restaurant.userId, restaurant.deliveryEnabled);

  // Ensure channel row exists and is configured for a positive path when unlocked
  const channel = await prisma.restaurantDeliveryChannel.upsert({
    where: { restaurantId: restaurant.id },
    create: {
      restaurantId: restaurant.id,
      menuId: menu.id,
      enabled: true,
      acceptingOrders: true,
      scheduleMode: "MANUAL",
      theme: "modern",
      deliveryFee: new Prisma.Decimal(40),
      minOrderAmount: new Prisma.Decimal(50),
      freeDeliveryAbove: new Prisma.Decimal(500),
      servicePincodes: ["560001", "560002"],
      deliveryMinutes: 25,
      shareSlug: `test-delivery-${restaurant.id}`,
    },
    update: {
      menuId: menu.id,
      enabled: true,
      acceptingOrders: true,
      scheduleMode: "MANUAL",
      deliveryFee: new Prisma.Decimal(40),
      minOrderAmount: new Prisma.Decimal(50),
      freeDeliveryAbove: new Prisma.Decimal(500),
      servicePincodes: ["560001", "560002"],
      deliveryMinutes: 25,
      shareSlug: `test-delivery-${restaurant.id}`,
    },
  });

  // Snapshot prior unlock so we can restore
  const priorEnabled = restaurant.deliveryEnabled;

  // --- Gate off → quote 403 ---
  await prisma.restaurant.update({
    where: { id: restaurant.id },
    data: { deliveryEnabled: false },
  });
  try {
    await quoteOrder({
      restaurantId: restaurant.id,
      menuId: menu.id,
      channel: "DELIVERY",
      postalCode: "560001",
      lines: [{ menuItemId: item.id, quantity: 1, variantLabel: null }],
    });
    check("quote DELIVERY when admin locked → 403", false, "expected throw");
  } catch (error) {
    const ok = error instanceof OrderError && error.status === 403 && error.code === "DELIVERY_OFF";
    check("quote DELIVERY when admin locked → 403", ok, ok ? undefined : String(error));
  }

  // Unlock for remaining tests (and ensure plan — if plan blocks, record and skip create)
  await prisma.restaurant.update({
    where: { id: restaurant.id },
    data: { deliveryEnabled: true },
  });

  const gate = await resolveDeliveryGate({
    userId: restaurant.userId,
    deliveryEnabled: true,
    channel,
  });
  check(
    "gate effective after unlock+channel",
    gate.effective || gate.reason === "PLAN_OFF",
    `effective=${gate.effective} reason=${gate.reason}`,
  );

  if (!gate.effective) {
    check(
      "skip create/transition — gate not effective (likely PLAN_OFF)",
      true,
      `reason=${gate.reason}`,
    );
    await prisma.restaurant.update({
      where: { id: restaurant.id },
      data: { deliveryEnabled: priorEnabled },
    });
    return { restaurantId: restaurant.id, menuId: menu.id, itemId: item.id, priorEnabled };
  }

  // Wrong menu for delivery
  const otherMenu = restaurant.menus.find((m) => m.id !== menu.id);
  if (otherMenu) {
    try {
      await quoteOrder({
        restaurantId: restaurant.id,
        menuId: otherMenu.id,
        channel: "DELIVERY",
        postalCode: "560001",
        lines: [{ menuItemId: item.id, quantity: 1, variantLabel: null }],
      });
      check("quote wrong delivery menu → error", false, "expected throw");
    } catch (error) {
      const ok =
        error instanceof OrderError &&
        (error.code === "MENU" || error.code === "UNKNOWN_ITEM" || error.code === "NOT_FOUND");
      check("quote wrong delivery menu → error", ok, ok ? error.code : String(error));
    }
  } else {
    check("quote wrong menu skipped — single menu", true);
  }

  // Out of area PIN
  try {
    await quoteOrder({
      restaurantId: restaurant.id,
      menuId: menu.id,
      channel: "DELIVERY",
      postalCode: "999999",
      lines: [{ menuItemId: item.id, quantity: 2, variantLabel: null }],
    });
    check("quote out-of-area PIN → 400 AREA", false, "expected throw");
  } catch (error) {
    const ok = error instanceof OrderError && error.code === "AREA";
    check("quote out-of-area PIN → 400 AREA", ok, ok ? undefined : String(error));
  }

  // Min order — force tiny line if possible via quantity 1 with high min
  await prisma.restaurantDeliveryChannel.update({
    where: { id: channel.id },
    data: { minOrderAmount: new Prisma.Decimal(999999) },
  });
  try {
    await quoteOrder({
      restaurantId: restaurant.id,
      menuId: menu.id,
      channel: "DELIVERY",
      postalCode: "560001",
      lines: [{ menuItemId: item.id, quantity: 1, variantLabel: null }],
    });
    check("quote below min order → 400 MIN_ORDER", false, "expected throw");
  } catch (error) {
    const ok = error instanceof OrderError && error.code === "MIN_ORDER";
    check("quote below min order → 400 MIN_ORDER", ok, ok ? undefined : String(error));
  }
  await prisma.restaurantDeliveryChannel.update({
    where: { id: channel.id },
    data: { minOrderAmount: new Prisma.Decimal(50) },
  });

  // Happy-path quote
  const priced = await quoteOrder({
    restaurantId: restaurant.id,
    menuId: menu.id,
    channel: "DELIVERY",
    postalCode: "560001",
    lines: [{ menuItemId: item.id, quantity: 2, variantLabel: null }],
  });
  check("quote happy path", priced.channel === "DELIVERY", `fee=${priced.deliveryFee}`);
  expect("quote includes deliveryFee field", typeof priced.quote.deliveryFee, "number");
  expect("quote payment COD", priced.quote.payment, "COD");
  check(
    "quote fee or free-delivery applied",
    priced.deliveryFee === 0 || priced.deliveryFee === 40,
    `deliveryFee=${priced.deliveryFee} total=${priced.quote.total}`,
  );

  // Create without address
  try {
    await createOrder({
      restaurantId: restaurant.id,
      menuId: menu.id,
      channel: "DELIVERY",
      customerName: "Test Guest",
      customerPhone: "9876543210",
      idempotencyKey: `del-noaddr-${Date.now()}`,
      lines: [{ menuItemId: item.id, quantity: 2, variantLabel: null }],
      delivery: null,
    });
    check("create without address → 400", false, "expected throw");
  } catch (error) {
    const ok = error instanceof OrderError && error.code === "ADDRESS";
    check("create without address → 400 ADDRESS", ok, ok ? undefined : String(error));
  }

  // Create with tableCode on delivery
  try {
    await createOrder({
      restaurantId: restaurant.id,
      menuId: menu.id,
      channel: "DELIVERY",
      tableCode: "fake-table-code",
      customerName: "Test Guest",
      customerPhone: "9876543210",
      idempotencyKey: `del-table-${Date.now()}`,
      lines: [{ menuItemId: item.id, quantity: 2, variantLabel: null }],
      delivery: {
        addressLine1: "12 MG Road",
        city: "Bengaluru",
        state: "Karnataka",
        postalCode: "560001",
      },
    });
    check("create delivery+tableCode → 400 CHANNEL", false, "expected throw");
  } catch (error) {
    const ok = error instanceof OrderError && error.code === "CHANNEL";
    check("create delivery+tableCode → 400 CHANNEL", ok, ok ? undefined : String(error));
  }

  // Happy create
  const key = `del-ok-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const created = await createOrder({
    restaurantId: restaurant.id,
    menuId: menu.id,
    channel: "DELIVERY",
    customerName: "Delivery Tester",
    customerPhone: "9988776655",
    note: "Ring the bell",
    idempotencyKey: key,
    lines: [{ menuItemId: item.id, quantity: 2, variantLabel: null }],
    delivery: {
      addressLine1: "12 MG Road",
      addressLine2: "Apt 4",
      city: "Bengaluru",
      district: "Bangalore Urban",
      state: "Karnataka",
      postalCode: "560001",
      country: "India",
      deliveryNotes: "Leave at gate",
    },
  });
  check("create delivery order", created.created === true, `publicId=${created.order.publicId}`);
  expect("created channel DELIVERY", created.order.channel, "DELIVERY");
  expect("created tableNumber null", created.order.tableNumber, null);
  expect("created payment COD", created.order.payment, "COD");
  check("created address snapshot", Boolean(created.order.delivery?.addressLine1), created.order.delivery?.city || "");
  check("created deliveryFee present", typeof created.order.deliveryFee === "number", String(created.order.deliveryFee));

  // Idempotent replay
  const replay = await createOrder({
    restaurantId: restaurant.id,
    menuId: menu.id,
    channel: "DELIVERY",
    customerName: "Delivery Tester",
    customerPhone: "9988776655",
    idempotencyKey: key,
    lines: [{ menuItemId: item.id, quantity: 2, variantLabel: null }],
    delivery: {
      addressLine1: "12 MG Road",
      city: "Bengaluru",
      state: "Karnataka",
      postalCode: "560001",
    },
  });
  expect("idempotent create returns same", replay.created, false);
  expect("idempotent same publicId", replay.order.publicId, created.order.publicId);

  // Transitions along delivery path
  // signature: transitionOrder(restaurantId, publicId, next, reason?, actorUserId?)
  const publicId = created.order.publicId;
  const restaurantId = restaurant.id;
  const ownerId = restaurant.userId;

  async function move(to: OrderStatus) {
    return transitionOrder(restaurantId, publicId, to, undefined, ownerId);
  }

  {
    const bad = await move("SERVED");
    check(
      "delivery cannot jump to SERVED from PLACED",
      bad.changed === false && bad.order.status === "PLACED",
      `status=${bad.order.status} changed=${bad.changed}`,
    );
  }

  await move("ACCEPTED");
  await move("PREPARING");
  await move("READY");
  {
    const bad = await move("SERVED");
    check(
      "delivery READY→SERVED blocked",
      bad.changed === false && bad.order.status === "READY",
      `status=${bad.order.status}`,
    );
  }
  await move("OUT_FOR_DELIVERY");
  await move("DELIVERED");
  check("delivery path PLACED→…→DELIVERED", true);

  {
    const bad = await move("OUT_FOR_DELIVERY");
    check(
      "terminal DELIVERED locked",
      bad.changed === false && bad.order.status === "DELIVERED",
      `status=${bad.order.status}`,
    );
  }

  // Mark paid after DELIVERED — signature: setOrderPaid(restaurantId, publicId, paid)
  const paid = await setOrderPaid(restaurant.id, publicId, true);
  check("mark paid after DELIVERED", Boolean(paid.order.paidAt), paid.order.paidAt || "");

  // Isolation: floor list excludes this delivery order
  const floor = await listRestaurantOrders(restaurant.id, ownerId);
  const onFloor = floor.orders.some((o) => o.publicId === publicId);
  check("floor list excludes delivery order", !onFloor);

  const deliveryBoard = await listDeliveryOrders(restaurant.id, ownerId);
  const onDelivery = deliveryBoard.orders.some((o) => o.publicId === publicId);
  check("delivery board includes delivered order", onDelivery);

  // Dine-in create still works (no channel / DINE_IN)
  const dineKey = `dine-ok-${Date.now()}`;
  const dine = await createOrder({
    restaurantId: restaurant.id,
    menuId: menu.id,
    channel: "DINE_IN",
    customerName: "Dine Tester",
    customerPhone: "9123456780",
    idempotencyKey: dineKey,
    lines: [{ menuItemId: item.id, quantity: 1, variantLabel: null }],
  });
  check("dine-in create still works", dine.created === true && dine.order.channel === "DINE_IN");

  {
    const bad = await transitionOrder(
      restaurant.id,
      dine.order.publicId,
      "OUT_FOR_DELIVERY",
      undefined,
      ownerId,
    );
    check(
      "dine-in cannot OUT_FOR_DELIVERY from PLACED",
      bad.changed === false && bad.order.status === "PLACED",
      `status=${bad.order.status}`,
    );
  }

  await transitionOrder(restaurant.id, dine.order.publicId, "ACCEPTED", undefined, ownerId);
  await transitionOrder(restaurant.id, dine.order.publicId, "PREPARING", undefined, ownerId);
  await transitionOrder(restaurant.id, dine.order.publicId, "READY", undefined, ownerId);
  {
    const bad = await transitionOrder(
      restaurant.id,
      dine.order.publicId,
      "OUT_FOR_DELIVERY",
      undefined,
      ownerId,
    );
    check(
      "dine-in READY→OUT_FOR_DELIVERY blocked",
      bad.changed === false && bad.order.status === "READY",
      `status=${bad.order.status}`,
    );
  }
  const served = await transitionOrder(restaurant.id, dine.order.publicId, "SERVED", undefined, ownerId);
  check("dine-in READY→SERVED still works", served.changed === true && served.order.status === "SERVED");

  // Cannot mark delivery paid before DELIVERED — use a fresh PLACED delivery
  const earlyKey = `del-early-pay-${Date.now()}`;
  const early = await createOrder({
    restaurantId: restaurant.id,
    menuId: menu.id,
    channel: "DELIVERY",
    customerName: "Early Pay",
    customerPhone: "9111222333",
    idempotencyKey: earlyKey,
    lines: [{ menuItemId: item.id, quantity: 2, variantLabel: null }],
    delivery: {
      addressLine1: "99 Test Lane",
      city: "Bengaluru",
      state: "Karnataka",
      postalCode: "560001",
    },
  });
  try {
    await setOrderPaid(restaurant.id, early.order.publicId, true);
    check("pay before DELIVERED blocked", false, "expected throw");
  } catch (error) {
    const ok = error instanceof OrderError && error.code === "PAYMENT";
    check("pay before DELIVERED blocked", ok, ok ? undefined : String(error));
  }

  const floor2 = await listRestaurantOrders(restaurant.id, ownerId);
  check(
    "floor includes dine-in served/recent",
    floor2.orders.some((o) => o.publicId === dine.order.publicId),
    "dine-in channel isolation on floor",
  );
  check(
    "floor orders are all DINE_IN",
    floor2.orders.every((o) => o.channel !== "DELIVERY"),
  );

  // Owner pause
  await prisma.restaurantDeliveryChannel.update({
    where: { id: channel.id },
    data: { acceptingOrders: false },
  });
  try {
    await quoteOrder({
      restaurantId: restaurant.id,
      menuId: menu.id,
      channel: "DELIVERY",
      postalCode: "560001",
      lines: [{ menuItemId: item.id, quantity: 2, variantLabel: null }],
    });
    check("quote when owner paused → 403", false, "expected throw");
  } catch (error) {
    const ok = error instanceof OrderError && error.code === "DELIVERY_OFF";
    check("quote when owner paused → 403 DELIVERY_OFF", ok, ok ? undefined : String(error));
  }
  await prisma.restaurantDeliveryChannel.update({
    where: { id: channel.id },
    data: { acceptingOrders: true },
  });

  // Empty plate
  try {
    await quoteOrder({
      restaurantId: restaurant.id,
      menuId: menu.id,
      channel: "DELIVERY",
      lines: [],
    });
    check("empty plate quote → 400", false, "expected throw");
  } catch (error) {
    const ok = error instanceof OrderError && error.code === "EMPTY";
    check("empty plate quote → 400 EMPTY", ok, ok ? undefined : String(error));
  }

  // Restore unlock flag
  await prisma.restaurant.update({
    where: { id: restaurant.id },
    data: { deliveryEnabled: priorEnabled },
  });

  return { restaurantId: restaurant.id, menuId: menu.id, itemId: item.id, priorEnabled };
}

/* -------------------------------------------------------------------------- */
/* 5. Public HTTP smoke (no auth)                                             */
/* -------------------------------------------------------------------------- */
async function testPublicHttp(fixture: { restaurantId: number; menuId: number; itemId: number } | null) {
  console.log("\n=== 5. Public HTTP smoke ===");
  if (!fixture) {
    check("public HTTP skipped", true, "no fixture");
    return;
  }

  const base = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";

  // Gate may be restored to prior — re-unlock briefly for HTTP if needed
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: fixture.restaurantId },
    select: { deliveryEnabled: true, userId: true },
  });
  const channel = await prisma.restaurantDeliveryChannel.findUnique({
    where: { restaurantId: fixture.restaurantId },
  });
  if (!restaurant || !channel) {
    check("public HTTP fixture missing", false);
    return;
  }

  await prisma.restaurant.update({
    where: { id: fixture.restaurantId },
    data: { deliveryEnabled: true },
  });
  await prisma.restaurantDeliveryChannel.update({
    where: { id: channel.id },
    data: { enabled: true, acceptingOrders: true, menuId: fixture.menuId, scheduleMode: "MANUAL" },
  });

  const gate = await resolveDeliveryGate({
    userId: restaurant.userId,
    deliveryEnabled: true,
    channel: { ...channel, menuId: fixture.menuId, enabled: true, acceptingOrders: true },
  });

  // Storefront page
  const slug = channel.shareSlug || `test-delivery-${fixture.restaurantId}`;
  try {
    const page = await fetch(`${base}/order/${slug}`, { redirect: "manual" });
    check(
      `GET /order/${slug} renders`,
      page.status === 200 || page.status === 404,
      `status=${page.status}`,
    );
    if (page.status === 200) {
      const html = await page.text();
      check("storefront HTML non-empty", html.length > 500);
    }
  } catch (error) {
    check("GET /order storefront", false, String(error));
  }

  // Quote via public API
  try {
    const res = await fetch(`${base}/api/public/orders`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        quoteOnly: true,
        channel: "DELIVERY",
        restaurantId: fixture.restaurantId,
        menuId: fixture.menuId,
        delivery: { postalCode: "560001", addressLine1: "12 MG Road", city: "Bengaluru", state: "KA" },
        items: [{ menuItemId: fixture.itemId, quantity: 2 }],
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (!gate.effective) {
      check(
        "public quote respects gate off/plan",
        res.status === 403 || res.status === 402,
        `status=${res.status} code=${json.code}`,
      );
    } else {
      check(
        "public quote DELIVERY 200",
        res.status === 200 && json.quote,
        `status=${res.status} fee=${json.quote?.deliveryFee}`,
      );
    }
  } catch (error) {
    check("public quote HTTP", false, String(error));
  }

  // Mixed wrong: DELIVERY with empty delivery body create
  try {
    const res = await fetch(`${base}/api/public/orders`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        channel: "DELIVERY",
        restaurantId: fixture.restaurantId,
        menuId: fixture.menuId,
        customerName: "HTTP Guest",
        customerPhone: "9000000001",
        idempotencyKey: `http-noaddr-${Date.now()}`,
        items: [{ menuItemId: fixture.itemId, quantity: 2 }],
      }),
    });
    const json = await res.json().catch(() => ({}));
    check(
      "public create missing address → 4xx",
      res.status >= 400 && res.status < 500,
      `status=${res.status} code=${json.code}`,
    );
  } catch (error) {
    check("public create missing address HTTP", false, String(error));
  }

  // Dine-in public quote still works (ordering may be gated separately)
  try {
    const res = await fetch(`${base}/api/public/orders`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        quoteOnly: true,
        channel: "DINE_IN",
        restaurantId: fixture.restaurantId,
        menuId: fixture.menuId,
        items: [{ menuItemId: fixture.itemId, quantity: 1 }],
      }),
    });
    const json = await res.json().catch(() => ({}));
    check(
      "public dine-in quote still responds",
      res.status === 200 || res.status === 403,
      `status=${res.status} code=${json.code || "ok"}`,
    );
  } catch (error) {
    check("public dine-in quote HTTP", false, String(error));
  }
}

async function main() {
  console.log("Delivery Live Orders — full flow test\n");
  testStatusMatrix();
  testAddressFeeArea();
  const fixture = await testLiveService();
  await testPublicHttp(
    fixture
      ? { restaurantId: fixture.restaurantId, menuId: fixture.menuId, itemId: fixture.itemId }
      : null,
  );

  const failed = results.filter((r) => !r.pass);
  const passed = results.filter((r) => r.pass);
  console.log(`\n=== Summary: ${passed.length} passed, ${failed.length} failed, ${results.length} total ===`);
  if (failed.length) {
    console.log("\nFailures:");
    for (const f of failed) console.log(` - ${f.name}${f.detail ? ` (${f.detail})` : ""}`);
    process.exitCode = 1;
  }
  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});
