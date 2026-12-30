import { fileOf, orNotFound } from "./api";
import { userApi } from "./auth";

type ApiAddress = {
  id: string;
  label: string;
  address: string;
  city: string;
  postal_code: string;
  is_billing: boolean;
  is_shipping: boolean;
};

const addressFromApi = ({ postal_code, is_billing, is_shipping, ...address }: ApiAddress) => ({
  ...address,
  postalCode: postal_code,
  isBilling: is_billing,
  isShipping: is_shipping,
  /** On one line, as the courier gets it. */
  text: [address.address, address.city, postal_code].filter(Boolean).join(", "),
});

export type Address = ReturnType<typeof addressFromApi>;

export async function getProfile(options: { next?: "checkout" } = {}) {
  const profile = await userApi<{
    email: string | null;
    full_name: string;
    phone_number: string;
    picture: string | null;
    addresses: ApiAddress[];
  }>("profile/", options);
  return {
    email: profile.email,
    name: profile.full_name,
    phone: profile.phone_number,
    picture: profile.picture && fileOf(profile.picture),
    addresses: profile.addresses.map(addressFromApi),
  };
}

/** Null when it is not one of theirs. */
export const getAddress = (id: string) =>
  orNotFound(userApi<ApiAddress>(`addresses/${encodeURIComponent(id)}/`).then(addressFromApi));
