import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";

import { ErrorBanner } from "@/components/common/ErrorBanner";
import { Loader } from "@/components/common/Loader";
import { SocialWorkersList } from "@/components/district/SocialWorkersList";
import { VoteWidget } from "@/components/entries/VoteWidget";
import { useDistrict } from "@/hooks/useDistricts";
import { useEntry } from "@/hooks/useEntries";
import { useSocialWorkers } from "@/hooks/useSocialWorkers";
import { formatCurrency, formatDate, titleCase } from "@/lib/format";


export const Route = createFileRoute("/entries/$id")({
  head: () => ({
    meta: [
      { title: "Entry detail — Civic Tracker" },
      {
        name: "description",
        content:
          "Full details of a recorded public commitment, its source, and the community verdict on whether it was fulfilled.",
      },
      { property: "og:title", content: "Entry detail — Civic Tracker" },
      {
        property: "og:description",
        content: "Source, details, and community verdict for a recorded public commitment.",
      },
    ],
  }),
  component: EntryDetail,
});

function EntryDetail() {
  const { id } = Route.useParams();
  const { data: rawEntry, isPending, error } = useEntry(id);
  const entry = rawEntry?.entry ?? rawEntry;
  const slugForGrievance = entry?.districtSlug ?? entry?.district?.slug ?? entry?.district;
  const district = useDistrict(slugForGrievance ? String(slugForGrievance) : undefined);
  const socialWorkers = useSocialWorkers({
    district: slugForGrievance ? String(slugForGrievance) : undefined,
    field: entry?.category,
  });

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <ErrorBanner error={error} title="Entry could not be loaded" />
      </div>
    );
  }
  if (isPending || !entry) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <Loader label="Loading entry…" />
      </div>
    );
  }

  const districtSlug = entry.districtSlug ?? entry.district?.slug ?? (typeof entry.district === "string" ? entry.district.toLowerCase() : "dl-new-delhi");
  const deadline = entry.dueAt ?? entry.deadline;
  const summary = entry.summary ?? entry.description;
  const detail = entry.detail ?? entry.details ?? (summary !== entry.description ? entry.description : null);

  const facts = [
    ["Category", entry.category ? titleCase(entry.category) : null],
    ["Promised on", (entry.promisedAt || entry.datePublished || entry.createdAt) ? formatDate(entry.promisedAt || entry.datePublished || entry.createdAt) : null],
    ["Deadline", deadline ? formatDate(deadline) : null],
    ["Budget", entry.budget !== undefined && entry.budget !== null ? formatCurrency(entry.budget, entry.currency) : null],
    ["Responsible", entry.responsible ?? entry.actor ?? entry.department ?? null],
    ["Status", entry.status ? titleCase(entry.status) : null],
  ].filter(([, value]) => value);

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      {districtSlug && (
        <Link
          to="/district/$slug"
          params={{ slug: String(districtSlug) }}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← {titleCase(String(districtSlug))} feed
        </Link>
      )}

      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <article>
          <h1 className="font-display text-3xl leading-tight tracking-tight text-foreground">
            {entry.title ?? "Civic Public Commitment"}
          </h1>
          {summary && (
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">{summary}</p>
          )}
          {detail && detail !== summary && (
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {detail}
            </p>
          )}


          {facts.length > 0 && (
            <dl className="mt-8 grid gap-4 rounded-lg border border-border bg-card p-5 sm:grid-cols-2">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
                  <dd className="mt-1 text-sm text-card-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          )}

          {(entry.sourceUrl || entry.source?.url) && (
            <a
              href={entry.sourceUrl ?? entry.source.url}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              View original source
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}

          <p className="mt-8 rounded-md border border-border bg-surface px-4 py-3 text-xs text-muted-foreground">
            Votes on this page reflect crowd sentiment from verified residents. They are not a legal
            or official determination.
          </p>
        </article>

        <aside className="space-y-6">
          <VoteWidget entry={entry} grievanceUrl={district.data?.grievanceUrl} />
          <SocialWorkersList workers={socialWorkers.data ?? []} />
        </aside>
      </div>
    </div>
  );
}
