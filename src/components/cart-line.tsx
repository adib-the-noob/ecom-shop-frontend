"use client";

import Link from "next/link";
import { useTransition } from "react";
import { setCartQuantity } from "@/app/actions";
import type { Cart } from "@/lib/cart-cookie";
import { taka } from "@/lib/money";
import { Quantity } from "./quantity";
import { ProductImage } from "./ui";

export function CartLine({ line, onChanged }: { line: Cart["lines"][number]; onChanged?: () => Promise<void> }) {
  const [isPending, startTransition] = useTransition();
  const change = (quantity: number) =>
    startTransition(async () => {
      await setCartQuantity(line.id, quantity);
      await onChanged?.();
    });
  return (
    <li className="flex gap-4 py-5">
      <div className="w-24 shrink-0">
        <ProductImage file={line.product.image} sizes="6rem" />
      </div>
      <div className="flex min-w-0 grow flex-col gap-3">
        <div className="flex flex-wrap justify-between gap-x-4">
          <div>
            <Link href={`/products/${line.product.id}`} className="text-lg font-bold hover:underline">
              {line.product.name}
            </Link>
            {line.option && <p className="text-quiet">{line.option}</p>}
          </div>
          {line.left > 0 && <p className="price text-2xl">{taka(line.total)}</p>}
        </div>
        {line.parts.length > 1 && (
          <p className="text-quiet">{line.parts.map((part) => `${part.quantity} at ${taka(part.price)}`).join(", ")}</p>
        )}
        {line.left < line.quantity && (
          <p role="alert" className="font-semibold text-bad">
            {line.left ? `Only ${line.left} left. Lower the amount to order.` : "Sold out. Remove it to order the rest."}
          </p>
        )}
        <div className="flex items-center gap-5">
          {line.left > 0 && (
            <Quantity
              value={line.quantity}
              max={line.left}
              label={`Amount of ${line.product.name}`}
              isBusy={isPending}
              onChange={change}
            />
          )}
          <button type="button" disabled={isPending} onClick={() => change(0)} className="font-semibold text-quiet underline underline-offset-4 hover:text-bad">
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
