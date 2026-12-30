import { setPassword } from "@/app/actions";
import { ActionForm, Field } from "@/components/form";
import { Page } from "@/components/ui";

export const metadata = { title: "Set your password" };

export default async function SetPassword({ searchParams }: PageProps<"/set-password">) {
  const { username, next } = await searchParams;
  return (
    <Page title="Set your password" width="max-w-md">
      <p className="text-lg text-quiet">If you have an account, we just sent a code to its mobile number.</p>
      <ActionForm action={setPassword} submitLabel="Save and log in">
        {next === "checkout" && <input type="hidden" name="next" value="checkout" />}
        <Field name="username" label="Mobile number or email" autoComplete="username" autoCapitalize="none" defaultValue={String(username ?? "")} required />
        <Field name="otp" label="Code from the message" inputMode="numeric" autoComplete="one-time-code" required />
        <Field name="password" label="New password" hint="At least 8 characters." type="password" autoComplete="new-password" required />
      </ActionForm>
    </Page>
  );
}
