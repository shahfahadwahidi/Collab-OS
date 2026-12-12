import Link from "next/link";
import {
  Bell,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  LayoutDashboard,
  Search,
  Settings,
  UsersRound,
} from "lucide-react";

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Campaigns", icon: BriefcaseBusiness },
  { label: "Discover creators", icon: Search },
  { label: "Partnerships", icon: UsersRound },
  { label: "Analytics", icon: ChartNoAxesCombined },
];

export default function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen bg-canvas">
      <aside className="hidden w-64 shrink-0 border-r bg-[#FBFBFD] px-5 py-6 lg:flex lg:flex-col">
        <Link href="/" className="flex items-center gap-2.5 px-2 font-semibold tracking-tight">
          <span className="grid size-8 place-items-center rounded-[10px] bg-ink text-white">
            <BriefcaseBusiness className="size-4" />
          </span>
          CollabOS
        </Link>
        <div className="mt-12 flex items-center gap-3 rounded-2xl border bg-white p-3">
          <div className="grid size-9 place-items-center rounded-xl bg-violet-soft text-sm font-semibold text-violet-deep">
            AC
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">Aster & Co.</p>
            <p className="text-xs text-muted">Brand workspace</p>
          </div>
        </div>
        <nav className="mt-8 space-y-1">
          {navigation.map(({ label, icon: Icon }, index) => (
            <Link
              href={index === 0 ? "/dashboard" : "/brand"}
              key={label}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${index === 0 ? "bg-violet-soft font-medium text-violet-deep" : "text-muted hover:bg-white hover:text-ink"}`}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-1">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted hover:bg-white hover:text-ink"
          >
            <Settings className="size-4" />
            Settings
          </Link>
          <div className="mt-5 rounded-2xl bg-ink p-4 text-white">
            <p className="text-sm font-medium">Your workspace is ready</p>
            <p className="mt-1 text-xs leading-5 text-white/60">
              Connect your team and start your first campaign.
            </p>
            <Link
              href="/register"
              className="mt-3 inline-block text-xs font-semibold text-violet-300"
            >
              Invite teammates →
            </Link>
          </div>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex h-[72px] items-center justify-between border-b bg-white/80 px-6 lg:px-10">
          <div className="lg:hidden">
            <Link href="/" className="font-semibold">
              CollabOS
            </Link>
          </div>
          <div className="ml-auto flex items-center gap-4">
            <Link
              href="/brand"
              aria-label="Notifications"
              className="relative rounded-full p-2 text-muted hover:bg-canvas hover:text-ink"
            >
              <Bell className="size-5" />
              <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-violet" />
            </Link>
            <div className="size-8 rounded-full bg-[#E5E0FF] text-center text-xs font-semibold leading-8 text-violet-deep">
              AC
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1440px] px-6 py-8 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
