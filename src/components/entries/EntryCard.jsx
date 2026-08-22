import { Link } from "@tanstack/react-router";

import { formatDate, titleCase } from "@/lib/format";

export function EntryCard({ entry }) {
  const id = String(entry.id ?? entry._id);
  return (
    <Link
      to="/entries/$id"
      params={{ id }}
      className="block rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/60"
    >
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {entry.category && (
          <span className="rounded-full border border-border px-2 py-0.5">
            {titleCase(entry.category)}
          </span>
        )}
        {entry.status && (
          <span className="rounded-full border border-border px-2 py-0.5">
            {titleCase(entry.status)}
          </span>
        )}
        <span>{formatDate(entry.promisedAt ?? entry.createdAt ?? entry.date)}</span>
      </div>
      <h3 className="mt-3 text-base font-semibold leading-snug text-card-foreground">
        {entry.title ?? "Untitled entry"}
      </h3>
      {entry.summary && (
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {entry.summary}
        </p>
      )}
      {entry.tally && (
        <p className="mt-3 text-xs text-muted-foreground">
          {entry.tally.fulfilled ?? 0} fulfilled · {entry.tally.not_fulfilled ?? 0} not fulfilled ·{" "}
          {entry.tally.unsure ?? 0} unsure
        </p>
      )}
    </Link>
  );
}
