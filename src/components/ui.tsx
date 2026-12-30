import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ProductIcon } from "./icons";

export const button =
  "inline-flex h-12 items-center justify-center rounded-lg bg-indigo px-6 text-lg font-bold text-white transition-colors hover:bg-ink disabled:bg-line disabled:text-quiet aria-disabled:opacity-60";
export const link = "font-semibold text-indigo underline underline-offset-4 hover:text-ink";

export const Page = ({ title, width = "max-w-6xl", children }: { title: string; width?: string; children: ReactNode }) => (
  <main className={`mx-auto flex flex-col gap-6 px-4 pt-8 pb-16 ${width}`}>
    <h1 className="text-4xl">{title}</h1>
    {children}
  </main>
);

/** Multiplied, so the white around most product photos takes the color of the tile. */
export const ProductImage = (props: { file: string | null; alt?: string; sizes: string; isFirst?: boolean }) => (
  <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-mist">
    {props.file ? (
      <Image
        src={`/uploads/${props.file}`}
        alt={props.alt ?? ""}
        fill
        sizes={props.sizes}
        preload={props.isFirst}
        className="object-contain p-[8%] mix-blend-multiply"
      />
    ) : (
      <ProductIcon className="absolute inset-0 m-auto size-1/3 text-line" aria-hidden />
    )}
  </div>
);

export const Empty = ({ children, href, action }: { children: ReactNode; href: string; action: string }) => (
  <div className="flex flex-col items-start gap-5">
    <p className="max-w-prose text-lg text-quiet">{children}</p>
    <Link href={href} className={button}>
      {action}
    </Link>
  </div>
);

export function Pager(props: { page: number; hasNext: boolean; labels: [string, string]; href: (page: number) => string }) {
  if (props.page === 1 && !props.hasNext) return null;
  return (
    <nav aria-label="Pages" className="flex justify-between text-lg">
      {props.page > 1 ? (
        <Link href={props.href(props.page - 1)} className={link}>
          {props.labels[0]}
        </Link>
      ) : (
        <span />
      )}
      {props.hasNext && (
        <Link href={props.href(props.page + 1)} className={link}>
          {props.labels[1]}
        </Link>
      )}
    </nav>
  );
}
