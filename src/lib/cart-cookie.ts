import { cookies } from "next/headers";
import { available, type CartLine, formatCart, parseCart, priced } from "./cart";
import { getProduct } from "./products";

const COOKIE = "shop_cart";

export const readCart = async () => parseCart((await cookies()).get(COOKIE)?.value);

/** Only in actions, because pages can't set cookies. */
export async function writeCart(lines: CartLine[]) {
  const store = await cookies();
  if (!lines.length) return store.delete(COOKIE);
  store.set(COOKIE, formatCart(lines), { httpOnly: true, sameSite: "lax", maxAge: 30 * 24 * 60 * 60, path: "/" });
}

/** The cart with today's names, prices and stock. `left` is less than `quantity` when there isn't enough. */
export async function getCart() {
  const lines = await Promise.all(
    (await readCart()).map(async (line) => {
      const product = await getProduct(line.product);
      const variant = product?.variants.find(({ id }) => id === line.variant);
      const forSale = variant?.forSale ?? [];
      return {
        id: line.variant,
        quantity: line.quantity,
        product: { id: line.product, name: product?.name ?? "No longer sold", image: product?.image ?? null },
        option: variant?.name ?? "",
        left: available(forSale),
        ...priced(forSale, line.quantity),
      };
    }),
  );
  return {
    lines,
    total: lines.reduce((sum, line) => sum + line.total, 0),
    canOrder: lines.length > 0 && lines.every((line) => line.left >= line.quantity),
  };
}

export type Cart = Awaited<ReturnType<typeof getCart>>;
