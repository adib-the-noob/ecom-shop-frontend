import { saveAddress } from "@/app/actions";
import type { Address } from "@/lib/profile";
import { ActionForm, Checkbox, Field, TextArea } from "./form";

export const AddressFields = ({ address }: { address?: Address }) => (
  <>
    <TextArea
      name="address"
      label="Address"
      autoComplete="street-address"
      placeholder="House 12, Road 5, Dhanmondi"
      defaultValue={address?.address}
      maxLength={1000}
      required
    />
    <Field name="city" label="City" autoComplete="address-level2" defaultValue={address?.city} maxLength={100} required />
    <Field name="postalCode" label="Postal code (optional)" autoComplete="postal-code" defaultValue={address?.postalCode} maxLength={20} />
    <Field name="label" label="Name for it (optional)" placeholder="Home" defaultValue={address?.label} maxLength={50} />
  </>
);

export const AddressForm = ({ address, isFirst }: { address?: Address; isFirst?: boolean }) => (
  <ActionForm action={saveAddress.bind(null, address?.id ?? null)} submitLabel="Save address">
    <AddressFields address={address} />
    {/* The first one is for both, and one that is chosen stays so until another takes over. */}
    {!isFirst && (
      <div>
        {address?.isShipping ? <p>This is your delivery address.</p> : <Checkbox name="isShipping" label="Deliver here from now on" />}
        {address?.isBilling ? <p>This is your billing address.</p> : <Checkbox name="isBilling" label="Use it for billing" />}
      </div>
    )}
  </ActionForm>
);
