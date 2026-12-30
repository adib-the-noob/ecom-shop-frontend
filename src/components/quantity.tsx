"use client";

import { MAX_QUANTITY } from "@/lib/cart";
import { AddIcon, MinusIcon } from "./icons";

/** Minus, the amount, plus. */
export function Quantity(props: { value: number; max: number; label: string; isBusy?: boolean; onChange: (value: number) => void }) {
  const { value, label } = props;
  const max = Math.min(props.max, MAX_QUANTITY);
  const step = "grid size-11 place-items-center disabled:text-line";
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-lg border-2 border-line bg-white">
      <button
        type="button"
        aria-label="One less"
        disabled={value <= 1 || props.isBusy}
        // More than there is, after others bought some: straight to what is left.
        onClick={() => props.onChange(Math.max(1, Math.min(value - 1, max)))}
        className={step}
      >
        <MinusIcon className="size-5" />
      </button>
      <span aria-live="polite" className="min-w-8 text-center text-lg font-bold tabular-nums">
        {value}
      </span>
      <button
        type="button"
        aria-label="One more"
        disabled={value >= max || props.isBusy}
        onClick={() => props.onChange(value + 1)}
        className={step}
      >
        <AddIcon className="size-5" />
      </button>
    </div>
  );
}
