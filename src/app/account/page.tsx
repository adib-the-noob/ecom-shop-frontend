import Link from "next/link";
import { changePassword, logout, saveProfile } from "@/app/actions";
import { ActionForm, Field } from "@/components/form";
import { ChevronIcon, OrdersIcon } from "@/components/icons";
import { Photo } from "@/components/photo";
import { link, Page } from "@/components/ui";
import { getProfile } from "@/lib/profile";

export const metadata = { title: "Your account" };

const section = "grid gap-x-10 gap-y-5 border-t border-line pt-8 md:grid-cols-[14rem_1fr]";

export default async function Account() {
  const profile = await getProfile();
  return (
    <Page title="Your account" width="max-w-3xl">
      <Photo file={profile.picture} name={profile.name} />

      <Link
        href="/orders"
        className="flex items-center gap-3 rounded-xl bg-mist p-5 text-lg font-bold transition-colors hover:text-indigo"
      >
        <OrdersIcon className="size-6" />
        Your orders
        <ChevronIcon className="ml-auto size-5" />
      </Link>

      <section className={section}>
        <h2 className="text-2xl">Your details</h2>
        <ActionForm action={saveProfile} submitLabel="Save details">
          <Field name="name" label="Your name" autoComplete="name" defaultValue={profile.name} maxLength={150} required />
          <Field name="phone" label="Mobile number" type="tel" autoComplete="tel" defaultValue={profile.phone} required />
          <Field
            name="currentPassword"
            label="Current password"
            hint="Only needed to change your mobile number."
            type="password"
            autoComplete="current-password"
          />
          {profile.email && (
            <Field label="Email" hint="You can log in with this, so it can't be changed." type="email" value={profile.email} readOnly />
          )}
        </ActionForm>
      </section>

      <section className={section}>
        <h2 className="text-2xl">Your addresses</h2>
        <div className="flex flex-col gap-4">
          {profile.addresses.length === 0 ? (
            <p className="text-lg text-quiet">Save one, and it is filled in when you order.</p>
          ) : (
            <ul className="divide-y divide-line border-y border-line">
              {profile.addresses.map((address) => (
                <li key={address.id} className="flex items-start justify-between gap-5 py-4">
                  <div>
                    {address.label && <p className="font-bold">{address.label}</p>}
                    <p className="wrap-anywhere">{address.text}</p>
                    {(address.isShipping || address.isBilling) && (
                      <p className="font-semibold text-good">
                        {address.isShipping && address.isBilling
                          ? "For delivery and billing"
                          : address.isShipping
                            ? "For delivery"
                            : "For billing"}
                      </p>
                    )}
                  </div>
                  <Link
                    href={`/account/addresses/${address.id}`}
                    aria-label={`Edit ${address.label || address.text}`}
                    className={link}
                  >
                    Edit
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link href="/account/addresses/new" className={`${link} self-start`}>
            Add an address
          </Link>
        </div>
      </section>

      <section className={section}>
        <h2 className="text-2xl">Change password</h2>
        <div className="flex flex-col gap-5">
          <ActionForm action={changePassword} submitLabel="Change password" isCleared>
            {/* Tells password managers whose password it is. */}
            <input name="username" autoComplete="username" value={profile.phone} readOnly hidden />
            <Field name="current" label="Current password" type="password" autoComplete="current-password" required />
            <Field
              name="password"
              label="New password"
              hint="At least 8 characters. Your other devices are logged out."
              type="password"
              autoComplete="new-password"
              required
            />
          </ActionForm>
        </div>
      </section>

      <form action={logout} className="border-t border-line pt-8">
        <button type="submit" className={link}>
          Log out
        </button>
      </form>
    </Page>
  );
}
