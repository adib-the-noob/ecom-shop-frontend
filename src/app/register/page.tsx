import Link from "next/link";
import { register } from "@/app/actions";
import { ActionForm, Field } from "@/components/form";
import { link, Page } from "@/components/ui";

export const metadata = { title: "Create an account" };

export default async function Register({ searchParams }: PageProps<"/register">) {
  const isOrdering = (await searchParams).next === "checkout";
  return (
    <Page title="Create an account" width="max-w-md">
      <ActionForm action={register} submitLabel="Create account">
        {isOrdering && <input type="hidden" name="next" value="checkout" />}
        <Field name="name" label="Your name" autoComplete="name" maxLength={150} required />
        <Field
          name="phone"
          label="Mobile number"
          hint="We send a code to it."
          type="tel"
          autoComplete="tel"
          placeholder="01712345678"
          required
        />
        <Field name="email" label="Email (optional)" hint="You can also log in with it." type="email" autoComplete="email" />
      </ActionForm>
      <Link href={`/login${isOrdering ? "?next=checkout" : ""}`} className={`${link} self-start`}>
        I have an account
      </Link>
    </Page>
  );
}
