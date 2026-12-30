import Link from "next/link";
import type { Cart } from "@/lib/cart-cookie";
import { taka } from "@/lib/money";
import { CartLine } from "./cart-line";
import { button, Empty } from "./ui";

/** For the cart page and the cart panel. The total goes beside the lines where there is room. */
export function CartContents({ cart, onChanged }: { cart: Cart; onChanged?: () => Promise<void> }) {
  if (!cart.lines.length)
    return (
      <Empty href="/" action="See products">
        Nothing in it yet. What you add stays here for 30 days.
      </Empty>
    );
  return (
    <div className="@container">
      <div className="grid items-start gap-8 @min-[62rem]:grid-cols-[1fr_20rem]">
        <ul className="divide-y divide-line border-y border-line">
          {cart.lines.map((line) => (
            <CartLine key={line.id} line={line} onChanged={onChanged} />
          ))}
        </ul>
        <div className="flex flex-col gap-4 rounded-xl bg-mist p-5">
          <p className="flex items-baseline justify-between text-lg font-semibold">
            Total <span className="price text-3xl">{taka(cart.total)}</span>
          </p>
          {cart.canOrder ? (
            <Link href="/checkout" className={button}>
              Check out
            </Link>
          ) : (
            <p className="font-semibold text-bad">Something in your cart ran out. Change it to check out.</p>
          )}
        </div>
      </div>
    </div>
  );
}
