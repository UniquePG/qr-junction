import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { forbidden, requireAdmin } from "@/lib/adminAuth";
import { dateFilter, parseAdminRange } from "@/lib/adminQuery";
import { prisma } from "@/lib/prisma";
import { ensureGuestQrEventsTable } from "@/lib/guestEventsDb";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) return forbidden();
  await ensureGuestQrEventsTable();

  const { searchParams } = new URL(request.url);
  const { startDate, endDate } = parseAdminRange(searchParams);

  const userRange = dateFilter(Prisma.raw(`"created_at"`), startDate, endDate);
  const qrRange = dateFilter(Prisma.raw(`"created_at"`), startDate, endDate);
  const scanRange = dateFilter(Prisma.raw(`"scanned_at"`), startDate, endDate);
  const reviewRange = dateFilter(Prisma.raw(`"created_at"`), startDate, endDate);
  const restaurantRange = dateFilter(Prisma.raw(`"created_at"`), startDate, endDate);
  const leadRange = dateFilter(Prisma.raw(`"created_at"`), startDate, endDate);
  const conversionRange = dateFilter(Prisma.raw(`"occurred_at"`), startDate, endDate);
  const guestRange = dateFilter(Prisma.raw(`"created_at"`), startDate, endDate);

  const [
    totals,
    usersByDay,
    qrsByDay,
    scansByDay,
    qrTypeMix,
    deviceMix,
    countries,
    cities,
    scanPoints,
  ] = await Promise.all([
    prisma.$queryRaw<
      {
        total_users: number;
        new_users: number;
        total_qrs: number;
        new_qrs: number;
        total_scans: number;
        unique_visitors: number;
        review_qrs: number;
        review_responses: number;
        avg_rating: number | null;
        restaurants: number;
        menus: number;
        tables: number;
        leads: number;
        conversions: number;
      }[]
    >`
      SELECT
        (SELECT COUNT(*)::int FROM users) AS total_users,
        (SELECT COUNT(*)::int FROM users WHERE 1=1 ${userRange}) AS new_users,
        (SELECT COUNT(*)::int FROM qr_codes WHERE status <> 'DELETED') AS total_qrs,
        (SELECT COUNT(*)::int FROM qr_codes WHERE status <> 'DELETED' ${qrRange}) AS new_qrs,
        (SELECT COUNT(*)::int FROM scans WHERE 1=1 ${scanRange}) AS total_scans,
        (SELECT COUNT(DISTINCT visitor_id)::int FROM scans WHERE 1=1 ${scanRange}) AS unique_visitors,
        (SELECT COUNT(*)::int FROM qr_codes WHERE type = 'REVIEW' AND status <> 'DELETED') AS review_qrs,
        (SELECT COUNT(*)::int FROM review_responses WHERE 1=1 ${reviewRange}) AS review_responses,
        (SELECT AVG(rating)::float FROM review_responses WHERE 1=1 ${reviewRange}) AS avg_rating,
        (SELECT COUNT(*)::int FROM restaurants WHERE 1=1 ${restaurantRange}) AS restaurants,
        (SELECT COUNT(*)::int FROM menus) AS menus,
        (SELECT COUNT(*)::int FROM restaurant_tables) AS tables,
        (SELECT COUNT(*)::int FROM leads WHERE 1=1 ${leadRange}) AS leads,
        (SELECT COUNT(*)::int FROM conversions WHERE 1=1 ${conversionRange}) AS conversions
    `,
    prisma.$queryRaw<{ day: Date; count: number }[]>`
      SELECT DATE_TRUNC('day', created_at)::date AS day, COUNT(*)::int AS count
      FROM users
      WHERE 1=1 ${userRange}
      GROUP BY 1
      ORDER BY 1
    `,
    prisma.$queryRaw<{ day: Date; type: string; count: number }[]>`
      SELECT DATE_TRUNC('day', created_at)::date AS day, type::text AS type, COUNT(*)::int AS count
      FROM qr_codes
      WHERE status <> 'DELETED' ${qrRange}
      GROUP BY 1, 2
      ORDER BY 1
    `,
    prisma.$queryRaw<{ day: Date; count: number }[]>`
      SELECT DATE_TRUNC('day', scanned_at)::date AS day, COUNT(*)::int AS count
      FROM scans
      WHERE 1=1 ${scanRange}
      GROUP BY 1
      ORDER BY 1
    `,
    prisma.$queryRaw<{ type: string; count: number }[]>`
      SELECT type::text AS type, COUNT(*)::int AS count
      FROM qr_codes
      WHERE status <> 'DELETED'
      GROUP BY 1
      ORDER BY count DESC
    `,
    prisma.$queryRaw<{ device: string; count: number }[]>`
      SELECT device_type::text AS device, COUNT(*)::int AS count
      FROM scans
      WHERE 1=1 ${scanRange}
      GROUP BY 1
      ORDER BY count DESC
    `,
    prisma.$queryRaw<{ country: string; count: number }[]>`
      SELECT COALESCE(NULLIF(country, ''), 'Unknown') AS country, COUNT(*)::int AS count
      FROM scans
      WHERE 1=1 ${scanRange}
      GROUP BY 1
      ORDER BY count DESC
      LIMIT 10
    `,
    prisma.$queryRaw<{ city: string; country: string; count: number }[]>`
      SELECT
        COALESCE(NULLIF(city, ''), 'Unknown') AS city,
        COALESCE(NULLIF(country, ''), 'Unknown') AS country,
        COUNT(*)::int AS count
      FROM scans
      WHERE 1=1 ${scanRange}
      GROUP BY 1, 2
      ORDER BY count DESC
      LIMIT 10
    `,
    prisma.$queryRaw<
      { lat: number; lng: number; city: string; country: string; count: number }[]
    >`
      SELECT
        AVG(latitude)::float AS lat,
        AVG(longitude)::float AS lng,
        COALESCE(NULLIF(city, ''), 'Unknown') AS city,
        COALESCE(NULLIF(country, ''), 'Unknown') AS country,
        COUNT(*)::int AS count
      FROM scans
      WHERE latitude IS NOT NULL AND longitude IS NOT NULL ${scanRange}
      GROUP BY city, country
      ORDER BY count DESC
      LIMIT 250
    `,
  ]);

  const orderRange = dateFilter(Prisma.raw(`"created_at"`), startDate, endDate);
  const waiterRange = dateFilter(Prisma.raw(`"created_at"`), startDate, endDate);
  const dishReviewRange = dateFilter(Prisma.raw(`"created_at"`), startDate, endDate);
  const experienceReviewRange = dateFilter(Prisma.raw(`"created_at"`), startDate, endDate);

  const [
    guestTotals,
    guestByDay,
    guestTypes,
    guestSources,
    suiteTotals,
    ordersByDay,
    ordersByChannel,
    ordersByStatus,
    themeMix,
    topRestaurants,
  ] = await Promise.all([
    prisma.$queryRaw<
      { guest_generations: number; guest_downloads: number; guest_sessions: number }[]
    >`
      SELECT
        COUNT(*) FILTER (WHERE event = 'GENERATED')::int AS guest_generations,
        COUNT(*) FILTER (WHERE event = 'DOWNLOADED')::int AS guest_downloads,
        COUNT(DISTINCT session_id)::int AS guest_sessions
      FROM public.guest_qr_events
      WHERE 1=1 ${guestRange}
    `,
    prisma.$queryRaw<{ day: Date; count: number }[]>`
      SELECT DATE_TRUNC('day', created_at)::date AS day, COUNT(*)::int AS count
      FROM public.guest_qr_events
      WHERE event = 'GENERATED' ${guestRange}
      GROUP BY 1
      ORDER BY 1
    `,
    prisma.$queryRaw<{ type: string; count: number }[]>`
      SELECT qr_type::text AS type, COUNT(*)::int AS count
      FROM public.guest_qr_events
      WHERE event = 'GENERATED' ${guestRange}
      GROUP BY 1
      ORDER BY count DESC
    `,
    prisma.$queryRaw<{ source: string; count: number }[]>`
      SELECT source, COUNT(*)::int AS count
      FROM public.guest_qr_events
      WHERE event = 'GENERATED' ${guestRange}
      GROUP BY 1
      ORDER BY count DESC
    `,
    prisma.$queryRaw<
      {
        restaurants: number;
        new_restaurants: number;
        menus: number;
        menu_items: number;
        tables: number;
        ordering_enabled: number;
        delivery_enabled: number;
        call_waiter_enabled: number;
        item_reviews_enabled: number;
        overall_reviews_enabled: number;
        menu_item_suggestions_enabled: number;
        orders: number;
        dine_in_orders: number;
        delivery_orders: number;
        served_orders: number;
        rejected_orders: number;
        active_orders: number;
        order_gmv: number | null;
        waiter_requests: number;
        dish_reviews: number;
        experience_reviews: number;
      }[]
    >`
      SELECT
        (SELECT COUNT(*)::int FROM restaurants) AS restaurants,
        (SELECT COUNT(*)::int FROM restaurants WHERE 1=1 ${restaurantRange}) AS new_restaurants,
        (SELECT COUNT(*)::int FROM menus) AS menus,
        (SELECT COUNT(*)::int FROM menu_items) AS menu_items,
        (SELECT COUNT(*)::int FROM restaurant_tables) AS tables,
        (SELECT COUNT(*)::int FROM restaurants WHERE ordering_enabled = true) AS ordering_enabled,
        (SELECT COUNT(*)::int FROM restaurants WHERE delivery_enabled = true) AS delivery_enabled,
        (SELECT COUNT(*)::int FROM restaurants WHERE call_waiter_enabled = true) AS call_waiter_enabled,
        (SELECT COUNT(*)::int FROM restaurants WHERE item_reviews_enabled = true) AS item_reviews_enabled,
        (SELECT COUNT(*)::int FROM restaurants WHERE overall_reviews_enabled = true) AS overall_reviews_enabled,
        (SELECT COUNT(*)::int FROM restaurants WHERE menu_item_suggestions_enabled = true) AS menu_item_suggestions_enabled,
        (SELECT COUNT(*)::int FROM menu_orders WHERE 1=1 ${orderRange}) AS orders,
        (SELECT COUNT(*)::int FROM menu_orders WHERE channel = 'DINE_IN' ${orderRange}) AS dine_in_orders,
        (SELECT COUNT(*)::int FROM menu_orders WHERE channel = 'DELIVERY' ${orderRange}) AS delivery_orders,
        (SELECT COUNT(*)::int FROM menu_orders WHERE status IN ('SERVED', 'DELIVERED') ${orderRange}) AS served_orders,
        (SELECT COUNT(*)::int FROM menu_orders WHERE status = 'REJECTED' ${orderRange}) AS rejected_orders,
        (SELECT COUNT(*)::int FROM menu_orders WHERE status IN ('PLACED', 'ACCEPTED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY') ${orderRange}) AS active_orders,
        (SELECT COALESCE(SUM(total), 0)::float FROM menu_orders WHERE status IN ('SERVED', 'DELIVERED') ${orderRange}) AS order_gmv,
        (SELECT COUNT(*)::int FROM waiter_requests WHERE 1=1 ${waiterRange}) AS waiter_requests,
        (SELECT COUNT(*)::int FROM dish_reviews WHERE 1=1 ${dishReviewRange}) AS dish_reviews,
        (SELECT COUNT(*)::int FROM restaurant_experience_reviews WHERE 1=1 ${experienceReviewRange}) AS experience_reviews
    `,
    prisma.$queryRaw<{ day: Date; count: number }[]>`
      SELECT DATE_TRUNC('day', created_at)::date AS day, COUNT(*)::int AS count
      FROM menu_orders
      WHERE 1=1 ${orderRange}
      GROUP BY 1
      ORDER BY 1
    `,
    prisma.$queryRaw<{ channel: string; count: number }[]>`
      SELECT channel::text AS channel, COUNT(*)::int AS count
      FROM menu_orders
      WHERE 1=1 ${orderRange}
      GROUP BY 1
      ORDER BY count DESC
    `,
    prisma.$queryRaw<{ status: string; count: number }[]>`
      SELECT status::text AS status, COUNT(*)::int AS count
      FROM menu_orders
      WHERE 1=1 ${orderRange}
      GROUP BY 1
      ORDER BY count DESC
    `,
    prisma.$queryRaw<{ theme: string; count: number }[]>`
      SELECT COALESCE(NULLIF(theme, ''), 'modern') AS theme, COUNT(*)::int AS count
      FROM menus
      GROUP BY 1
      ORDER BY count DESC
    `,
    prisma.$queryRaw<{ id: number; name: string; orders: number; gmv: number }[]>`
      SELECT
        r.id,
        r.name,
        COUNT(o.id)::int AS orders,
        COALESCE(SUM(o.total) FILTER (WHERE o.status IN ('SERVED', 'DELIVERED')), 0)::float AS gmv
      FROM restaurants r
      INNER JOIN menu_orders o ON o.restaurant_id = r.id
      WHERE 1=1 ${dateFilter(Prisma.raw(`o."created_at"`), startDate, endDate)}
      GROUP BY r.id, r.name
      ORDER BY orders DESC, gmv DESC
      LIMIT 8
    `,
  ]);

  const kpi = totals[0] || {
    total_users: 0,
    new_users: 0,
    total_qrs: 0,
    new_qrs: 0,
    total_scans: 0,
    unique_visitors: 0,
    review_qrs: 0,
    review_responses: 0,
    avg_rating: 0,
    restaurants: 0,
    menus: 0,
    tables: 0,
    leads: 0,
    conversions: 0,
  };

  const suite = suiteTotals[0] || {
    restaurants: 0,
    new_restaurants: 0,
    menus: 0,
    menu_items: 0,
    tables: 0,
    ordering_enabled: 0,
    delivery_enabled: 0,
    call_waiter_enabled: 0,
    item_reviews_enabled: 0,
    overall_reviews_enabled: 0,
    menu_item_suggestions_enabled: 0,
    orders: 0,
    dine_in_orders: 0,
    delivery_orders: 0,
    served_orders: 0,
    rejected_orders: 0,
    active_orders: 0,
    order_gmv: 0,
    waiter_requests: 0,
    dish_reviews: 0,
    experience_reviews: 0,
  };

  const restaurantTotal = Math.max(suite.restaurants, 1);
  const unlockPct = (count: number) => Math.round((count / restaurantTotal) * 1000) / 10;

  const dayKey = (value: Date) =>
    new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  const channelLabel = (channel: string) =>
    channel === "DELIVERY" ? "Delivery" : channel === "DINE_IN" ? "Dine-in" : channel;

  const statusLabel = (status: string) => {
    const map: Record<string, string> = {
      PLACED: "Placed",
      ACCEPTED: "Accepted",
      PREPARING: "Preparing",
      READY: "Ready",
      OUT_FOR_DELIVERY: "Out for delivery",
      SERVED: "Served",
      DELIVERED: "Delivered",
      REJECTED: "Rejected",
    };
    return map[status] || status;
  };

  return NextResponse.json({
    success: true,
    stats: {
      totalUsers: kpi.total_users,
      newUsers: kpi.new_users,
      totalQrs: kpi.total_qrs,
      newQrs: kpi.new_qrs,
      totalScans: kpi.total_scans,
      uniqueVisitors: kpi.unique_visitors,
      reviewQrs: kpi.review_qrs,
      reviewResponses: kpi.review_responses,
      avgRating: Number(kpi.avg_rating || 0),
      restaurants: kpi.restaurants,
      menus: kpi.menus,
      tables: kpi.tables,
      leads: kpi.leads,
      conversions: kpi.conversions,
      guestGenerations: guestTotals[0]?.guest_generations || 0,
      guestDownloads: guestTotals[0]?.guest_downloads || 0,
      guestSessions: guestTotals[0]?.guest_sessions || 0,
    },
    suite: {
      restaurants: suite.restaurants,
      newRestaurants: suite.new_restaurants,
      menus: suite.menus,
      menuItems: suite.menu_items,
      tables: suite.tables,
      orderingEnabled: suite.ordering_enabled,
      deliveryEnabled: suite.delivery_enabled,
      callWaiterEnabled: suite.call_waiter_enabled,
      itemReviewsEnabled: suite.item_reviews_enabled,
      overallReviewsEnabled: suite.overall_reviews_enabled,
      menuItemSuggestionsEnabled: suite.menu_item_suggestions_enabled,
      orders: suite.orders,
      dineInOrders: suite.dine_in_orders,
      deliveryOrders: suite.delivery_orders,
      servedOrders: suite.served_orders,
      rejectedOrders: suite.rejected_orders,
      activeOrders: suite.active_orders,
      orderGMV: Number(suite.order_gmv || 0),
      waiterRequests: suite.waiter_requests,
      dishReviews: suite.dish_reviews,
      experienceReviews: suite.experience_reviews,
      featureUnlocks: [
        { key: "ordering", label: "Table ordering", count: suite.ordering_enabled, pct: unlockPct(suite.ordering_enabled) },
        { key: "delivery", label: "Home delivery", count: suite.delivery_enabled, pct: unlockPct(suite.delivery_enabled) },
        { key: "callWaiter", label: "Call waiter", count: suite.call_waiter_enabled, pct: unlockPct(suite.call_waiter_enabled) },
        { key: "itemReviews", label: "Dish reviews", count: suite.item_reviews_enabled, pct: unlockPct(suite.item_reviews_enabled) },
        { key: "overallReviews", label: "Experience reviews", count: suite.overall_reviews_enabled, pct: unlockPct(suite.overall_reviews_enabled) },
        { key: "suggestions", label: "Item suggestions", count: suite.menu_item_suggestions_enabled, pct: unlockPct(suite.menu_item_suggestions_enabled) },
      ],
      ordersByDay: ordersByDay.map((row) => ({ date: dayKey(row.day), orders: row.count })),
      ordersByChannel: ordersByChannel.map((row) => ({
        channel: channelLabel(row.channel),
        count: row.count,
      })),
      ordersByStatus: ordersByStatus.map((row) => ({
        status: statusLabel(row.status),
        count: row.count,
      })),
      themeMix: themeMix.map((row) => ({ theme: row.theme, count: row.count })),
      topRestaurants: topRestaurants.map((row) => ({
        id: row.id,
        name: row.name,
        orders: row.orders,
        gmv: Number(row.gmv || 0),
      })),
    },
    charts: {
      usersByDay: usersByDay.map((row) => ({ date: dayKey(row.day), users: row.count })),
      qrsByDay: qrsByDay.map((row) => ({
        date: dayKey(row.day),
        type: row.type,
        count: row.count,
      })),
      scansByDay: scansByDay.map((row) => ({ date: dayKey(row.day), scans: row.count })),
      qrTypes: qrTypeMix,
      devices: deviceMix,
      countries,
      cities: cities.map((row) => ({
        city: `${row.city}, ${row.country}`,
        count: row.count,
      })),
      guestByDay: guestByDay.map((row) => ({ date: dayKey(row.day), guests: row.count })),
      guestTypes,
      guestSources,
      scanPoints: scanPoints.map((point) => ({
        lat: Number(point.lat),
        lng: Number(point.lng),
        city: point.city,
        country: point.country,
        count: point.count,
      })),
    },
  });
}
