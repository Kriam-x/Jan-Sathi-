import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { useAuth } from "@/hooks/useAuth";
import { useVote } from "@/hooks/useVote";
import { formatDate, isSameDistrict, titleCase, VOTE_LABELS } from "@/lib/format";

const CHOICES = ["fulfilled", "not_fulfilled", "unsure"];

/**
 * Compact promise card with inline voting, used on the home page.
 * Keeps its own tally copy so a vote updates immediately in list context,
 * and enforces the same district lock as the entry detail widget.
 */
export function ProjectVoteCard({ entry }) {
  const entryId = String(entry.id ?? entry._id);
  const { isAuthenticated, district } = useAuth();
  const vote = useVote(entryId);

  const sameDistrict = isSameDistrict(district, entry) || !district;

  const [state, setState] = useState({
    tally: { fulfilled: 0, not_fulfilled: 0, unsure: 0, ...(entry.tally ?? {}) },
    myVote: entry.myVote ?? null,
  });

  const total = CHOICES.reduce((sum, choice) => sum + (state.tally[choice] ?? 0), 0);

  const handleVote = (choice) => {
    const previous = state;
    const isWithdrawing = state.myVote === choice;
    const next = isWithdrawing ? null : choice;
    const tally = { ...state.tally };

    if (state.myVote && tally[state.myVote] > 0) tally[state.myVote] -= 1;
    if (next) tally[next] = (tally[next] ?? 0) + 1;
    setState({ tally, myVote: next });

    vote.mutate(
      { choice: next || choice },
      {
        onSuccess: (data) => {
          if (data?.tally) setState({ tally: data.tally, myVote: data.myVote ?? null });
          toast.success(next ? `Voted ${VOTE_LABELS[choice]}.` : "Vote withdrawn.");
        },
        onError: (error) => {
          setState(previous);
          toast.error(error?.message ?? "Your vote could not be recorded.");
        },
      },
    );
  };

  return (
    <article className="flex flex-col rounded-lg border border-border bg-card p-5">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="rounded-full border border-border px-2 py-0.5">
          {titleCase(entry.category)}
        </span>
        <span>{entry.districtName ?? titleCase(entry.district)}</span>
      </div>

      <h3 className="mt-3 text-base font-semibold leading-snug text-card-foreground">
        <Link to="/entries/$id" params={{ id: entryId }} className="hover:underline">
          {entry.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
        {entry.summary}
      </p>
      <p className="mt-3 text-xs text-muted-foreground">
        Promised {formatDate(entry.promisedAt)} · {titleCase(entry.status)}
      </p>

      <div className="mt-4 space-y-2">
        {CHOICES.map((choice) => {
          const count = state.tally[choice] ?? 0;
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

      <div className="mt-auto pt-4">
        {!isAuthenticated ? (
          <Link
            to="/auth/phone"
            search={{ redirect: "/" }}
            className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-xs font-medium text-primary-foreground hover:bg-primary/90"
          >
            Verify phone to vote
          </Link>
        ) : !sameDistrict ? (
          <p className="text-xs text-muted-foreground">
            Voting is limited to your declared district
            {district ? ` (${typeof district === "object" ? district.name : titleCase(district)})` : ""}.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {CHOICES.map((choice) => {
              const active = state.myVote === choice;
              return (
                <button
                  key={choice}
                  type="button"
                  disabled={vote.isPending}
                  onClick={() => handleVote(choice)}
                  aria-pressed={active}
                  className={
                    active
                      ? "inline-flex h-9 items-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground shadow-sm"
                      : "inline-flex h-9 items-center rounded-md border border-border px-3 text-xs text-foreground transition-colors hover:bg-accent disabled:opacity-50"
                  }
                >
                  {VOTE_LABELS[choice]}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </article>
  );
}
