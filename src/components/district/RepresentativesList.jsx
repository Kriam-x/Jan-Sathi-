import { Mail, Phone } from "lucide-react";

/**
 * Elected / appointed representatives for a district.
 * Data comes from GET /districts/:slug/representatives.
 */
export function RepresentativesList({ representatives = [] }) {
  if (representatives.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No representatives recorded for this district yet.
      </p>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {representatives.map((rep) => (
        <article
          key={String(rep.id ?? `${rep.name}-${rep.designation}`)}
          className="rounded-lg border border-border bg-card p-3"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-card-foreground">{rep.name}</h3>
            {rep.party && (
              <span className="shrink-0 rounded-full border border-border px-1.5 py-0.5 text-[0.6rem] text-muted-foreground">
                {rep.party}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{rep.designation}</p>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {rep.phone && (
              <a href={`tel:${rep.phone}`} className="inline-flex items-center gap-1 hover:text-foreground">
                <Phone className="h-3 w-3" aria-hidden="true" />
                {rep.phone}
              </a>
            )}
            {rep.email && (
              <a
                href={`mailto:${rep.email}`}
                className="inline-flex items-center gap-1 truncate hover:text-foreground"
              >
                <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{rep.email}</span>
              </a>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
