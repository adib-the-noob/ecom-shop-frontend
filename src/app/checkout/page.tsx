import { redirect } from "next/navigation";
import { placeOrder } from "@/app/actions";
import { DeliveryAddress } from "@/components/delivery-address";
import { ActionForm, Field } from "@/components/form";
import { Page } from "@/components/ui";
import { getCart } from "@/lib/cart-cookie";
import { taka } from "@/lib/money";
import { getOrders } from "@/lib/orders";
import { getProfile } from "@/lib/profile";

export const metadata = { title: "Check out" };

export default async function Checkout() {
  const [cart, profile, orders] = await Promise.all([getCart(), getProfile({ next: "checkout" }), getOrders(1, { next: "checkout" })]);
  if (!cart.canOrder) redirect("/cart");
  return (
    <Page title="Check out">
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
        <ActionForm action={placeOrder} submitLabel={`Order for ${taka(cart.total)}`}>
          <Field name="name" label="Your name" autoComplete="name" defaultValue={profile.name} maxLength={255} required />
          <Field
            name="phone"
            label="Mobile number"
            hint="The courier calls this number."
            type="tel"
            autoComplete="tel"
            defaultValue={profile.phone || orders?.rows[0]?.phone}
            required
          />
          <DeliveryAddress saved={profile.addresses} />
          <input type="hidden" name="total" value={(cart.total / 100).toFixed(2)} />
          <p className="text-quiet">Pay in cash when it arrives.</p>
        </ActionForm>
        <div className="rounded-xl bg-mist p-5 max-lg:order-first">
          <h2 className="mb-3 text-2xl">Your order</h2>
          <ul className="flex flex-col gap-3">
            {cart.lines.map((line) => (
              <li key={line.id} className="flex justify-between gap-4">
                <span>
                  {line.quantity} × {line.product.name}
                  {line.option && <span className="block text-quiet">{line.option}</span>}
                </span>
                <span className="font-semibold tabular-nums">{taka(line.total)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-baseline justify-between border-t border-line pt-4 text-lg font-semibold">
            Total <span className="price text-3xl">{taka(cart.total)}</span>
          </p>
        </div>
      </div>
    </Page>
  );
}
