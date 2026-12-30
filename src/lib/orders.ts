import { fileOf, orNotFound } from "./api";
import { userApi } from "./auth";
import { units } from "./money";
import type { ApiPage } from "./pages";

type ApiOrder = {
  id: string;
  number: number;
  customer_name: string;
  phone: string;
  address: string;
  status: "PENDING" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "RETURNED";
  created_at: string;
  can_return: boolean;
  /** Null without a limit. */
  return_until: string | null;
  items: {
    id: string;
    variant: { id: string; name: string; product: { id: string; name: string; image: string | null } };
    quantity: number;
    unit_price: string;
    returned: number;
  }[];
};

export const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" });

const fromApi = (order: ApiOrder) => {
  const items = order.items.map(({ variant, unit_price, ...item }) => ({
    ...item,
    unitPrice: units(unit_price),
    option: variant.name,
    product: { ...variant.product, image: variant.product.image && fileOf(variant.product.image) },
  }));
  return {
    id: order.id,
    number: `SO-${String(order.number).padStart(6, "0")}`,
    name: order.customer_name,
    phone: order.phone,
    address: order.address,
    status: order.status,
    date: formatDate(order.created_at),
    canReturn: order.can_return,
    returnUntil: order.return_until && formatDate(order.return_until),
    items,
    /** Without what came back. */
    total: items.reduce((sum, item) => sum + (item.quantity - item.returned) * item.unitPrice, 0),
  };
};

export type Order = ReturnType<typeof fromApi>;

export const statuses: Record<Order["status"], string> = {
  PENDING: "Being packed",
  SHIPPED: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  RETURNED: "Returned",
};

/** Newest first. Null when there is no such page. */
export async function getOrders(page: number, options: { next?: "checkout" } = {}) {
  const found = await orNotFound(userApi<ApiPage<ApiOrder>>(`orders/?page=${page}&page_size=20`, options));
  return found && { count: found.count, hasNext: found.next !== null, rows: found.results.map(fromApi) };
}

export const getOrder = (id: string) =>
  orNotFound(userApi<ApiOrder>(`orders/${encodeURIComponent(id)}/`).then(fromApi));
