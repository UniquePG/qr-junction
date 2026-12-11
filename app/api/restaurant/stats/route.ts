import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { dateFilter, parseAdminRange } from "@/lib/adminQuery";
import { allows } from "@/lib/billing/guard";
import { statsRangeCacheKey, TTL } from "@/lib/cache/keys";
import { prisma } from "@/lib/prisma";
import { resolveOrderingGate } from "@/lib/restaurant/gates";
import { restaurantAuth, restaurantErrorResponse } from "@/lib/restaurant/http";

const ZONE = "Asia/Kolkata";
type Bucket = "hour" | "day" | "week";

function num(value: unknown) {
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function bucketFor(isAllTime: boolean, start?: Date, end?: Date): Bucket {
  if (isAllTime || !start || !end) return "week";
  const span = end.getTime() - start.getTime();
  if (span <= 36 * 60 * 60 * 1000) return "hour";
  if (span <= 62 * 24 * 60 * 60 * 1000) return "day";
  return "week";
}

function trunc(column: Prisma.Sql, bucket: Bucket) {
  const zoned = Prisma.sql`${column} AT TIME ZONE ${ZONE}`;
  if (bucket === "hour") return Prisma.sql`date_trunc('hour', ${zoned})`;
  if (bucket === "week") return Prisma.sql`date_trunc('week', ${zoned})`;
  return Prisma.sql`date_trunc('day', ${zoned})`;
}

function bucketKey(date: Date, bucket: "hour" | "day") {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const read = (type: string) => parts.find((part) => part.type === type)?.value || "00";
  const day = `${read("year")}-${read("month")}-${read("day")}`;
  return bucket === "hour" ? `${day} ${read("hour")}:00` : day;
}

function axisLabel(key: string, bucket: Bucket) {
  if (bucket === "hour") {
    const hour = Number(key.slice(11, 13));
    return `${hour % 12 || 12} ${hour >= 12 ? "PM" : "AM"}`;
  }
  const [year, month, day] = key.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return key;
  return new Intl.DateTimeFormat("en-IN", { month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, month - 1, day)),
  );
}

const WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

