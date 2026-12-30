import { userApi } from "./auth";
import { units } from "./money";
import { formatDate } from "./orders";
import type { ApiPage } from "./pages";

export const returnReasons = {
  FAULTY: "It doesn't work",
  BROKEN: "It arrived broken",
  OTHER: "Something else",
};

export const refundMethods = ["bKash", "Nagad"];

type ApiReturn = {
  id: string;
  reason: keyof typeof returnReasons;
  refund_method: string;
  refund_number: string;
  status: "WAITING" | "ACCEPTED" | "DECLINED";
  /** Why it was declined. */
  answer: string;
  refunded: { refund: string; refund_method: string; created_at: string } | null;
  created_at: string;
  items: { id: string; variant: { name: string; product: { name: string } }; quantity: number }[];
};

const fromApi = (request: ApiReturn) => ({
  id: request.id,
  reason: returnReasons[request.reason],
  payTo: `${request.refund_method} ${request.refund_number}`,
  status: request.status,
  answer: request.answer,
  refunded: request.refunded && {
    amount: units(request.refunded.refund),
    method: request.refunded.refund_method,
    date: formatDate(request.refunded.created_at),
  },
  date: formatDate(request.created_at),
  goods: request.items
    .map(({ quantity, variant }) => `${quantity} × ${[variant.product.name, variant.name].filter(Boolean).join(", ")}`)
    .join("\n"),
});

/** What they asked to send back from this order, the newest first. */
export const getReturns = async (order: string) =>
  (await userApi<ApiPage<ApiReturn>>(`orders/${encodeURIComponent(order)}/returns/`)).results.map(fromApi);
