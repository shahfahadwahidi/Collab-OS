import { signInFormAction } from "@/app/auth/actions";
import { AuthLink, AuthShell } from "@/components/auth-shell";
import { AuthSubmit } from "@/components/auth-form";
import { Input } from "@/components/ui/input";
import type { ReactNode } from "react";

export default async function LoginPage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string; registered?: string; reset?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to your workspace"
      description="Continue the work that matters, with every decision in its place."
      footer={
        <>
          New to CollabOS? <AuthLink href="/register">Create an account</AuthLink>
        </>
      }
    >
      {params?.error && <Notice tone="error">{params.error}</Notice>}
      {params?.registered === "1" && (
        <Notice tone="success">
          Account created. Check your email to confirm your address before signing in.
        </Notice>
      )}
      {params?.reset === "sent" && (
        <Notice tone="success">
          If an account exists for that email, a recovery link has been sent.
        </Notice>
      )}
      {params?.reset === "complete" && (
        <Notice tone="success">Your password was updated. You can sign in now.</Notice>
      )}
      <form action={signInFormAction} className="space-y-5">
        <label className="block text-sm font-medium">
          Email address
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
          Password
          <Input
            className="mt-2"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="At least 8 characters"
            minLength={8}
            required
          />
        </label>
        <div className="flex justify-end">
          <AuthLink href="/forgot-password">Forgot password?</AuthLink>
        </div>
        <AuthSubmit pendingLabel="Signing in…">Sign in</AuthSubmit>
      </form>
    </AuthShell>
  );
}

function Notice({ children, tone }: { children: ReactNode; tone: "error" | "success" }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={
        tone === "error"
          ? "mb-5 rounded-md border border-danger/20 bg-danger-soft p-3 text-sm text-danger"
          : "mb-5 rounded-md border border-success/20 bg-success-soft p-3 text-sm text-success"
      }
    >
      {children}
    </p>
  );
}
