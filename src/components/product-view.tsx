"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { addToCart } from "@/app/actions";
import { available, priced } from "@/lib/cart";
import { taka } from "@/lib/money";
import { hasValue, optionGroups, pick } from "@/lib/options";
import type { Product } from "@/lib/products";
import { Quantity } from "./quantity";
import { button, link, ProductImage } from "./ui";

/** The photos follow the chosen option, so they and the buying part are one component. */
export function ProductView({ product }: { product: Product }) {
  const { variants, attributes } = product;
  const forSale = variants.filter((variant) => variant.forSale.length);
  const groups = optionGroups(attributes, variants);
  const [chosenId, setChosen] = useState(forSale.length === 1 ? forSale[0].id : undefined);
  const chosen = variants.find((variant) => variant.id === chosenId);
  const [shownId, setShown] = useState<string>();
  const [quantity, setQuantity] = useState(1);
  const [result, setResult] = useState<{ error?: string }>();
  const options = useRef<HTMLDivElement>(null);
  const [isPending, startTransition] = useTransition();

  const { images } = product;
  const shown =
    images.find((image) => image.id === shownId) ?? images.find((image) => chosen?.images.includes(image.id)) ?? images[0];
  const left = chosen ? available(chosen.forSale) : 0;
  const { parts, total } = priced(chosen?.forSale ?? [], quantity);
  const prices = forSale.map((variant) => variant.forSale[0].price);
  const [low, high] = [Math.min(...prices), Math.max(...prices)];

  const choose = (index: number, value: string) => {
    const next = pick(variants, groups, chosen, index, value);
    if (!next) return;
    setChosen(next.id);
    setShown(undefined);
    setQuantity(Math.min(quantity, available(next.forSale)));
    setResult(undefined);
  };

  return (
    <main className="mx-auto grid max-w-6xl gap-x-12 gap-y-6 px-4 pt-6 pb-16 md:grid-cols-2">
      <div className="flex flex-col gap-3">
        <ProductImage
          file={shown?.file ?? product.image}
          alt={product.name}
          sizes="(min-width: 72rem) 34rem, (min-width: 48rem) 50vw, 100vw"
          isFirst
        />
        {images.length > 1 && (
          <div className="grid grid-cols-5 gap-2">
            {images.map((image, index) => (
              <button
                key={image.id}
                type="button"
                aria-label={`Photo ${index + 1}`}
                aria-pressed={image === shown}
                onClick={() => setShown(image.id)}
                className="rounded-xl border-2 border-transparent aria-pressed:border-indigo"
              >
                <ProductImage file={image.file} sizes="7rem" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl md:text-4xl">{product.name}</h1>
          <p className="price text-4xl md:text-5xl" aria-live="polite">
            {!forSale.length
              ? "Sold out"
              : chosen
                ? taka(chosen.forSale[0].price)
                : low === high
                  ? taka(low)
                  : `${taka(low)} – ${taka(high)}`}
          </p>
        </div>

        <div ref={options} className="flex scroll-mt-4 flex-col gap-6 empty:hidden">
          {groups.map((group, index) => (
            <fieldset key={group.name} className="flex flex-col gap-2">
              <legend className="mb-2 font-semibold">{group.name}</legend>
              <div className="flex flex-wrap gap-2">
                {group.values.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={!!chosen && hasValue(chosen, group, index, value)}
                    disabled={!forSale.some((variant) => hasValue(variant, group, index, value))}
                    onClick={() => choose(index, value)}
                    className="h-11 rounded-lg border-2 border-line px-4 font-semibold hover:border-quiet disabled:border-dashed disabled:text-quiet disabled:line-through disabled:hover:border-line aria-pressed:border-indigo aria-pressed:bg-indigo aria-pressed:text-white"
                  >
                    {value}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
        </div>

        {forSale.length > 0 && (
          <div className="sticky bottom-0 -mx-4 flex flex-col gap-3 border-t border-line bg-white px-4 py-3 md:static md:m-0 md:border-0 md:p-0">
            {chosen && parts.length > 1 && (
              <p>
                {parts.map((part) => `${part.quantity} at ${taka(part.price)}`).join(", ")}. Together {taka(total)}.
              </p>
            )}
            <div className="flex gap-3">
              {chosen && (
                <Quantity
                  value={quantity}
                  max={left}
                  label="Amount"
                  onChange={(value) => {
                    setQuantity(value);
                    setResult(undefined);
                  }}
                />
              )}
              <button
                type="button"
                aria-disabled={isPending}
                onClick={() => {
                  // On a phone the options can be below the screen.
                  if (!chosen) options.current?.scrollIntoView();
                  else if (!isPending)
                    startTransition(async () => setResult(await addToCart(product.id, chosen.id, quantity)));
                }}
                className={`${button} flex-1`}
              >
                {chosen ? "Add to cart" : `Choose ${groups.map((group) => group.name.toLowerCase()).join(" and ")}`}
              </button>
            </div>
            <div aria-live="polite">
              {result &&
                (result.error ? (
                  <p className="font-semibold text-bad">{result.error}</p>
                ) : (
                  <p className="font-semibold text-good">
                    Added to your cart.{" "}
                    <Link href="/cart" className={link}>
                      View cart
                    </Link>
                  </p>
                ))}
            </div>
            {chosen && left <= 5 && <p className="text-quiet">Only {left} left.</p>}
          </div>
        )}

        <p className="text-quiet">Pay in cash when it arrives. You can order without paying anything now.</p>

        {product.description && (
          <section className="flex flex-col gap-2 border-t border-line pt-5">
            <h2 className="text-2xl">Description</h2>
            {/* The backend cleans it when it is saved. */}
            <div className="description max-w-prose" dangerouslySetInnerHTML={{ __html: product.description }} />
          </section>
        )}

        {attributes.some((attribute) => !attribute.hasStock) && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-t border-line pt-5">
            {attributes
              .filter((attribute) => !attribute.hasStock)
              .map((attribute) => (
                <div key={attribute.name} className="contents">
                  <dt className="text-quiet">{attribute.name}</dt>
                  <dd className="font-semibold">{attribute.value}</dd>
                </div>
              ))}
          </dl>
        )}
      </div>
    </main>
  );
}
