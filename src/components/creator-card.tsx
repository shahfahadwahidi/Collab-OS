import { ArrowUpRight, MapPin } from "lucide-react";
import Link from "next/link";

export type DiscoverableCreator = {
  id: string;
  name: string;
  niche: string;
  location: string | null;
  followerCount: number | null;
  engagementRate: number | null;
  platforms: string[];
};
type LegacyCreator = {
  id: string;
  name: string;
  category: string;
  location: string;
  followers: string;
  engagement: string;
};

export function CreatorCard({ creator }: { creator: DiscoverableCreator | LegacyCreator }) {
  const normalized: DiscoverableCreator =
    "niche" in creator
      ? creator
      : {
          id: creator.id,
          name: creator.name,
          niche: creator.category,
          location: creator.location,
          followerCount: Number.parseInt(creator.followers.replace(/[^0-9]/g, ""), 10) || null,
          engagementRate: Number.parseFloat(creator.engagement.replace("%", "")) || null,
          platforms: [],
        };
  const initials = normalized.name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <article className="rounded-xl border border-line bg-white p-5 shadow-panel transition hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <div className="grid size-12 place-items-center rounded-xl bg-violet-soft text-sm font-semibold text-violet-deep">
          {initials || "CR"}
        </div>
        <span className="rounded-full bg-canvas px-2.5 py-1 text-xs font-medium text-muted">
          Available
        </span>
      </div>
      <h3 className="mt-4 font-semibold">{normalized.name}</h3>
      <p className="mt-1 text-sm text-muted">{normalized.niche}</p>
      <p className="mt-4 flex items-center gap-1.5 text-xs text-muted">
        <MapPin className="size-3.5" />
        {normalized.location || "Location not provided"}
      </p>
      <div className="mt-5 grid grid-cols-2 gap-2 border-t border-line pt-4">
        <div>
          <p className="text-xs text-muted">Audience</p>
          <p className="mt-1 text-sm font-medium">
            {normalized.followerCount == null
              ? "Not supplied"
              : normalized.followerCount.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted">Engagement</p>
          <p className="mt-1 text-sm font-medium">
            {normalized.engagementRate == null ? "Not supplied" : `${normalized.engagementRate}%`}
          </p>
        </div>
      </div>
      <p className="mt-4 text-xs text-muted">
        {normalized.platforms.length ? normalized.platforms.join(" · ") : "No platforms connected"}
      </p>
      <Link
        href={`/brand/creators/${normalized.id}`}
        className="mt-5 flex items-center justify-center gap-2 rounded-md border border-line py-2.5 text-sm font-medium transition-colors hover:bg-canvas"
      >
        View profile <ArrowUpRight className="size-4" />
      </Link>
    </article>
  );
}
