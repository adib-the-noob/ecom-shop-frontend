"use client";

import { useState } from "react";
import type { Address } from "@/lib/profile";
import { AddressFields } from "./address-form";

const option = "flex min-h-11 items-start gap-3 rounded-lg border-2 border-line p-3 text-lg has-checked:border-indigo";

/** One of the saved addresses, or a new one, which the backend saves with the order. */
export function DeliveryAddress({ saved }: { saved: Address[] }) {
  const [chosen, setChosen] = useState((saved.find((address) => address.isShipping) ?? saved[0])?.id ?? "");
  const radio = (id: string) => (
    <input
      type="radio"
      name="addressId"
      value={id}
      checked={chosen === id}
      onChange={() => setChosen(id)}
      className="mt-0.5 size-6 shrink-0 accent-indigo"
      required
    />
  );
  return (
    <>
      {saved.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 font-semibold">Deliver to</legend>
          {saved.map((address) => (
            <label key={address.id} className={option}>
              {radio(address.id)}
              <span className="wrap-anywhere">
                {address.label && <span className="block font-bold">{address.label}</span>}
                {address.text}
              </span>
            </label>
          ))}
          <label className={option}>
            {radio("")}
            A new address
          </label>
        </fieldset>
      )}
      {(!chosen || !saved.length) && (
        <>
          <AddressFields />
          <p className="text-quiet">We save this address to your account when you order.</p>
        </>
      )}
    </>
  );
}
