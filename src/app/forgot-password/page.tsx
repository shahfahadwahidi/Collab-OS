import { requestPasswordReset } from "@/app/auth/actions";
import { AuthLink, AuthShell } from "@/components/auth-shell";
import { AuthSubmit } from "@/components/auth-form";
import { Input } from "@/components/ui/input";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Reset your password"
      description="We’ll send a recovery link if an account exists for that email."
      footer={<AuthLink href="/login">Back to sign in</AuthLink>}
    >
      {params?.error && (
        <p
          role="alert"
          className="mb-5 rounded-md border border-danger/20 bg-danger-soft p-3 text-sm text-danger"
        >
          {params.error}
        </p>
      )}
      <form action={requestPasswordReset} className="space-y-5">
        <label className="block text-sm font-medium">
          Email address
          <Input className="mt-2" name="email" type="email" autoComplete="email" required />
        </label>
        <AuthSubmit pendingLabel="Sending link…">Send recovery link</AuthSubmit>
      </form>
    </AuthShell>
  );
}
