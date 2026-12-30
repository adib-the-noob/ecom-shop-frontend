import Link from "next/link";
import { login } from "@/app/actions";
import { ActionForm, Field } from "@/components/form";
import { link, Page } from "@/components/ui";

export const metadata = { title: "Log in" };

export default async function Login({ searchParams }: PageProps<"/login">) {
  const isOrdering = (await searchParams).next === "checkout";
  const next = isOrdering ? "?next=checkout" : "";
  return (
    <Page title="Log in" width="max-w-md">
      {isOrdering && <p className="text-lg text-quiet">Log in to order. Your cart is kept.</p>}
      <ActionForm action={login} submitLabel="Log in">
        {isOrdering && <input type="hidden" name="next" value="checkout" />}
        <Field name="username" label="Mobile number or email" autoComplete="username" autoCapitalize="none" required />
        <Field name="password" label="Password" type="password" autoComplete="current-password" required />
      </ActionForm>
      <div className="flex flex-wrap justify-between gap-3">
        <Link href={`/register${next}`} className={link}>
          Create an account
        </Link>
        <Link href={`/forgot-password${next}`} className={link}>
          Forgot your password?
        </Link>
      </div>
    </Page>
  );
}
