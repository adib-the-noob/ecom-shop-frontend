import Link from "next/link";
import { notFound } from "next/navigation";
import { RememberSearch } from "@/components/search-box";
import { Empty, link, Pager, ProductImage } from "@/components/ui";
import { taka } from "@/lib/money";
import { pageNumber } from "@/lib/pages";
import { getProducts } from "@/lib/products";

export default async function Home({ searchParams }: PageProps<"/">) {
  const query = await searchParams;
  const search = String(query.search ?? "").trim();
  const page = pageNumber(query.page);
  const found = await getProducts(page, search);
  if (!found) notFound();
  return (
    <>
      {!search && page === 1 && (
        <div className="bg-indigo text-white">
          <h1 className="mx-auto max-w-6xl px-4 pt-6 pb-10 text-5xl/[0.95] sm:pt-10 sm:pb-14 sm:text-7xl/[0.95]">
            We bring it from China. You pay when it arrives.
          </h1>
        </div>
      )}
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-8 pb-16">
        {search && page === 1 && found.rows.length > 0 && <RememberSearch search={search} image={found.rows[0].image} />}
        {search && (
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
            <h1 className="text-4xl wrap-anywhere">Results for “{search}”</h1>
            <Link href="/" className={link}>
              Show everything
            </Link>
          </div>
        )}
        {found.rows.length === 0 &&
          (search ? (
            <p className="text-lg text-quiet">Nothing found. Try a shorter word, like the brand.</p>
          ) : (
            <Empty href="/cart" action="View cart">
              Everything is sold out right now. New goods are on their way.
            </Empty>
          ))}
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {found.rows.map((product, index) => (
            <li key={product.id}>
              <Link href={`/products/${product.id}`} className="group flex flex-col gap-3 rounded-xl">
                <ProductImage
                  file={product.image}
                  sizes="(min-width: 64rem) 17rem, (min-width: 48rem) 33vw, 50vw"
                  isFirst={index === 0}
                />
                <div>
                  <h2 className="text-lg/6 font-semibold! tracking-normal! group-hover:underline">{product.name}</h2>
                  <p className="price text-2xl">
                    {product.from < product.to && <span className="text-base font-semibold text-quiet">From&nbsp;</span>}
                    {taka(product.from)}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <Pager
          page={page}
          hasNext={found.hasNext}
          labels={["Previous", "Next"]}
          href={(to) => `/?${new URLSearchParams({ ...(search && { search }), page: String(to) })}`}
        />
      </main>
    </>
  );
}
