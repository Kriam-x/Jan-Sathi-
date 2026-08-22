import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { ErrorBanner } from "@/components/common/ErrorBanner";
import { GrievanceButton } from "@/components/common/GrievanceButton";
import { Loader } from "@/components/common/Loader";
import { RepresentativesList } from "@/components/district/RepresentativesList";
import { EntryList } from "@/components/entries/EntryList";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDistrict, useRepresentatives } from "@/hooks/useDistricts";
import { useEntries } from "@/hooks/useEntries";
import { titleCase } from "@/lib/format";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "deadline", label: "Deadline soonest" },
];

export const Route = createFileRoute("/district/$slug")({
  head: ({ params }) => {
    const name = titleCase(params.slug);
    return {
      meta: [
        { title: `${name} district feed — Civic Tracker` },
        {
          name: "description",
          content: `Public commitments recorded in ${name}, with the community verdict on each one.`,
        },
        { property: "og:title", content: `${name} district feed — Civic Tracker` },
        {
          property: "og:description",
          content: `Public commitments recorded in ${name} and how neighbours voted.`,
        },
      ],
    };
  },
  component: DistrictFeed,
});

function DistrictFeed() {
  const { slug } = Route.useParams();
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("newest");
  const district = useDistrict(slug);
  const representatives = useRepresentatives(slug);
  const entries = useEntries({ district: slug, category, sort });

  const categories = useMemo(() => {
    const set = new Set((entries.data ?? []).map((e) => e.category).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [entries.data]);

  const entryCount = district.data?.entryCount ?? (entries.data ?? []).length;
  const votesCast = district.data?.votesCast;

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <Link to="/map" className="text-sm text-muted-foreground hover:text-foreground">
        ← Back to map
      </Link>

      <h1 className="mt-4 font-display text-3xl tracking-tight text-foreground">
        {district.data?.name ?? titleCase(slug)}
      </h1>
      {district.data?.description && (
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{district.data.description}</p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Entries</p>
          <p className="mt-1 text-lg font-semibold text-card-foreground">{entryCount}</p>
        </div>
        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Votes cast</p>
          <p className="mt-1 text-lg font-semibold text-card-foreground">
            {votesCast === undefined ? "—" : votesCast.toLocaleString()}
          </p>
        </div>
        <GrievanceButton url={district.data?.grievanceUrl} />
      </div>

      <section className="mt-10">
        <h2 className="font-display text-xl tracking-tight text-foreground">Representatives</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Who is accountable for commitments in this district.
        </p>
        <div className="mt-4">
          {representatives.error ? (
            <ErrorBanner error={representatives.error} title="Representatives unavailable" />
          ) : representatives.isPending ? (
            <Loader label="Loading representatives…" />
          ) : (
            <RepresentativesList representatives={representatives.data ?? []} />
          )}
        </div>
      </section>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={
                category === cat
                  ? "rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
                  : "rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              }
            >
              {cat === "all" ? "All categories" : titleCase(cat)}
            </button>
          ))}
        </div>

        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="h-9 w-[11rem] text-xs" aria-label="Sort entries">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORTS.map((option) => (
              <SelectItem key={option.value} value={option.value} className="text-xs">
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-6">
        {entries.error ? (
          <ErrorBanner error={entries.error} title="Entries could not be loaded" />
        ) : entries.isPending ? (
          <Loader label="Loading entries…" />
        ) : (
          <EntryList entries={entries.data ?? []} />
        )}
      </div>
    </div>
  );
}
