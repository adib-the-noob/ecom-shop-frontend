import type { SVGProps } from "react";

/** A T whose crossbar is an arrow. src/app/icon.svg is the same drawing in fixed colors. */
export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" {...props}>
      <rect width="32" height="32" rx="8" fill="var(--primary)" />
      <path
        d="M8 11.5h16m-4.25-4.25L24 11.5l-4.25 4.25M14 11.5V25"
        stroke="var(--primary-foreground)"
        strokeWidth="2.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
