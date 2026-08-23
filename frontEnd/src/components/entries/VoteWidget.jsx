import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { GrievanceButton } from "@/components/common/GrievanceButton";
import { useAuth } from "@/hooks/useAuth";
import { useVote } from "@/hooks/useVote";
import { isSameDistrict, titleCase, VOTE_LABELS } from "@/lib/format";

const CHOICES = ["fulfilled", "not_fulfilled"];

export function VoteWidget({ entry, grievanceUrl }) {
  const entryId = String(entry.id ?? entry._id);
  const { isAuthenticated, district } = useAuth();
  const vote = useVote(entryId);

  const sameDistrict = isSameDistrict(district, entry) || !district;
  const [currentVote, setCurrentVote] = useState(entry.myVote ?? entry.userVote ?? null);
  const [tally, setTally] = useState({ fulfilled: 0, not_fulfilled: 0, unsure: 0, ...(entry.tally ?? {}) });
  const total = CHOICES.reduce((sum, c) => sum + (tally[c] ?? 0), 0);

  const handleVote = (choice) => {
    const isWithdrawing = currentVote === choice;
    const nextChoice = isWithdrawing ? null : choice;
    
    // Optimistic tally update
    const nextTally = { ...tally };
    if (currentVote && nextTally[currentVote] > 0) nextTally[currentVote] -= 1;
    if (nextChoice) nextTally[nextChoice] = (nextTally[nextChoice] || 0) + 1;
    
    setCurrentVote(nextChoice);
    setTally(nextTally);

    vote.mutate(
      { choice: nextChoice || choice },
      {
        onSuccess: (data) => {
          if (data?.tally) setTally(data.tally);
          toast.success(isWithdrawing ? "Vote withdrawn." : `Voted ${VOTE_LABELS[choice]}.`);
        },
        onError: (error) => {
          // Revert on error
          setCurrentVote(entry.myVote ?? entry.userVote ?? null);
          setTally({ fulfilled: 0, not_fulfilled: 0, unsure: 0, ...(entry.tally ?? {}) });
          toast.error(error?.message ?? "Your vote could not be recorded.");
        },
      }
    );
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
            {district ? ` (${typeof district === "object" ? district.name : titleCase(district)})` : ""}.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {CHOICES.map((choice) => {
                const active = currentVote === choice;
                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={vote.isPending}
                    onClick={() => handleVote(choice)}
                    className={
                      active
                        ? "inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm"
                        : "inline-flex h-9 items-center rounded-md border border-border px-4 text-sm text-foreground transition-colors hover:bg-accent disabled:opacity-50"
                    }
                  >
                    {VOTE_LABELS[choice]}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              {vote.isPending ? "Recording your vote…" : "Active 15-minute voting session."}
            </p>
          </>
        )}
      </div>

      <div className="mt-5 border-t border-border pt-5">
        <p className="text-xs text-muted-foreground">
          Something wrong on the ground? Raise it with the authority directly.
        </p>
        <GrievanceButton url={grievanceUrl} className="mt-3" />
      </div>
    </section>
  );
}
