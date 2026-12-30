import { CartContents } from "@/components/cart-contents";
import { Page } from "@/components/ui";
import { getCart } from "@/lib/cart-cookie";

export const metadata = { title: "Cart" };

export default async function CartPage() {
  return (
    <Page title="Cart">
      <CartContents cart={await getCart()} />
    </Page>
  );
}
