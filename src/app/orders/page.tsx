import Link from "next/link";
import { notFound } from "next/navigation";
import { Empty, Page, Pager } from "@/components/ui";
import { taka } from "@/lib/money";
import { getOrders, statuses } from "@/lib/orders";
import { pageNumber } from "@/lib/pages";

export const metadata = { title: "Your orders" };

export default async function Orders({ searchParams }: PageProps<"/orders">) {
  const page = pageNumber((await searchParams).page);
  const found = await getOrders(page);
  if (!found) notFound();
  return (
    <Page title="Your orders">
      {found.rows.length === 0 ? (
        <Empty href="/" action="See products">
          You have not ordered anything yet.
        </Empty>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {found.rows.map((order) => (
            <li key={order.id}>
              <Link href={`/orders/${order.id}`} className="group flex flex-wrap justify-between gap-x-6 gap-y-1 py-4">
                <span>
                  <span className="text-lg font-bold group-hover:underline">{statuses[order.status]}</span>
                  <span className="block text-quiet">
                    {order.items.map((item) => item.product.name).filter((name, i, all) => all.indexOf(name) === i).join(", ")}
                  </span>
                </span>
                <span className="sm:text-right">
                  <span className="price text-xl">{taka(order.total)}</span>
                  <span className="block text-quiet">{order.date}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pager page={page} hasNext={found.hasNext} labels={["Newer", "Older"]} href={(to) => `/orders?page=${to}`} />
    </Page>
  );
}
