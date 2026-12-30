import { AddressForm } from "@/components/address-form";
import { Page } from "@/components/ui";
import { getProfile } from "@/lib/profile";

export const metadata = { title: "Add an address" };

export default async function NewAddress() {
  const { addresses } = await getProfile();
  return (
    <Page title="Add an address" width="max-w-md">
      <AddressForm isFirst={addresses.length === 0} />
    </Page>
  );
}
