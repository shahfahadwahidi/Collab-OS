import { completeOnboardingFormAction } from "@/app/auth/actions";
import { AuthShell } from "@/components/auth-shell";
import { AuthSubmit } from "@/components/auth-form";
import { Input } from "@/components/ui/input";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthShell
      eyebrow="First, tell us about you"
      title="Set up your workspace"
      description="Start with the minimum context CollabOS needs to route you to the right experience. You can complete your profile later."
    >
      {params?.error && (
        <p
          role="alert"
          className="mb-5 rounded-md border border-danger/20 bg-danger-soft p-3 text-sm text-danger"
        >
          {params.error}
        </p>
      )}
      <form action={completeOnboardingFormAction} className="space-y-5">
        <label className="block text-sm font-medium">
          Display name
          <Input
            className="mt-2"
            name="displayName"
            autoComplete="name"
            placeholder="Alex Morgan"
            required
          />
        </label>
        <fieldset>
          <legend className="text-sm font-medium">Account type</legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <label className="rounded-md border p-4 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-violet">
              <input
                type="radio"
                name="accountType"
                value="brand"
                defaultChecked
                className="mr-2"
              />
              Brand or agency
            </label>
            <label className="rounded-md border p-4 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-violet">
              <input type="radio" name="accountType" value="creator" className="mr-2" />
              Creator
            </label>
          </div>
        </fieldset>
        <label className="block text-sm font-medium">
          Company name <span className="font-normal text-muted">(for brands)</span>
          <Input className="mt-2" name="companyName" placeholder="Aster & Co." />
        </label>
        <label className="block text-sm font-medium">
          Primary niche <span className="font-normal text-muted">(for creators)</span>
          <Input className="mt-2" name="niche" placeholder="Beauty and skincare" />
        </label>
        <AuthSubmit pendingLabel="Saving workspace…">Continue to workspace</AuthSubmit>
      </form>
    </AuthShell>
  );
}
