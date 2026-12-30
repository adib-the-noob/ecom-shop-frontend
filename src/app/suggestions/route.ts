import type { NextRequest } from "next/server";
import { getProducts } from "@/lib/products";

/** For the search box, while someone types. The browser can't reach the backend itself. */
export async function GET(request: NextRequest) {
  const search = request.nextUrl.searchParams.get("search") ?? "";
  return Response.json(await getProducts(1, search, 6));
}
