import { Link } from "@tanstack/react-router";
import { HandHeart, Phone, UserPlus } from "lucide-react";

import { titleCase } from "@/lib/format";

/**
 * Volunteers who registered themselves as able to help in this district.
 */
export function SocialWorkersList({ workers = [], compact = false }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center gap-2">
        <HandHeart className="h-4 w-4 text-primary" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-card-foreground">Social workers nearby</h2>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Residents who volunteered to help with local issues.
      </p>

      <ul className="mt-4 space-y-3">
        {workers.length === 0 && (
          <li className="rounded-md border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
            No social workers registered here yet.
          </li>
        )}
        {workers.map((worker) => (
          <li
            key={String(worker.id ?? worker.phone)}
            className="rounded-md border border-border bg-background p-3"
          >
            <p className="text-sm font-medium text-foreground">{worker.name}</p>
            {worker.organisation && (
              <p className="text-xs text-muted-foreground">{worker.organisation}</p>
            )}
            {!compact && worker.about && (
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{worker.about}</p>
            )}
            {!compact && worker.pastExperience && (
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                <span className="font-medium text-foreground">Past work: </span>
                {worker.pastExperience}
              </p>
            )}
            {(worker.fields ?? []).length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {worker.fields.map((field) => (
                  <span
                    key={field}
                    className="rounded-full bg-accent px-2 py-0.5 text-[0.65rem] text-accent-foreground"
                  >
                    {titleCase(field)}
                  </span>
                ))}
              </div>
            )}
            {worker.phone && (
              <a
                href={`tel:${worker.phone}`}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
              >
                <Phone className="h-3 w-3" aria-hidden="true" />
                {worker.phone}
              </a>
            )}
          </li>
        ))}
      </ul>

      <Link
        to="/social-workers/register"
        className="mt-4 inline-flex h-9 w-full items-center justify-center gap-2 rounded-md border border-border text-xs font-medium text-foreground transition-colors hover:bg-accent"
      >
        <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
        Register as a social worker
      </Link>
    </div>
  );
}
