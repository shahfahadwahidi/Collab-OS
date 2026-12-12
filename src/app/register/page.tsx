import { signUpFormAction } from "@/app/auth/actions";
import { AuthLink, AuthShell } from "@/components/auth-shell";
import { AuthSubmit } from "@/components/auth-form";
import { Input } from "@/components/ui/input";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthShell
      eyebrow="Create your workspace"
      title="Start with the right side of the table"
      description="Choose the workspace that matches your role. You can add the details that matter after your email is confirmed."
      footer={
        <>
          Already have an account? <AuthLink href="/login">Sign in</AuthLink>
        </>
      }
    >
      {params?.error && (
        <p
          role="alert"
          className="mb-5 rounded-md border border-danger/20 bg-danger-soft p-3 text-sm text-danger"
        >
          {params.error}
        </p>
      )}
      <form action={signUpFormAction} className="space-y-5">
        <fieldset>
          <legend className="text-sm font-medium">I am joining as</legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <label className="cursor-pointer rounded-md border border-violet bg-violet-soft p-4 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-violet">
              <input
                type="radio"
                name="accountType"
                value="brand"
                defaultChecked
                className="sr-only"
              />
              <span className="font-medium">Brand or agency</span>
              <span className="mt-1 block text-xs text-muted">Build and manage campaigns</span>
            </label>
            <label className="cursor-pointer rounded-md border p-4 text-sm hover:bg-canvas has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-violet">
              <input type="radio" name="accountType" value="creator" className="sr-only" />
              <span className="font-medium">Creator</span>
              <span className="mt-1 block text-xs text-muted">Find partnerships that fit</span>
            </label>
          </div>
        </fieldset>
        <label className="block text-sm font-medium">
          Work email
          <Input
            className="mt-2"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            required
          />
        </label>
        <label className="block text-sm font-medium">
          Your name
          <Input
            className="mt-2"
            name="displayName"
            autoComplete="name"
            placeholder="Alex Morgan"
            required
          />
        </label>
        <label className="block text-sm font-medium">
          Password
          <Input
            className="mt-2"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            minLength={8}
            required
          />
        </label>
        <AuthSubmit pendingLabel="Creating account…">Create account</AuthSubmit>
        <p className="text-center text-xs leading-5 text-muted">
          You’ll need to confirm your email before signing in.
        </p>
      </form>
    </AuthShell>
  );
}
