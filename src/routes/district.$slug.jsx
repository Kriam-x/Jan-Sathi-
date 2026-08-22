import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLink, FileWarning, ListChecks, Search, Vote } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import bannerImage from "@/assets/district-banner.jpg";
import { ErrorBanner } from "@/components/common/ErrorBanner";
import { Loader } from "@/components/common/Loader";
import { RepresentativesList } from "@/components/district/RepresentativesList";
import { SocialWorkersList } from "@/components/district/SocialWorkersList";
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
import { useSocialWorkers } from "@/hooks/useSocialWorkers";
import { titleCase } from "@/lib/format";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "deadline", label: "Deadline soonest" },
];

const PAGE_SIZE = 8;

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
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const district = useDistrict(slug);
  const representatives = useRepresentatives(slug);
  const entries = useEntries({ district: slug, category, sort });
  const socialWorkers = useSocialWorkers({ district: slug });

  const categories = useMemo(() => {
    const set = new Set((entries.data ?? []).map((e) => e.category).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [entries.data]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = entries.data ?? [];
    if (!term) return list;
    return list.filter((entry) =>
      [entry.title, entry.summary, entry.detail, entry.category]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(term)),
    );
  }, [entries.data, search]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [search, category, sort, slug]);

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  const pageEntries = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const entryCount = district.data?.entryCount ?? (entries.data ?? []).length;
  const votesCast = district.data?.votesCast;
  const districtName = district.data?.name ?? titleCase(slug);

  return (
    <div className="pb-16">
      {/* City banner behind the district name */}
      <div className="relative isolate overflow-hidden border-b border-border">
        <img
          src={bannerImage}
          alt=""
          width={1920}
          height={640}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-40 dark:opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/20" />
        <div className="relative mx-auto max-w-6xl px-6 pb-24 pt-14">
          <Link to="/map" className="text-sm text-muted-foreground hover:text-foreground">
            ← Back to map
          </Link>
          <h1 className="mt-4 font-display text-4xl tracking-tight text-foreground sm:text-5xl">
            {districtName}
          </h1>
          {district.data?.description && (
            <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
              {district.data.description}
            </p>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6">
        {/* Stats + grievance call to action */}
        <div className="relative z-10 -mt-12 grid gap-4 sm:grid-cols-3">

          <div className="rounded-xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex items-center gap-2 text-primary">
              <ListChecks className="h-4 w-4" aria-hidden="true" />
              <p className="text-xs font-medium uppercase tracking-wide">Entries tracked</p>
            </div>
            <p className="mt-2 font-display text-3xl text-card-foreground">{entryCount}</p>
            <p className="mt-1 text-xs text-muted-foreground">Promises recorded in this district</p>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex items-center gap-2 text-primary">
              <Vote className="h-4 w-4" aria-hidden="true" />
              <p className="text-xs font-medium uppercase tracking-wide">Votes cast</p>
            </div>
            <p className="mt-2 font-display text-3xl text-card-foreground">
              {votesCast === undefined ? "—" : votesCast.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Verdicts from verified residents</p>
          </div>

          <a
            href={district.data?.grievanceUrl || "https://pgportal.gov.in"}
            target="_blank"
            rel="noreferrer noopener"
            className="group rounded-xl border border-primary/40 bg-primary/10 p-5 shadow-sm transition-colors hover:bg-primary/15"
          >
            <div className="flex items-center gap-2 text-primary">
              <FileWarning className="h-4 w-4" aria-hidden="true" />
              <p className="text-xs font-medium uppercase tracking-wide">Take action</p>
            </div>
            <p className="mt-2 flex items-center gap-2 font-display text-2xl text-foreground">
              File a grievance
              <ExternalLink
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Raise it on the official portal for {districtName}
            </p>
          </a>
        </div>

        {/* Projects + social workers */}
        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_20rem]">
          <section>
            <h2 className="font-display text-xl tracking-tight text-foreground">
              Projects and promises
            </h2>

            <div className="mt-4 flex flex-col gap-3">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search projects in this district…"
                  aria-label="Search projects"
                  className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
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
            </div>

            <div className="mt-6">
              {entries.error ? (
                <ErrorBanner error={entries.error} title="Entries could not be loaded" />
              ) : entries.isPending ? (
                <Loader label="Loading entries…" />
              ) : (
                <>
                  <EntryList
                    entries={pageEntries}
                    emptyLabel={
                      search
                        ? `No projects match “${search}”.`
                        : "No entries yet for this filter."
                    }
                  />

                  {filtered.length > PAGE_SIZE && (
                    <nav
                      className="mt-6 flex items-center justify-between gap-3"
                      aria-label="Pagination"
                    >
                      <button
                        type="button"
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="h-9 rounded-md border border-border px-3 text-xs text-foreground transition-colors hover:bg-accent disabled:opacity-40"
                      >
                        Previous
                      </button>
                      <p className="text-xs text-muted-foreground">
                        Page {page} of {pageCount} · {filtered.length} projects
                      </p>
                      <button
                        type="button"
                        onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                        disabled={page === pageCount}
                        className="h-9 rounded-md border border-border px-3 text-xs text-foreground transition-colors hover:bg-accent disabled:opacity-40"
                      >
                        Next
                      </button>
                    </nav>
                  )}
                </>
              )}
            </div>
          </section>

          <aside>
            {socialWorkers.error ? (
              <ErrorBanner error={socialWorkers.error} title="Social workers unavailable" />
            ) : (
              <SocialWorkersList workers={socialWorkers.data ?? []} />
            )}
          </aside>
        </div>

        {/* Representatives moved to the bottom */}
        <section className="mt-14">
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
      </div>
    </div>
  );
}
