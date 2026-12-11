export const ORDER_STATUSES = [
  "PLACED",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "SERVED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "REJECTED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type OrderChannel = "DINE_IN" | "DELIVERY";

const DINE_IN_FORWARD: Record<string, number> = {
  PLACED: 0,
  ACCEPTED: 1,
  PREPARING: 2,
  READY: 3,
  SERVED: 4,
};

const DELIVERY_FORWARD: Record<string, number> = {
  PLACED: 0,
  ACCEPTED: 1,
  PREPARING: 2,
  READY: 3,
  OUT_FOR_DELIVERY: 4,
  DELIVERED: 5,
};

export function isTerminalStatus(status: string) {
  return status === "SERVED" || status === "DELIVERED" || status === "REJECTED";
}

export function canMoveStatus(
  from: OrderStatus,
  to: OrderStatus,
  channel: OrderChannel = "DINE_IN",
) {
  if (isTerminalStatus(from)) return false;
  if (to === "REJECTED") return from === "PLACED";
  if (to === "PLACED") return false;
  if (from === "PLACED") return to === "ACCEPTED";

  if (channel === "DELIVERY") {
    if (to === "SERVED") return false;
    const fromRank = DELIVERY_FORWARD[from];
    const toRank = DELIVERY_FORWARD[to];
    return toRank !== undefined && fromRank !== undefined && toRank > fromRank;
  }

  if (to === "OUT_FOR_DELIVERY" || to === "DELIVERED") return false;
  const fromRank = DINE_IN_FORWARD[from];
  const toRank = DINE_IN_FORWARD[to];
  return toRank !== undefined && fromRank !== undefined && toRank > fromRank;
}

export function ownerStage(status: string, channel: OrderChannel = "DINE_IN") {
  switch (status) {
    case "PLACED":
      return {
        title: "Time to accept or reject",
        hint: "Accept the plate, or reject it with a short reason.",
        action: "Accept",
        next: "ACCEPTED" as const,
      };
    case "ACCEPTED":
      return {
        title: "Time to start cooking",
        hint: "The next step is to start cooking.",
        action: "Start cooking",
        next: "PREPARING" as const,
      };
    case "PREPARING":
      return {
        title: "Time to finish cooking",
        hint: channel === "DELIVERY"
          ? "Mark ready when the order can leave for delivery."
          : "Mark the plate ready when it can leave the kitchen.",
        action: "Mark ready",
        next: "READY" as const,
      };
    case "READY":
      if (channel === "DELIVERY") {
        return {
          title: "Send out for delivery",
          hint: "Mark out for delivery when the rider or staff leaves.",
          action: "Out for delivery",
          next: "OUT_FOR_DELIVERY" as const,
        };
      }
      return {
        title: "Time to serve",
        hint: "Mark served when the plate reaches the table.",
        action: "Mark served",
        next: "SERVED" as const,
      };
    case "OUT_FOR_DELIVERY":
      return {
        title: "Complete delivery",
        hint: "Mark delivered when the guest has the order.",
        action: "Mark delivered",
        next: "DELIVERED" as const,
      };
    default:
      return null;
  }
}

export function customerStatusCopy(
  status: string,
  rejectReason?: string | null,
  channel: OrderChannel = "DINE_IN",
) {
  switch (status) {
    case "PLACED":
      return "Sent to the kitchen";
    case "ACCEPTED":
      return channel === "DELIVERY" ? "Restaurant accepted your order" : "The kitchen has your plate";
    case "PREPARING":
      return "On the fire";
    case "READY":
      return channel === "DELIVERY" ? "Packed and ready to leave" : "On its way";
    case "OUT_FOR_DELIVERY":
      return "On the way to you";
    case "DELIVERED":
      return "Delivered — pay cash on delivery";
    case "SERVED":
      return "At your table";
    case "REJECTED":
      return rejectReason
        ? `The kitchen couldn't take this. ${rejectReason}`
        : "The kitchen couldn't take this";
    default:
      return "Sent to the kitchen";
  }
}
