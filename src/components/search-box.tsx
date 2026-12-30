"use client";

import Form from "next/form";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { taka } from "@/lib/money";
import type { Suggestions } from "@/lib/products";
import { readRecent, type Recent, withRecent, writeRecent } from "@/lib/recent";
import { SearchIcon } from "./icons";
import { link, ProductImage } from "./ui";

/** On the results page: keeps this search for the list below. */
export function RememberSearch({ search, image }: Recent) {
  useEffect(() => writeRecent(withRecent(readRecent(), { search, image })), [search, image]);
  return null;
}

const row = "flex items-center gap-3 rounded-lg p-2 text-lg hover:bg-mist";
const Thumb = ({ file }: { file: string | null }) => (
  <span className="w-12 shrink-0">
    <ProductImage file={file} sizes="3rem" />
  </span>
);

/** Shows the recent searches, or products that match once someone types. */
export function SearchBox() {
  const input = useRef<HTMLInputElement>(null);
  const [isOpen, setOpen] = useState(false);
  const [recent, setRecent] = useState<Recent[]>([]);
  const [typed, setTyped] = useState("");
  const [found, setFound] = useState<Suggestions>();
  const search = typed.trim();
  // One letter matches nearly everything.
  const isSuggesting = search.length > 1;

  useEffect(() => {
    if (!isOpen || !isSuggesting) return;
    const request = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/suggestions?${new URLSearchParams({ search })}`, { signal: request.signal });
        setFound(response.ok ? await response.json() : undefined);
      } catch {
        // Typing went on, or there is no connection. Searching still works.
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [isOpen, isSuggesting, search]);

  const open = () => {
    setRecent(readRecent());
    setTyped(input.current!.value);
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    setFound(undefined);
  };
  const isShown = isOpen && (isSuggesting ? found : recent.length > 0);

  return (
    <Form
      action="/"
      role="search"
      onSubmit={close}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && close()}
      onKeyDown={(event) => {
        if (event.key === "Escape" && isShown) {
          event.preventDefault(); // or the browser empties the box too
          input.current?.focus();
          close();
        }
        const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
        if (!step || !isShown) return;
        event.preventDefault();
        const stops = [...event.currentTarget.querySelectorAll<HTMLElement>("input, li a")];
        stops.at((stops.indexOf(event.target as HTMLElement) + step) % stops.length)?.focus();
      }}
      className="relative w-full sm:order-2 sm:ml-4 sm:w-auto sm:max-w-lg sm:flex-1"
    >
      <input
        ref={input}
        type="search"
        name="search"
        aria-label="Search products"
        placeholder="Search products"
        autoComplete="off"
        onFocus={open}
        onClick={open}
        onChange={open}
        className="h-11 w-full rounded-full bg-mist pr-4 pl-11 text-base placeholder:text-quiet"
      />
      <button type="submit" aria-label="Search" className="absolute top-0 left-0 grid h-11 w-11 place-items-center rounded-full text-quiet hover:text-indigo">
        <SearchIcon className="size-5" />
      </button>
      <p role="status" className="sr-only">
        {isShown && isSuggesting && found && `${found.count} found. Use the arrow keys to choose.`}
      </p>
      {isShown && (
        <div
          // Keeps the focus in the box, or the list would be gone before the click.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full z-20 mt-2 max-h-[70dvh] overflow-y-auto rounded-xl border border-line bg-white p-2 shadow-lg"
        >
          {isSuggesting && found ? (
            <>
              <ul aria-label="Suggestions">
                {found.rows.map((product) => (
                  <li key={product.id}>
                    <Link
                      href={`/products/${product.id}`}
                      onClick={() => {
                        writeRecent(withRecent(readRecent(), { search: product.name, image: product.image }));
                        close();
                      }}
                      className={row}
                    >
                      <Thumb file={product.image} />
                      <span className="min-w-0 flex-1 truncate">{product.name}</span>
                      <span className="price">
                        {product.from < product.to && <span className="text-sm font-semibold text-quiet">From&nbsp;</span>}
                        {taka(product.from)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              {found.count === 0 && <p className="p-2 text-quiet">Nothing found. Try a shorter word.</p>}
              {found.hasNext && (
                <button type="submit" className={`${link} min-h-11 px-2`}>
                  Show all {found.count}
                </button>
              )}
            </>
          ) : (
            <>
              <div className="flex items-center justify-between px-2">
                <p id="recent-searches" className="font-semibold text-quiet">
                  Recent searches
                </p>
                <button
                  type="button"
                  onClick={() => {
                    writeRecent([]);
                    close();
                    input.current?.focus();
                  }}
                  className={`${link} min-h-11 px-2`}
                >
                  Clear
                </button>
              </div>
              <ul aria-labelledby="recent-searches">
                {recent.map(({ search, image }) => (
                  <li key={search}>
                    <Link
                      href={`/?${new URLSearchParams({ search })}`}
                      onClick={() => {
                        input.current!.value = search;
                        close();
                      }}
                      className={row}
                    >
                      <Thumb file={image} />
                      <span className="truncate">{search}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </Form>
  );
}
