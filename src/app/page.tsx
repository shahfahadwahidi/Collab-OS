import Link from "next/link";
import { ArrowRight, Check, Layers3, Sparkles } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-canvas">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="grid size-8 place-items-center rounded-[10px] bg-ink text-white">
            <Layers3 className="size-4" />
          </span>
          CollabOS
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <Link href="/dashboard" className="hidden text-muted transition-colors hover:text-ink sm:block">
            View workspace
          </Link>
          <button className="rounded-full bg-ink px-4 py-2.5 font-medium text-white transition-colors hover:bg-violet-deep">
            Request access
          </button>
        </div>
      </nav>

      <section className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 pb-20 pt-16 lg:grid-cols-[1.02fr_.98fr] lg:px-10 lg:pb-32 lg:pt-24">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border bg-white/75 px-3.5 py-2 text-xs font-medium text-violet-deep shadow-sm">
            <Sparkles className="size-3.5" />
            The collaboration operating system
          </div>
          <h1 className="text-balance text-5xl font-semibold leading-[1.02] tracking-[-0.055em] text-ink sm:text-6xl lg:text-[76px]">
            Partnerships that move at the speed of culture.
          </h1>
          <p className="mt-7 max-w-lg text-lg leading-8 text-muted">
            One calm workspace for finding the right creators, shaping the deal, and getting every
            deliverable over the line.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-full bg-violet px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet/20 transition hover:bg-violet-deep">
              Explore the workspace <ArrowRight className="size-4" />
            </Link>
            <span className="text-sm text-muted">Built for brands, agencies, and creators</span>
          </div>
          <div className="mt-12 flex flex-wrap gap-x-7 gap-y-3 text-sm text-muted">
            {["Clearer briefs", "Faster approvals", "One source of truth"].map((item) => (
              <span key={item} className="flex items-center gap-2"><Check className="size-4 text-violet" />{item}</span>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[560px] lg:mr-0">
          <div className="absolute -inset-8 rounded-[40px] bg-violet/10 blur-3xl" />
          <div className="relative rounded-[28px] border bg-white p-4 shadow-panel sm:p-5">
            <div className="flex items-center justify-between border-b pb-4">
              <div><p className="text-xs font-medium text-muted">Campaign pulse</p><p className="mt-1 text-lg font-semibold">Summer skin, made social</p></div>
              <span className="rounded-full bg-[#EAF8EF] px-2.5 py-1 text-xs font-medium text-[#328050]">On track</span>
            </div>
            <div className="grid grid-cols-3 gap-3 py-5">
              {[['24', 'Creators'], ['18', 'Deliverables'], ['92%', 'On time']].map(([value, label]) => (
                <div key={label} className="rounded-2xl bg-canvas p-3.5"><p className="text-2xl font-semibold tracking-tight">{value}</p><p className="mt-1 text-xs text-muted">{label}</p></div>
              ))}
            </div>
            <div className="rounded-2xl border bg-[#FCFCFE] p-4">
              <div className="mb-4 flex items-center justify-between"><p className="text-sm font-semibold">Creator shortlist</p><span className="text-xs text-muted">Updated just now</span></div>
              {['Maya Chen', 'Noah Williams', 'Aisha Rahman'].map((name, index) => (
                <div key={name} className="flex items-center gap-3 border-t py-3 first:border-0 first:pt-0 last:pb-0">
                  <div className={`grid size-9 place-items-center rounded-full text-xs font-semibold ${index === 0 ? 'bg-[#E5E0FF] text-violet-deep' : index === 1 ? 'bg-[#DDEDF1] text-[#2C6673]' : 'bg-[#F2E4D7] text-[#95603E]'}`}>{name.split(' ').map((part) => part[0]).join('')}</div>
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{name}</p><p className="text-xs text-muted">Lifestyle · 4.8% engagement</p></div>
                  <span className="text-xs font-semibold text-violet-deep">{98 - index * 4}% match</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
