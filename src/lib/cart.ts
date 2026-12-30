export type CartLine = { product: string; variant: string; quantity: number };

/** What fits in a cookie of 4 KB. */
export const MAX_LINES = 40;
export const MAX_QUANTITY = 999;

const LINE = /^([0-9a-f-]{36})\.([0-9a-f-]{36})\.([1-9]\d{0,2})$/;

/** The cart cookie: "product.variant.quantity" for each line, with "~" between them. Skips what makes no sense. */
export const parseCart = (cookie = ""): CartLine[] =>
  cookie
    .split("~")
    .flatMap((part) => {
      const match = part.match(LINE);
      return match ? [{ product: match[1], variant: match[2], quantity: Number(match[3]) }] : [];
    })
    .slice(0, MAX_LINES);

export const formatCart = (lines: CartLine[]) =>
  lines.map((line) => `${line.product}.${line.variant}.${line.quantity}`).join("~");

export type Lot = { price: number; remaining: number };

export const available = (forSale: Lot[]) => forSale.reduce((sum, lot) => sum + lot.remaining, 0);

/** What an amount costs. The oldest lot goes first, so one amount can have two prices. Counts only what there is. */
export function priced(forSale: Lot[], quantity: number) {
  const parts: { quantity: number; price: number }[] = [];
  let needed = quantity;
  for (const { price, remaining } of forSale) {
    const taken = Math.min(needed, remaining);
    if (!taken) break;
    const last = parts.at(-1);
    if (last?.price === price) last.quantity += taken;
    else parts.push({ quantity: taken, price });
    needed -= taken;
  }
  return { parts, total: parts.reduce((sum, part) => sum + part.quantity * part.price, 0) };
}
