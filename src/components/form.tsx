"use client";

import { startTransition, useActionState, useId, useRef, type ComponentProps, type ReactNode } from "react";
import { button } from "./ui";

export type FormState = { error?: string; saved?: boolean };

export function ActionForm(props: {
  action: (state: FormState, data: FormData) => Promise<FormState>;
  submitLabel: string;
  /** Empties the fields once it is saved, for passwords. */
  isCleared?: boolean;
  children: ReactNode;
}) {
  const form = useRef<HTMLFormElement>(null);
  const [state, submit, isPending] = useActionState(async (previous: FormState, data: FormData) => {
    const next = await props.action(previous, data);
    if (next?.saved && props.isCleared) form.current?.reset();
    return next;
  }, {});
  return (
    <form
      ref={form}
      action={submit}
      // React empties a form after its action, also when the action refuses what was typed.
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        if (!isPending) startTransition(() => submit(data));
      }}
      className="flex flex-col gap-5"
    >
      {props.children}
      {state.error && (
        <p role="alert" className="rounded-lg bg-bad/10 p-3 font-semibold text-bad">
          {state.error}
        </p>
      )}
      {state.saved && !isPending && (
        <p role="status" className="font-semibold text-good">
          Saved.
        </p>
      )}
      <button type="submit" aria-disabled={isPending} className={button}>
        {isPending ? "One moment" : props.submitLabel}
      </button>
    </form>
  );
}

export const box = "w-full rounded-lg border-2 border-line bg-white px-3 text-lg hover:border-quiet focus:border-indigo focus:outline-none";

export function Field({ label, hint, ...input }: ComponentProps<"input"> & { label: string; hint?: string }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <input id={id} aria-describedby={hint && `${id}-hint`} className={`${box} h-12 read-only:bg-mist read-only:text-quiet`} {...input} />
      {hint && (
        <p id={`${id}-hint`} className="text-quiet">
          {hint}
        </p>
      )}
    </div>
  );
}

export function TextArea({ label, ...input }: ComponentProps<"textarea"> & { label: string }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <textarea id={id} rows={3} className={`${box} py-2`} {...input} />
    </div>
  );
}

export function Select({ label, children, ...select }: ComponentProps<"select"> & { label: string }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <select id={id} className={`${box} h-12`} {...select}>
        {children}
      </select>
    </div>
  );
}

export const Checkbox = ({ label, ...input }: ComponentProps<"input"> & { label: string }) => (
  <label className="flex min-h-11 items-center gap-3 text-lg">
    <input type="checkbox" className="size-6 accent-indigo" {...input} />
    {label}
  </label>
);
