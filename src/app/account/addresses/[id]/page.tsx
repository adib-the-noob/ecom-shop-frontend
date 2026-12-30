import { notFound } from "next/navigation";
import { AddressForm } from "@/components/address-form";
import { DeleteAddress } from "@/components/delete-address";
import { Page } from "@/components/ui";
import { getAddress } from "@/lib/profile";

export const metadata = { title: "Edit address" };

export default async function EditAddress({ params }: PageProps<"/account/addresses/[id]">) {
  const address = await getAddress((await params).id);
  if (!address) notFound();
  return (
    <Page title="Edit address" width="max-w-md">
      <AddressForm address={address} />
      <DeleteAddress id={address.id} />
    </Page>
  );
}
