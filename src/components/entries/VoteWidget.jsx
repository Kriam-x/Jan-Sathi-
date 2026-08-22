import { Link } from "@tanstack/react-router";
import { toast } from "sonner";

import { useAuth } from "@/hooks/useAuth";
import { useVote } from "@/hooks/useVote";
import { VOTE_LABELS } from "@/lib/format";

const CHOICES = ["fulfilled", "not_fulfilled", "unsure"];

export function VoteWidget({ entry }) {
  const entryId = String(entry.id ?? entry._id);
  const { isAuthenticated, district } = useAuth();
  const vote = useVote(entryId);

  const entryDistrict = entry.district?.slug ?? entry.district ?? entry.districtSlug ?? null;
  const sameDistrict = Boolean(district && entryDistrict && district === entryDistrict);
  const tally = { fulfilled: 0, not_fulfilled: 0, unsure: 0, ...(entry.tally ?? {}) };
  const total = CHOICES.reduce((sum, c) => sum + (tally[c] ?? 0), 0);

  const submit = (choice) => {
    vote.mutate(choice, {
      onError: (error) => toast.error(error?.message ?? "Your vote could not be recorded."),
      onSuccess: () => toast.success("Vote recorded."),
    });
  };

  return (
    <section className="rounded-lg border border-border bg-card p-5">
      <h2 className="text-sm font-semibold text-card-foreground">Community verdict</h2>

      <div className="mt-4 space-y-3">
        {CHOICES.map((choice) => {
          const count = tally[choice] ?? 0;
          const pct = total ? Math.round((count / total) * 100) : 0;
          return (
            <div key={choice}>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{VOTE_LABELS[choice]}</span>
                <span>
                  {count} · {pct}%
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 border-t border-border pt-5">
        {!isAuthenticated ? (
          <div className="text-sm text-muted-foreground">
            <p>Verify your phone number to add your voice to this entry.</p>
            <Link
              to="/auth/phone"
              search={{ redirect: `/entries/${entryId}` }}
              className="mt-3 inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Verify phone
            </Link>
          </div>
        ) : !sameDistrict ? (
          <p className="text-sm text-muted-foreground">
            You can only vote on entries in your own district
            {district ? ` (${district})` : ""}. This entry belongs to {entryDistrict ?? "another district"}.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {CHOICES.map((choice) => {
              const active = entry.myVote === choice;
              return (
                <button
                  key={choice}
                  type="button"
                  disabled={vote.isPending}
                  onClick={() => submit(choice)}
                  className={
                    active
                      ? "inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
                      : "inline-flex h-9 items-center rounded-md border border-border px-4 text-sm text-foreground transition-colors hover:bg-accent disabled:opacity-50"
                  }
                >
                  {VOTE_LABELS[choice]}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
