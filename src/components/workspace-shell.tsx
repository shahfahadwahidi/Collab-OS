import Link from "next/link";
import {
  Bell,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  FileText,
  ImagePlus,
  LayoutDashboard,
  Search,
  Settings,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { signOut } from "@/app/auth/actions";
import { createClient } from "@/lib/supabase/server";
import { WorkspaceNav } from "@/components/workspace-nav";

export const roleNav = {
  brand: [
    { label: "Overview", href: "/brand", icon: LayoutDashboard },
    { label: "Campaigns", href: "/brand/campaigns", icon: BriefcaseBusiness },
    { label: "Discover creators", href: "/brand/creators", icon: Search },
    { label: "Applications", href: "/brand/applications", icon: FileText },
    { label: "Partnerships", href: "/brand/collaborations", icon: UsersRound },
    { label: "Analytics", href: "/brand/analytics", icon: ChartNoAxesCombined },
    { label: "Trust profile", href: "/brand/trust", icon: ShieldCheck },
  ],
  creator: [
    { label: "Overview", href: "/creator", icon: LayoutDashboard },
    { label: "Discover campaigns", href: "/creator/discover", icon: Search },
    { label: "My applications", href: "/creator/applications", icon: BriefcaseBusiness },
    { label: "Invitations", href: "/creator/invitations", icon: FileText },
    { label: "Portfolio", href: "/creator/portfolio", icon: ImagePlus },
    { label: "Collaborations", href: "/creator/collaborations", icon: UsersRound },
    { label: "Earnings", href: "/creator/earnings", icon: ChartNoAxesCombined },
    { label: "Trust profile", href: "/creator/trust", icon: ShieldCheck },
  ],
  admin: [
    { label: "Overview", href: "/admin", icon: LayoutDashboard },
    { label: "Users", href: "/admin/users", icon: UsersRound },
    { label: "Campaign moderation", href: "/admin/campaigns", icon: BriefcaseBusiness },
    { label: "Reports & disputes", href: "/admin/reports", icon: ShieldCheck },
    { label: "Audit log", href: "/admin/audit", icon: FileText },
  ],
} as const;

type WorkspaceRole = keyof typeof roleNav;

export async function WorkspaceShell({
  role,
  children,
}: {
  role: WorkspaceRole;
  children: ReactNode;
}) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");
  const isAdmin = data.user.app_metadata?.role === "admin";
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name,account_type")
    .eq("id", data.user.id)
    .maybeSingle();
  const actualRole: WorkspaceRole = isAdmin
    ? "admin"
    : profile?.account_type === "creator"
      ? "creator"
      : "brand";
  if (actualRole !== role) redirect(`/${actualRole}`);
  const displayName = profile?.display_name || data.user.email?.split("@")[0] || "Workspace";
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const items = roleNav[role];
  const home = items[0].href;
  return (
    <div className="flex min-h-screen bg-canvas">
      <a
        href="#workspace-main"
        className="sr-only z-50 rounded-md bg-white px-3 py-2 text-sm font-medium text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>
      <aside className="hidden w-64 shrink-0 border-r border-line bg-white px-5 py-6 lg:flex lg:flex-col">
        <Link href={home} className="flex items-center gap-2.5 px-2 font-semibold tracking-tight">
          <span className="grid size-8 place-items-center rounded-[10px] bg-ink text-white">
            <BriefcaseBusiness aria-hidden="true" className="size-4" />
          </span>
          CollabOS
        </Link>
        <div className="mt-10 flex items-center gap-3 rounded-xl border border-line bg-canvas p-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-violet-soft text-sm font-semibold text-violet-deep">
            {initials || "CO"}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{displayName}</p>
            <p className="text-xs capitalize text-muted">{role} workspace</p>
          </div>
        </div>
        <WorkspaceNav items={items} />
        <div className="mt-auto space-y-1">
          <Link
            href={
              role === "brand"
                ? "/brand/profile"
                : role === "creator"
                  ? "/creator/profile"
                  : "/admin/users"
            }
            className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted hover:bg-canvas hover:text-ink"
          >
            <Settings aria-hidden="true" className="size-4" />
            Settings
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-muted hover:bg-canvas hover:text-ink"
            >
              Sign out
            </button>
          </form>
          <div className="mt-5 rounded-lg bg-ink p-4 text-white">
            <p className="text-sm font-medium">Your workspace</p>
            <p className="mt-1 text-xs leading-5 text-white/60">
              Use the navigation to keep work moving and records easy to review.
            </p>
          </div>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex min-h-[72px] items-center justify-between border-b border-line bg-white/90 px-5 py-3 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3 lg:hidden">
            <Link href={home} className="font-semibold tracking-tight">
              CollabOS
            </Link>
            <span className="rounded-full bg-violet-soft px-2.5 py-1 text-xs font-medium capitalize text-violet-deep">
              {role}
            </span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Link
              href={home}
              aria-label="Notifications"
              className="relative rounded-md p-2 text-muted hover:bg-canvas hover:text-ink"
            >
              <Bell aria-hidden="true" className="size-5" />
            </Link>
            <div className="grid size-8 place-items-center rounded-full bg-violet-soft text-xs font-semibold text-violet-deep">
              {initials || "CO"}
            </div>
          </div>
        </header>
        <div className="border-b border-line bg-white px-5 py-2 lg:hidden">
          <WorkspaceNav items={items} mobile />
        </div>
        <main
          id="workspace-main"
          className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
