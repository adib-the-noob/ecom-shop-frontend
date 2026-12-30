"use client";

import { useRef, useState, useTransition } from "react";
import { viewCart } from "@/app/actions";
import type { Cart } from "@/lib/cart-cookie";
import { CartContents } from "./cart-contents";
import { CartIcon } from "./icons";
import { link } from "./ui";

/** The cart button in the header. It opens the cart over any page. */
export function CartPanel({ count, className }: { count: number; className: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [cart, setCart] = useState<Cart>();
  const [hasFailed, setFailed] = useState(false);
  const [, startTransition] = useTransition();

  const load = async () => {
    try {
      setCart(await viewCart());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };
  const open = () => {
    setCart(undefined);
    setFailed(false);
    dialog.current?.showModal();
    startTransition(load);
  };

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={open} className={className}>
        <CartIcon className="size-6" />
        Cart
        {count > 0 && (
          <span className="min-w-5 rounded-full bg-indigo px-1 text-center text-xs/5 font-bold text-white tabular-nums max-sm:absolute max-sm:top-0 max-sm:left-1/2 max-sm:ml-1">
            {count}
          </span>
        )}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="cart-panel-title"
        onClick={(event) => {
          // The dialog itself is only hit on its backdrop. A link leaves the page, but the header stays.
          const target = event.target as Element;
          if (target === event.currentTarget || target.closest("a")) event.currentTarget.close();
        }}
        className="ml-auto h-dvh max-h-none w-full max-w-md overscroll-contain bg-white text-ink backdrop:bg-ink/40"
      >
        <div className="flex min-h-full flex-col gap-4 p-4">
          <div className="flex items-center justify-between">
            <h2 id="cart-panel-title" className="text-3xl">
              Cart
            </h2>
            <button type="button" onClick={() => dialog.current?.close()} className={`${link} min-h-11 px-2`}>
              Close
            </button>
          </div>
          {hasFailed ? (
            <p role="alert" className="font-semibold text-bad">
              Your cart can&apos;t be shown now. Close it and try again.
            </p>
          ) : cart ? (
            <CartContents cart={cart} onChanged={load} />
          ) : (
            <p role="status" className="text-quiet">
              One moment
            </p>
          )}
        </div>
      </dialog>
    </>
  );
}
