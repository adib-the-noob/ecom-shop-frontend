import Link from "next/link";
import { notFound } from "next/navigation";
import { Empty, Page, Pager, ProductImage } from "@/components/ui";
import { taka } from "@/lib/money";
import { getOrders, statuses } from "@/lib/orders";
import { pageNumber } from "@/lib/pages";

export const metadata = { title: "Your orders" };

export default async function Orders({ searchParams }: PageProps<"/orders">) {
  const page = pageNumber((await searchParams).page);
  const found = await getOrders(page);
  if (!found) notFound();
  return (
    <Page title="Your orders" width="max-w-3xl">
      {found.rows.length === 0 ? (
        <Empty href="/" action="See products">
          You have not ordered anything yet.
        </Empty>
      ) : (
        <ul className="flex flex-col gap-4">
          {found.rows.map((order) => {
            // One product can be on several lines: another option, or another price.
            const products = [...new Map(order.items.map(({ product }) => [product.id, product])).values()];
            const count = order.items.reduce((sum, item) => sum + item.quantity, 0);
            return (
              <li key={order.id}>
                <Link
                  href={`/orders/${order.id}`}
                  className="group flex flex-col gap-4 rounded-xl border border-line p-4 transition-colors hover:border-indigo sm:p-5"
                >
                  <span className="flex items-start justify-between gap-x-6">
                    <span>
                      <span className="block text-xl font-bold group-hover:underline">{statuses[order.status]}</span>
                      <span className="block text-quiet">
                        {order.number}, {order.date}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="price block text-2xl">{taka(order.total)}</span>
                      <span className="block text-quiet">
                        {count} {count === 1 ? "item" : "items"}
                      </span>
                    </span>
                  </span>
                  <span className="flex items-center gap-2">
                    {products.slice(0, 4).map((product) => (
                      <span key={product.id} className="w-16">
                        <ProductImage file={product.image} sizes="4rem" />
                      </span>
                    ))}
                    {products.length > 4 && <span className="pl-1 font-semibold text-quiet">+{products.length - 4}</span>}
                  </span>
                  <span className="line-clamp-2 wrap-anywhere">{products.map((product) => product.name).join(", ")}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <Pager page={page} hasNext={found.hasNext} labels={["Newer", "Older"]} href={(to) => `/orders?page=${to}`} />
    </Page>
  );
}
