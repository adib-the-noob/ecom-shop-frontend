import { Empty, Page } from "@/components/ui";

export default function NotFound() {
  return (
    <Page title="This page doesn't exist">
      <Empty href="/" action="See products">
        The link may be old, or the product is no longer sold.
      </Empty>
    </Page>
  );
}
