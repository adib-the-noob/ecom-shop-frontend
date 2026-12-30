import { forgotPassword } from "@/app/actions";
import { ActionForm, Field } from "@/components/form";
import { Page } from "@/components/ui";

export const metadata = { title: "Forgot your password" };

export default async function ForgotPassword({ searchParams }: PageProps<"/forgot-password">) {
  return (
    <Page title="Forgot your password?" width="max-w-md">
      <ActionForm action={forgotPassword} submitLabel="Send me a code">
        {(await searchParams).next === "checkout" && <input type="hidden" name="next" value="checkout" />}
        <Field name="username" label="Mobile number or email" autoComplete="username" autoCapitalize="none" required />
      </ActionForm>
    </Page>
  );
}
