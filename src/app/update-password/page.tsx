import { updatePassword } from "@/app/auth/actions";
import { AuthLink, AuthShell } from "@/components/auth-shell";
import { AuthSubmit } from "@/components/auth-form";
import { Input } from "@/components/ui/input";

export default async function UpdatePasswordPage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Choose a new password"
      description="Use at least 8 characters. Your recovery session is required to complete this step."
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
      <form action={updatePassword} className="space-y-5">
        <label className="block text-sm font-medium">
          New password
          <Input
            className="mt-2"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
        </label>
        <AuthSubmit pendingLabel="Updating password…">Update password</AuthSubmit>
      </form>
    </AuthShell>
  );
}
