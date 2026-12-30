"use client";

import { button, Page } from "@/components/ui";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <Page title="The shop can't be reached">
      <p className="text-lg text-quiet">Your cart is kept. Try again in a moment.</p>
      <button type="button" onClick={() => retry()} className={`${button} self-start`}>
        Try again
      </button>
    </Page>
  );
}
