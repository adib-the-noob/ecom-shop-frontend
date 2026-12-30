"use client";

import { useTransition } from "react";
import { deleteAddress } from "@/app/actions";

export function DeleteAddress({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => confirm("Delete this address? Your old orders keep it.") && startTransition(() => deleteAddress(id))}
      className="min-h-11 self-start font-semibold text-bad underline underline-offset-4"
    >
      Delete address
    </button>
  );
}
