import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { askReturn } from "@/app/actions";
import { ActionForm, Field, Select, TextArea } from "@/components/form";
import { link, Page, ProductImage } from "@/components/ui";
import { taka } from "@/lib/money";
import { getOrder } from "@/lib/orders";
import { getProfile } from "@/lib/profile";
import { getReturns, refundMethods, returnReasons } from "@/lib/returns";

export const metadata = { title: "Return items" };

export default async function ReturnPage({ params }: PageProps<"/orders/[id]/return">) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();
  const [requests, profile] = await Promise.all([getReturns(id), getProfile()]);
  if (!order.canReturn || requests.some((request) => request.status === "WAITING")) redirect(`/orders/${id}`);
  const items = order.items.filter((item) => item.returned < item.quantity);
  return (
    <Page title="Return items" width="max-w-2xl">
      <p className="text-lg">
        Tell us what you want to send back from {order.number}. We check it when it arrives, then pay you back.
      </p>
      <ActionForm action={askReturn.bind(null, id)} submitLabel="Ask to return">
        <ul className="divide-y divide-line border-y border-line">
          {items.map((item) => {
            const left = item.quantity - item.returned;
            const name = [item.product.name, item.option].filter(Boolean).join(", ");
            return (
              <li key={item.id} className="flex items-center gap-4 py-4">
                <input type="hidden" name="itemId" value={item.id} />
                <div className="w-16 shrink-0">
                  <ProductImage file={item.product.image} sizes="4rem" />
                </div>
                <div className="grow">
                  <p className="font-bold">{name}</p>
                  <p className="text-quiet">{taka(item.unitPrice)} each</p>
                </div>
                <div className="w-28 shrink-0">
                  <Field
                    name={`quantity-${item.id}`}
                    label={`Return, of ${left}`}
                    aria-label={`How many of ${name} to return, of ${left}`}
                    type="number"
                    min={0}
                    max={left}
                    // With one thing in the order there is nothing to choose.
                    defaultValue={items.length === 1 && left === 1 ? 1 : 0}
                    required
                  />
                </div>
              </li>
            );
          })}
        </ul>
        <Select name="reason" label="What is wrong?" defaultValue="" required>
          <option value="" disabled>
            Choose a reason
          </option>
          {Object.entries(returnReasons).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <TextArea name="note" label="Tell us more (optional)" maxLength={255} />
        <Select name="refundMethod" label="Pay me back by">
          {refundMethods.map((method) => (
            <option key={method}>{method}</option>
          ))}
        </Select>
        <Field name="refundNumber" label="Number for the refund" type="tel" autoComplete="tel" defaultValue={profile.phone} required />
      </ActionForm>
      <Link href={`/orders/${id}`} className={`${link} self-start`}>
        Back to the order
      </Link>
    </Page>
  );
}