export async function GET(request: Request) {
  try {
    const auth = await restaurantAuth(request, "analytics.view");
    if (auth.error) return auth.error;
    const { ctx } = auth;
    const ownerUserId = ctx.ownerUserId;

    const restaurant = await prisma.restaurant.findUnique({
      where: { id: ctx.restaurant.id },
      select: { id: true, currency: true, orderingEnabled: true, settings: true, userId: true },
    });
    if (!restaurant) return NextResponse.json({ success: true, restaurant: null });

    const { searchParams } = new URL(request.url);
    const range = parseAdminRange(searchParams);
    let start = range.startDate;
    let end = range.endDate;
    let allTime = range.isAllTime;

    const [advancedAnalytics, orderingGate] = await Promise.all([
      allows(ownerUserId, "platform.analytics.advanced"),
      resolveOrderingGate({
        userId: ctx.ownerUserId,
        orderingEnabled: restaurant.orderingEnabled,
        settings: restaurant.settings,
      }),
    ]);

    if (!advancedAnalytics) {
      allTime = false;
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      weekAgo.setHours(0, 0, 0, 0);
      if (!start || start < weekAgo) start = weekAgo;
      if (!end || end < weekAgo) end = new Date();
    }

    const cacheKey = statsRangeCacheKey(restaurant.id, start, end, allTime);
    const { cacheGetJson, cacheSetJson } = await import("@/lib/cache/redis");
    const cached = await cacheGetJson<Record<string, unknown>>(cacheKey);
    if (cached) return NextResponse.json(cached);

    const bucket = bucketFor(allTime, start, end);
    const orderRange = dateFilter(Prisma.raw(`created_at`), start, end);
    const orderRangeAliased = dateFilter(Prisma.raw(`o.created_at`), start, end);
    const scanRange = dateFilter(Prisma.raw(`s.scanned_at`), start, end);

    const orderSeries = trunc(Prisma.raw(`created_at`), bucket);
    const scanSeries = trunc(Prisma.raw(`s.scanned_at`), bucket);
    const keptItemsJoin = Prisma.sql`
      i.order_id = o.id
      AND o.restaurant_id = ${restaurant.id}
      AND o.status::text <> 'REJECTED'
      ${orderRangeAliased}
    `;

    const experienceRange = dateFilter(Prisma.raw(`created_at`), start, end);
    const suggestionRange = dateFilter(Prisma.raw(`created_at`), start, end);
    const waiterRange = dateFilter(Prisma.raw(`created_at`), start, end);

    let previousStart: Date | undefined;
    let previousEnd: Date | undefined;
    if (!allTime && start && end) {
      const span = Math.max(0, end.getTime() - start.getTime());
      previousEnd = new Date(start.getTime() - 1);
      previousStart = new Date(previousEnd.getTime() - span);
    }
    const previousOrderRange = dateFilter(Prisma.raw(`created_at`), previousStart, previousEnd);
    const previousScanRange = dateFilter(Prisma.raw(`s.scanned_at`), previousStart, previousEnd);

    const [
      totals,
      service,
      guests,
      scanTotals,
      orderDays,
      scanDays,
      weekdayRows,
      hourRows,
      categoryRows,
      dishRows,
      dietRows,
      orderPlaces,
      scanPlaces,
      offerTotals,
      offerBreakdown,
      activeOffers,
      experienceReviewStats,
      dishReviewStats,
      experienceDistribution,
      attentionDishes,
      suggestionEvents,
      topSuggestionPairs,
      waiterStats,
      previousTotals,
      previousScans,
    ] = await Promise.all([
      prisma.$queryRaw<
        {
          orders: number;
          sales: number;
          customers: number;
          paid: number;
          unpaid: number;
          rejected_orders: number;
          rejected_sales: number;
        }[]
      >`
        SELECT
          COUNT(*) FILTER (WHERE status::text <> 'REJECTED')::int AS orders,
          COALESCE(SUM(total) FILTER (WHERE status::text <> 'REJECTED'), 0)::float AS sales,
          COUNT(DISTINCT customer_id) FILTER (WHERE status::text <> 'REJECTED')::int AS customers,
          COALESCE(SUM(total) FILTER (WHERE status::text = 'SERVED' AND paid_at IS NOT NULL), 0)::float AS paid,
          COALESCE(SUM(total) FILTER (WHERE status::text = 'SERVED' AND paid_at IS NULL), 0)::float AS unpaid,
          COUNT(*) FILTER (WHERE status::text = 'REJECTED')::int AS rejected_orders,
          COALESCE(SUM(total) FILTER (WHERE status::text = 'REJECTED'), 0)::float AS rejected_sales
        FROM menu_orders
        WHERE restaurant_id = ${restaurant.id}
        ${orderRange}
      `,
      prisma.$queryRaw<
        { served: number; avg_minutes: number; under_10: number; to_20: number; to_30: number; over_30: number }[]
      >`
        SELECT
          COUNT(*)::int AS served,
          COALESCE(AVG(mins), 0)::float AS avg_minutes,
          COUNT(*) FILTER (WHERE mins < 10)::int AS under_10,
          COUNT(*) FILTER (WHERE mins >= 10 AND mins < 20)::int AS to_20,
          COUNT(*) FILTER (WHERE mins >= 20 AND mins < 30)::int AS to_30,
          COUNT(*) FILTER (WHERE mins >= 30)::int AS over_30
        FROM (
          SELECT EXTRACT(EPOCH FROM (MIN(e.created_at) - o.created_at)) / 60 AS mins
          FROM menu_orders o
          JOIN menu_order_events e ON e.order_id = o.id AND e.status::text = 'SERVED'
          WHERE o.restaurant_id = ${restaurant.id}
            AND o.status::text = 'SERVED'
            ${orderRangeAliased}
          GROUP BY o.id, o.created_at
        ) speeds
      `,
      prisma.$queryRaw<{ first_time: number; returning: number; items: number }[]>`
        SELECT
          COUNT(*) FILTER (WHERE visits = 1)::int AS first_time,
          COUNT(*) FILTER (WHERE visits > 1)::int AS returning,
          COALESCE((
            SELECT SUM(i.quantity)::int
            FROM menu_order_items i
            JOIN menu_orders o ON o.id = i.order_id
            WHERE o.restaurant_id = ${restaurant.id}
              AND o.status::text <> 'REJECTED'
              ${orderRangeAliased}
          ), 0)::int AS items
        FROM (
          SELECT customer_id, COUNT(*)::int AS visits
          FROM menu_orders
          WHERE restaurant_id = ${restaurant.id}
            AND status::text <> 'REJECTED'
            ${orderRange}
          GROUP BY customer_id
        ) guests
      `,
      prisma.$queryRaw<{ scans: number; guests: number }[]>`
        SELECT COUNT(*)::int AS scans, COUNT(DISTINCT s.visitor_id)::int AS guests
        FROM scans s
        JOIN qr_codes q ON q.id = s.qr_code_id
        WHERE q.restaurant_id = ${restaurant.id}
        ${scanRange}
      `,
      prisma.$queryRaw<{ bucket: string; orders: number; sales: number }[]>`
        SELECT
          to_char(${orderSeries}, 'YYYY-MM-DD HH24:00') AS bucket,
          COUNT(*) FILTER (WHERE status::text <> 'REJECTED')::int AS orders,
          COALESCE(SUM(total) FILTER (WHERE status::text <> 'REJECTED'), 0)::float AS sales
        FROM menu_orders
        WHERE restaurant_id = ${restaurant.id}
        ${orderRange}
        GROUP BY 1
        ORDER BY 1
      `,
      prisma.$queryRaw<{ bucket: string; scans: number }[]>`
        SELECT to_char(${scanSeries}, 'YYYY-MM-DD HH24:00') AS bucket, COUNT(*)::int AS scans
        FROM scans s
        JOIN qr_codes q ON q.id = s.qr_code_id
        WHERE q.restaurant_id = ${restaurant.id}
        ${scanRange}
        GROUP BY 1
        ORDER BY 1
      `,
      prisma.$queryRaw<{ dow: number; orders: number; sales: number }[]>`
        SELECT
          EXTRACT(DOW FROM created_at AT TIME ZONE ${ZONE})::int AS dow,
          COUNT(*) FILTER (WHERE status::text <> 'REJECTED')::int AS orders,
          COALESCE(SUM(total) FILTER (WHERE status::text <> 'REJECTED'), 0)::float AS sales
        FROM menu_orders
        WHERE restaurant_id = ${restaurant.id}
        ${orderRange}
        GROUP BY 1
      `,
      prisma.$queryRaw<{ hour: number; orders: number; sales: number }[]>`
        SELECT
          EXTRACT(HOUR FROM created_at AT TIME ZONE ${ZONE})::int AS hour,
          COUNT(*) FILTER (WHERE status::text <> 'REJECTED')::int AS orders,
          COALESCE(SUM(total) FILTER (WHERE status::text <> 'REJECTED'), 0)::float AS sales
        FROM menu_orders
        WHERE restaurant_id = ${restaurant.id}
        ${orderRange}
        GROUP BY 1
      `,
      prisma.$queryRaw<{ name: string; quantity: number; sales: number }[]>`
        SELECT COALESCE(c.name, 'Uncategorised') AS name,
          SUM(i.quantity)::int AS quantity,
          COALESCE(SUM(i.quantity * i.unit_price), 0)::float AS sales
        FROM menu_order_items i
        JOIN menu_orders o ON ${keptItemsJoin}
        LEFT JOIN menu_items mi ON mi.id = i.menu_item_id
        LEFT JOIN menu_categories c ON c.id = mi.category_id
        GROUP BY 1
        ORDER BY sales DESC
        LIMIT 8
      `,
      prisma.$queryRaw<{ name: string; quantity: number; sales: number }[]>`
        SELECT i.name,
          SUM(i.quantity)::int AS quantity,
          COALESCE(SUM(i.quantity * i.unit_price), 0)::float AS sales
        FROM menu_order_items i
        JOIN menu_orders o ON ${keptItemsJoin}
        GROUP BY i.name
        ORDER BY quantity DESC, sales DESC
        LIMIT 8
      `,
      prisma.$queryRaw<{ name: string; quantity: number; sales: number }[]>`
        SELECT
          CASE
            WHEN mi.is_non_veg THEN 'Non-veg'
            WHEN mi.is_veg THEN 'Veg'
            ELSE 'Other'
          END AS name,
          SUM(i.quantity)::int AS quantity,
          COALESCE(SUM(i.quantity * i.unit_price), 0)::float AS sales
        FROM menu_order_items i
        JOIN menu_orders o ON ${keptItemsJoin}
        LEFT JOIN menu_items mi ON mi.id = i.menu_item_id
        GROUP BY 1
        ORDER BY sales DESC
      `,
      prisma.$queryRaw<{ name: string; orders: number; sales: number }[]>`
        SELECT
          CASE
            WHEN channel::text = 'DELIVERY' THEN 'Delivery'
            ELSE COALESCE(NULLIF(table_number, ''), 'Counter')
          END AS name,
          COUNT(*) FILTER (WHERE status::text <> 'REJECTED')::int AS orders,
          COALESCE(SUM(total) FILTER (WHERE status::text <> 'REJECTED'), 0)::float AS sales
        FROM menu_orders
        WHERE restaurant_id = ${restaurant.id}
        ${orderRange}
        GROUP BY 1
        ORDER BY sales DESC, orders DESC
        LIMIT 8
      `,
      prisma.$queryRaw<{ name: string; scans: number }[]>`
        SELECT
          CASE
            WHEN q.type::text = 'RESTAURANT_DELIVERY' THEN 'Delivery'
            ELSE COALESCE(t.table_number, 'Menu')
          END AS name,
          COUNT(*)::int AS scans
        FROM scans s
        JOIN qr_codes q ON q.id = s.qr_code_id
        LEFT JOIN restaurant_tables t ON t.qr_code_id = q.id
        WHERE q.restaurant_id = ${restaurant.id}
        ${scanRange}
        GROUP BY 1
        ORDER BY scans DESC
        LIMIT 8
      `,
      prisma.$queryRaw<
        { offer_orders: number; discount_total: number; offer_sales: number }[]
      >`
        SELECT
          COUNT(*) FILTER (
            WHERE status::text <> 'REJECTED'
              AND COALESCE(discount, 0) > 0
          )::int AS offer_orders,
          COALESCE(SUM(discount) FILTER (
            WHERE status::text <> 'REJECTED'
              AND COALESCE(discount, 0) > 0
          ), 0)::float AS discount_total,
          COALESCE(SUM(total) FILTER (
            WHERE status::text <> 'REJECTED'
              AND COALESCE(discount, 0) > 0
          ), 0)::float AS offer_sales
        FROM menu_orders
        WHERE restaurant_id = ${restaurant.id}
        ${orderRange}
      `,
      prisma.$queryRaw<
        { offer_id: number; title: string; type: string; redemptions: number; discount: number }[]
      >`
        SELECT
          COALESCE(NULLIF(elem->>'offerId', '')::int, 0) AS offer_id,
          COALESCE(NULLIF(elem->>'title', ''), 'Offer') AS title,
          COALESCE(NULLIF(elem->>'type', ''), 'ITEM_DISCOUNT') AS type,
          COUNT(*)::int AS redemptions,
          COALESCE(SUM(COALESCE(NULLIF(elem->>'amount', '')::float, 0)), 0)::float AS discount
        FROM menu_orders o
        CROSS JOIN LATERAL jsonb_array_elements(
          CASE
            WHEN o.offers_applied IS NULL THEN '[]'::jsonb
            WHEN jsonb_typeof(o.offers_applied::jsonb) = 'array' THEN o.offers_applied::jsonb
            ELSE '[]'::jsonb
          END
        ) AS elem
        WHERE o.restaurant_id = ${restaurant.id}
          AND o.status::text <> 'REJECTED'
          ${orderRangeAliased}
        GROUP BY 1, 2, 3
        HAVING COUNT(*) > 0
        ORDER BY redemptions DESC, discount DESC
        LIMIT 6
      `,
      prisma.menuOffer.findMany({
        where: { restaurantId: restaurant.id, status: "ACTIVE" },
        orderBy: [{ priority: "desc" }, { updatedAt: "desc" }],
        take: 8,
        select: {
          id: true,
          title: true,
          type: true,
          status: true,
          startsAt: true,
          endsAt: true,
          badgeLabel: true,
        },
      }),
      prisma.$queryRaw<{ count: number; avg: number; low: number }[]>`
        SELECT
          COUNT(*)::int AS count,
          COALESCE(AVG(rating), 0)::float AS avg,
          COUNT(*) FILTER (WHERE rating <= 2)::int AS low
        FROM restaurant_experience_reviews
        WHERE restaurant_id = ${restaurant.id}
        ${experienceRange}
      `,
      prisma.$queryRaw<{ count: number; avg: number; low: number }[]>`
        SELECT
          COUNT(*)::int AS count,
          COALESCE(AVG(rating), 0)::float AS avg,
          COUNT(*) FILTER (WHERE rating <= 2)::int AS low
        FROM dish_reviews
        WHERE restaurant_id = ${restaurant.id}
        ${experienceRange}
      `,
      prisma.$queryRaw<{ rating: number; count: number }[]>`
        SELECT rating::int AS rating, COUNT(*)::int AS count
        FROM restaurant_experience_reviews
        WHERE restaurant_id = ${restaurant.id}
        ${experienceRange}
        GROUP BY 1
        ORDER BY 1
      `,
      prisma.$queryRaw<{ id: number; name: string; image: string | null; avg: number; count: number }[]>`
        SELECT
          mi.id,
          mi.name,
          mi.image,
          AVG(dr.rating)::float AS avg,
          COUNT(*)::int AS count
        FROM dish_reviews dr
        JOIN menu_items mi ON mi.id = dr.menu_item_id
        WHERE dr.restaurant_id = ${restaurant.id}
          AND dr.menu_item_id IS NOT NULL
          ${dateFilter(Prisma.raw(`dr.created_at`), start, end)}
        GROUP BY mi.id, mi.name, mi.image
        HAVING COUNT(*) >= 1 AND AVG(dr.rating) < 4
        ORDER BY avg ASC, count DESC
        LIMIT 5
      `,
      prisma.$queryRaw<{ event: string; count: number }[]>`
        SELECT event::text AS event, COUNT(*)::int AS count
        FROM menu_item_suggestion_events
        WHERE restaurant_id = ${restaurant.id}
        ${suggestionRange}
        GROUP BY 1
      `,
      prisma.$queryRaw<
        {
          source_item_id: number;
          suggested_item_id: number;
          source_name: string;
          suggested_name: string;
          impressions: number;
          adds: number;
        }[]
      >`
        SELECT
          e.source_item_id,
          e.suggested_item_id,
          COALESCE(src.name, CONCAT('Dish #', e.source_item_id)) AS source_name,
          COALESCE(sug.name, CONCAT('Dish #', e.suggested_item_id)) AS suggested_name,
          COUNT(*) FILTER (WHERE e.event::text = 'IMPRESSION')::int AS impressions,
          COUNT(*) FILTER (WHERE e.event::text = 'ADD')::int AS adds
        FROM menu_item_suggestion_events e
        LEFT JOIN menu_items src ON src.id = e.source_item_id
        LEFT JOIN menu_items sug ON sug.id = e.suggested_item_id
        WHERE e.restaurant_id = ${restaurant.id}
        ${dateFilter(Prisma.raw(`e.created_at`), start, end)}
        GROUP BY 1, 2, 3, 4
        HAVING COUNT(*) FILTER (WHERE e.event::text = 'IMPRESSION') > 0
        ORDER BY adds DESC, impressions DESC
        LIMIT 5
      `,
      prisma.$queryRaw<{ total: number; pending: number; avg_ack_minutes: number }[]>`
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE status = 'PENDING')::int AS pending,
          COALESCE(
            AVG(
              EXTRACT(EPOCH FROM (acknowledged_at - created_at)) / 60
            ) FILTER (WHERE acknowledged_at IS NOT NULL),
            0
          )::float AS avg_ack_minutes
        FROM waiter_requests
        WHERE restaurant_id = ${restaurant.id}
        ${waiterRange}
      `,
      previousStart && previousEnd
        ? prisma.$queryRaw<{ orders: number; sales: number }[]>`
            SELECT
              COUNT(*) FILTER (WHERE status::text <> 'REJECTED')::int AS orders,
              COALESCE(SUM(total) FILTER (WHERE status::text <> 'REJECTED'), 0)::float AS sales
            FROM menu_orders
            WHERE restaurant_id = ${restaurant.id}
            ${previousOrderRange}
          `
        : Promise.resolve([{ orders: 0, sales: 0 }]),
      previousStart && previousEnd
        ? prisma.$queryRaw<{ scans: number }[]>`
            SELECT COUNT(*)::int AS scans
            FROM scans s
            JOIN qr_codes q ON q.id = s.qr_code_id
            WHERE q.restaurant_id = ${restaurant.id}
            ${previousScanRange}
          `
        : Promise.resolve([{ scans: 0 }]),
    ]);

    const series = new Map<string, { sales: number; orders: number; scans: number }>();
    const take = (key: string) => {
      const normalized = bucket === "hour" ? key.slice(0, 16) : key.slice(0, 10);
      const current = series.get(normalized) || { sales: 0, orders: 0, scans: 0 };
      series.set(normalized, current);
      return current;
    };
    for (const row of orderDays) {
      const current = take(row.bucket);
      current.orders = num(row.orders);
      current.sales = num(row.sales);
    }
    for (const row of scanDays) take(row.bucket).scans = num(row.scans);

    const points =
      bucket === "week" || !start || !end ? [...series.keys()].sort() : ([] as string[]);
    if (bucket !== "week" && start && end) {
      const step = bucket === "hour" ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
      const seen = new Set<string>();
      for (let time = start.getTime(), guard = 0; time <= end.getTime() && guard < 200; time += step, guard += 1) {
        const key = bucketKey(new Date(time), bucket);
        if (!seen.has(key)) {
          seen.add(key);
          points.push(key);
        }
      }
    }

    const weekdayMap = new Map(weekdayRows.map((row) => [num(row.dow), row]));
    const hourMap = new Map(hourRows.map((row) => [num(row.hour), row]));
    const placeMap = new Map<string, { name: string; scans: number; orders: number; sales: number }>();
    for (const row of orderPlaces) {
      if (num(row.orders) <= 0 && num(row.sales) <= 0) continue;
      placeMap.set(row.name, { name: row.name, scans: 0, orders: num(row.orders), sales: num(row.sales) });
    }
    for (const row of scanPlaces) {
      const current = placeMap.get(row.name) || { name: row.name, scans: 0, orders: 0, sales: 0 };
      current.scans = num(row.scans);
      placeMap.set(row.name, current);
    }

    const total = totals[0];
    const speed = service[0];
    const sales = num(total?.sales);
    const orders = num(total?.orders);
    const scans = num(scanTotals[0]?.scans);
    const guestVisits = num(scanTotals[0]?.guests);
    const guestMix = guests[0];
    const pace =
      speed && num(speed.served) > 0
        ? [
            { label: "< 10m", count: num(speed.under_10) },
            { label: "10–20", count: num(speed.to_20) },
            { label: "20–30", count: num(speed.to_30) },
            { label: "30m+", count: num(speed.over_30) },
          ]
        : [];

    const suggestionMap = new Map(
      suggestionEvents.map((row) => [row.event, num(row.count)] as const),
    );
    const suggestionImpressions = suggestionMap.get("IMPRESSION") || 0;
    const suggestionAdds = suggestionMap.get("ADD") || 0;
    const suggestionDismisses = suggestionMap.get("DISMISS") || 0;

    const experienceCount = num(experienceReviewStats[0]?.count);
    const dishCount = num(dishReviewStats[0]?.count);
    const experienceAvg = num(experienceReviewStats[0]?.avg);
    const dishAvg = num(dishReviewStats[0]?.avg);
    const overallReviewCount = experienceCount + dishCount;
    const overallReviewAvg =
      overallReviewCount > 0
        ? (experienceAvg * experienceCount + dishAvg * dishCount) / overallReviewCount
        : 0;

    const offerOrderCount = num(offerTotals[0]?.offer_orders);
    const discountTotal = num(offerTotals[0]?.discount_total);
    const now = new Date();
    const liveOffers = activeOffers.filter((offer) => {
      if (offer.startsAt && offer.startsAt > now) return false;
      if (offer.endsAt && offer.endsAt < now) return false;
      return true;
    });

    const prevSales = num(previousTotals[0]?.sales);
    const prevOrders = num(previousTotals[0]?.orders);
    const prevScans = num(previousScans[0]?.scans);

    const payload = {
      success: true as const,
      restaurant: {
        currency: restaurant.currency,
        orderingEnabled: restaurant.orderingEnabled,
        acceptingOrders: orderingGate.acceptingOrders,
        orderingEffective: orderingGate.effective,
        orderingReason: orderingGate.reason,
      },
      range: { bucket },
      summary: {
        sales,
        orders,
        average: orders > 0 ? sales / orders : 0,
        customers: num(total?.customers),
        scans,
        guests: guestVisits,
        paid: num(total?.paid),
        unpaid: num(total?.unpaid),
        rejectedOrders: num(total?.rejected_orders),
        rejectedSales: num(total?.rejected_sales),
        firstTime: num(guestMix?.first_time),
        returning: num(guestMix?.returning),
        items: num(guestMix?.items),
        avgMinutes: num(speed?.avg_minutes),
        served: num(speed?.served),
        previous:
          previousStart && previousEnd
            ? { sales: prevSales, orders: prevOrders, scans: prevScans }
            : null,
      },
      conversion: {
        scanToOrder: scans > 0 ? Number((orders / scans).toFixed(3)) : 0,
        guestToOrder: guestVisits > 0 ? Number((orders / guestVisits).toFixed(3)) : 0,
        itemsPerOrder: orders > 0 ? Number((num(guestMix?.items) / orders).toFixed(2)) : 0,
        rejectRate: orders + num(total?.rejected_orders) > 0
          ? Number(
              (
                num(total?.rejected_orders) /
                (orders + num(total?.rejected_orders))
              ).toFixed(3),
            )
          : 0,
      },
      reviews: {
        experienceCount,
        dishCount,
        experienceAvg: Number(experienceAvg.toFixed(2)),
        dishAvg: Number(dishAvg.toFixed(2)),
        overallAvg: Number(overallReviewAvg.toFixed(2)),
        overallCount: overallReviewCount,
        lowExperience: num(experienceReviewStats[0]?.low),
        lowDish: num(dishReviewStats[0]?.low),
        distribution: [1, 2, 3, 4, 5].map((star) => ({
          star,
          count: num(experienceDistribution.find((row) => num(row.rating) === star)?.count),
        })),
        attentionDishes: attentionDishes.map((row) => ({
          id: num(row.id),
          name: row.name,
          image: row.image,
          avg: Number(num(row.avg).toFixed(2)),
          count: num(row.count),
        })),
      },
      suggestions: {
        impressions: suggestionImpressions,
        adds: suggestionAdds,
        dismisses: suggestionDismisses,
        ctr:
          suggestionImpressions > 0
            ? Number((suggestionAdds / suggestionImpressions).toFixed(3))
            : 0,
        topPairs: topSuggestionPairs.map((row) => ({
          sourceItemId: num(row.source_item_id),
          suggestedItemId: num(row.suggested_item_id),
          sourceName: row.source_name,
          suggestedName: row.suggested_name,
          impressions: num(row.impressions),
          adds: num(row.adds),
          ctr:
            num(row.impressions) > 0
              ? Number((num(row.adds) / num(row.impressions)).toFixed(3))
              : 0,
        })),
      },
      offers: {
        activeCount: liveOffers.length,
        catalogActive: activeOffers.length,
        ordersWithOffer: offerOrderCount,
        discountTotal,
        offerSales: num(offerTotals[0]?.offer_sales),
        attachRate: orders > 0 ? Number((offerOrderCount / orders).toFixed(3)) : 0,
        active: liveOffers.map((offer) => ({
          id: offer.id,
          title: offer.title,
          type: offer.type,
          badgeLabel: offer.badgeLabel,
          endsAt: offer.endsAt?.toISOString() || null,
        })),
        top: offerBreakdown
          .filter((row) => num(row.offer_id) > 0 || row.title)
          .map((row) => ({
            offerId: num(row.offer_id),
            title: row.title,
            type: row.type,
            redemptions: num(row.redemptions),
            discount: num(row.discount),
          })),
      },
      serviceDesk: {
        waiterCalls: num(waiterStats[0]?.total),
        pendingCalls: num(waiterStats[0]?.pending),
        avgAckMinutes: Number(num(waiterStats[0]?.avg_ack_minutes).toFixed(1)),
      },
      series: points.map((key) => ({
        label: axisLabel(key, bucket),
        ...(series.get(key) || { sales: 0, orders: 0, scans: 0 }),
      })),
      weekdays: WEEK_ORDER.map((dow) => ({
        label: WEEK[dow].slice(0, 3),
        orders: num(weekdayMap.get(dow)?.orders),
        sales: num(weekdayMap.get(dow)?.sales),
      })),
      hours: Array.from({ length: 24 }, (_, hour) => ({
        label: `${hour % 12 || 12} ${hour >= 12 ? "PM" : "AM"}`,
        orders: num(hourMap.get(hour)?.orders),
        sales: num(hourMap.get(hour)?.sales),
      })),
      service: pace,
      categories: categoryRows.map((row) => ({
        name: row.name,
        quantity: num(row.quantity),
        sales: num(row.sales),
      })),
      dishes: dishRows.map((row) => ({ name: row.name, quantity: num(row.quantity), sales: num(row.sales) })),
      diet: dietRows.map((row) => ({ name: row.name, quantity: num(row.quantity), sales: num(row.sales) })),
      places: [...placeMap.values()].sort((a, b) => b.sales - a.sales || b.scans - a.scans).slice(0, 8),
    };

    await cacheSetJson(cacheKey, payload, TTL.stats);
    return NextResponse.json(payload);
  } catch (error) {
    return restaurantErrorResponse(error, "Internal Server Error");
  }
}
