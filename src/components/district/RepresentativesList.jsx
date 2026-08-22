import { Building2, Mail, Phone } from "lucide-react";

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
    <div className="grid gap-4 sm:grid-cols-2">
      {representatives.map((rep) => (
        <article
          key={String(rep.id ?? `${rep.name}-${rep.designation}`)}
          className="rounded-lg border border-border bg-card p-5"
        >
          <h3 className="text-base font-semibold text-card-foreground">{rep.name}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{rep.designation}</p>
          {rep.party && (
            <span className="mt-3 inline-flex rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
              {rep.party}
            </span>
          )}

          <dl className="mt-4 space-y-2 text-xs text-muted-foreground">
            {rep.office && (
              <div className="flex items-start gap-2">
                <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <dd>{rep.office}</dd>
              </div>
            )}
            {rep.phone && (
              <div className="flex items-start gap-2">
                <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <dd>
                  <a href={`tel:${rep.phone}`} className="hover:text-foreground">
                    {rep.phone}
                  </a>
                </dd>
              </div>
            )}
            {rep.email && (
              <div className="flex items-start gap-2">
                <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <dd>
                  <a href={`mailto:${rep.email}`} className="break-all hover:text-foreground">
                    {rep.email}
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </article>
      ))}
    </div>
  );
}
