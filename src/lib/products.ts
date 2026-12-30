import { cache } from "react";
import { api, fileOf, orNotFound } from "./api";
import { units } from "./money";
import type { ApiPage } from "./pages";

const image = (url: string | null) => url && fileOf(url);

/** What is for sale: the newest first, or the best matches of a search. Null when there is no such page. */
export async function getProducts(page: number, search: string, size = 24) {
  type Row = { id: string; name: string; image: string | null; price_from: string; price_to: string };
  const query = new URLSearchParams({ page: String(page), page_size: String(size), search });
  const found = await orNotFound(api<ApiPage<Row>>(`shop/?${query}`));
  return (
    found && {
      count: found.count,
      hasNext: found.next !== null,
      rows: found.results.map((row) => ({
        id: row.id,
        name: row.name,
        image: image(row.image),
        from: units(row.price_from),
        to: units(row.price_to),
      })),
    }
  );
}

export type Suggestions = NonNullable<Awaited<ReturnType<typeof getProducts>>>;

type ApiProduct = {
  id: string;
  name: string;
  description: string;
  image: string | null;
  images: { id: string; file: string; option: string }[];
  attributes: { name: string; value: string; has_stock: boolean }[];
  /** `for_sale` is in the order it is sold, empty when sold out. */
  variants: { id: string; name: string; for_sale: { price: string; remaining: number }[]; images: string[] }[];
};

const fromApi = (product: ApiProduct) => ({
  id: product.id,
  name: product.name,
  description: product.description,
  image: image(product.image),
  images: product.images.map(({ id, file }) => ({ id, file: fileOf(file) })),
  attributes: product.attributes.map(({ name, value, has_stock }) => ({ name, value, hasStock: has_stock })),
  variants: product.variants.map(({ for_sale, ...variant }) => ({
    ...variant,
    forSale: for_sale.map(({ price, remaining }) => ({ price: units(price), remaining })),
  })),
});

export type Product = ReturnType<typeof fromApi>;

/** Null when there is no such product. */
export const getProduct = cache((id: string) =>
  orNotFound(api<ApiProduct>(`shop/${encodeURIComponent(id)}/`).then(fromApi)),
);
