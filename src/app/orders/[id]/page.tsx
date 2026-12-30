import Link from "next/link";
import { notFound } from "next/navigation";
import { button, link, Page, ProductImage } from "@/components/ui";
import { taka } from "@/lib/money";
import { getOrder, type Order, statuses } from "@/lib/orders";
import { getReturns } from "@/lib/returns";

export const metadata = { title: "Order" };

const notes: Record<Order["status"], string> = {
  PENDING: "We are packing it. You pay when it arrives.",
  SHIPPED: "The courier has it and will call you. Keep the cash ready.",
  DELIVERED: "You have it.",
  CANCELLED: "This order will not be sent.",
  RETURNED: "Everything came back to us.",
};

export default async function OrderPage({ params, searchParams }: PageProps<"/orders/[id]">) {
  const order = await getOrder((await params).id);
  if (!order) notFound();
  // Only what was delivered can have any.
  const returns = order.status === "DELIVERED" || order.status === "RETURNED" ? await getReturns(order.id) : [];
  const isWaiting = returns.some((request) => request.status === "WAITING");
  const isNew = (await searchParams).placed && order.status === "PENDING";
  return (
    <Page title={isNew ? "Thank you, we have your order" : statuses[order.status]}>
      <p className="text-lg">{notes[order.status]}</p>
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
        <div>
          <ul className="divide-y divide-line border-y border-line">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 py-4">
                <div className="w-16 shrink-0">
                  <ProductImage file={item.product.image} sizes="4rem" />
                </div>
                <div className="grow">
                  <Link href={`/products/${item.product.id}`} className="font-bold hover:underline">
                    {item.product.name}
                  </Link>
                  <p className="text-quiet">
                    {item.option && `${item.option}, `}
                    {item.quantity} at {taka(item.unitPrice)}
                    {item.returned > 0 && `, ${item.returned} returned`}
                  </p>
                </div>
                <span className="font-semibold tabular-nums">{taka((item.quantity - item.returned) * item.unitPrice)}</span>
              </li>
            ))}
          </ul>
          <p className="flex items-baseline justify-between py-4 text-lg font-semibold">
            Total <span className="price text-3xl">{taka(order.total)}</span>
          </p>
          {order.canReturn && !isWaiting && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2">
              <Link href={`/orders/${order.id}/return`} className={button}>
                Return items
              </Link>
              {order.returnUntil && <p className="text-quiet">Until {order.returnUntil}</p>}
            </div>
          )}
          {returns.length > 0 && (
            <section className="flex flex-col gap-3 pt-8">
              <h2 className="text-2xl">Returns</h2>
              <ul className="flex flex-col gap-4">
                {returns.map((request) => (
                  <li key={request.id} className="flex flex-col gap-1 rounded-xl border border-line p-4 sm:p-5">
                    <p className="text-lg font-bold">
                      {request.status === "WAITING"
                        ? "Waiting for our answer"
                        : request.status === "DECLINED"
                          ? "Not accepted"
                          : request.refunded?.amount
                            ? `${taka(request.refunded.amount)} paid back`
                            : "Returned"}
                    </p>
                    {request.status === "WAITING" && <p>Once we have checked the goods, we pay you back by {request.payTo}.</p>}
                    {request.answer && <p className="wrap-anywhere">{request.answer}</p>}
                    {!!request.refunded?.amount && (
                      <p>
                        By {request.refunded.method} on {request.refunded.date}
                      </p>
                    )}
                    <p className="whitespace-pre-line text-quiet">{request.goods}</p>
                    <p className="text-quiet">
                      {request.reason}, asked on {request.date}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <dl className="flex flex-col gap-4 rounded-xl bg-mist p-5">
          {[
            ["Order number", order.number],
            ["Ordered on", order.date],
            ["Delivered to", `${order.name}\n${order.address}`],
            ["Mobile number", order.phone],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-quiet">{label}</dt>
              <dd className="font-semibold wrap-anywhere whitespace-pre-line">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <Link href="/orders" className={`${link} self-start`}>
        All your orders
      </Link>
    </Page>
  );
}
