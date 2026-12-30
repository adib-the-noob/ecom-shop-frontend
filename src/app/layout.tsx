import type { Metadata } from "next";
import { Anek_Bangla, Anek_Latin } from "next/font/google";
import Form from "next/form";
import Link from "next/link";
import { CartPanel } from "@/components/cart-panel";
import { SearchIcon, UserIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { hasSession } from "@/lib/auth";
import { readCart } from "@/lib/cart-cookie";
import "./globals.css";

const latin = Anek_Latin({ subsets: ["latin"], axes: ["wdth"], variable: "--font-anek-latin" });
const bangla = Anek_Bangla({ subsets: ["bengali"], axes: ["wdth"], variable: "--font-anek-bangla" });

export const metadata: Metadata = {
  title: { default: "TRADEXA", template: "%s | TRADEXA" },
  description: "Goods from China, delivered in Bangladesh. Pay in cash when they arrive.",
};

// Prices and stock are live, so nothing may be prerendered at build time.
export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const isLoggedIn = await hasSession();
  const count = (await readCart()).reduce((sum, line) => sum + line.quantity, 0);
  // Icons above the words on a phone, or they don't fit beside the name.
  const item =
    "relative flex h-12 min-w-14 flex-col items-center justify-center rounded-lg px-1 text-sm/4 font-semibold transition-colors hover:text-indigo sm:h-11 sm:flex-row sm:gap-1.5 sm:px-2 sm:text-base";
  return (
    <html lang="en" className={`${latin.variable} ${bangla.variable}`}>
      <body>
        <header className="sticky top-0 z-10 border-b border-line bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <Link href="/" className="flex items-center gap-2 text-xl max-sm:mr-auto font-extrabold tracking-tight">
              <Logo className="size-8" />
              TRADEXA
            </Link>
            <nav aria-label="Your things" className="flex gap-1 sm:order-3 sm:ml-auto">
              {isLoggedIn ? (
                <Link href="/account" className={item}>
                  <UserIcon className="size-6" />
                  Account
                </Link>
              ) : (
                <Link href="/login" className={item}>
                  <UserIcon className="size-6" />
                  Log in
                </Link>
              )}
              <CartPanel count={count} className={item} />
            </nav>
            <Form action="/" role="search" className="relative w-full sm:order-2 sm:ml-4 sm:w-auto sm:max-w-lg sm:flex-1">
              <input
                type="search"
                name="search"
                aria-label="Search products"
                placeholder="Search products"
                className="h-11 w-full rounded-full bg-mist pr-4 pl-11 text-base placeholder:text-quiet"
              />
              <button type="submit" aria-label="Search" className="absolute inset-y-0 left-0 grid w-11 place-items-center rounded-full text-quiet hover:text-indigo">
                <SearchIcon className="size-5" />
              </button>
            </Form>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
