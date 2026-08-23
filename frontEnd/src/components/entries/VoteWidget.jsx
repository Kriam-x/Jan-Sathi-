import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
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
  const initialVote = entry.myVote ?? entry.userVote ?? (entry.hasVoted ? "fulfilled" : null);
  const initialTally = entry.tally ?? entry.voteSummary ?? { fulfilled: 0, not_fulfilled: 0 };

  const [selectedChoice, setSelectedChoice] = useState(initialVote || "fulfilled");
  const [confirmedVote, setConfirmedVote] = useState(initialVote);
  const [tally, setTally] = useState(initialTally);

  // Sync state whenever entry data loads, updates, or refreshes from API
  useEffect(() => {
    const existingVote = entry.myVote ?? entry.userVote ?? (entry.hasVoted ? "fulfilled" : null);
    if (existingVote) {
      setConfirmedVote(existingVote);
      setSelectedChoice(existingVote);
    } else if (entry.hasVoted === false) {
      setConfirmedVote(null);
    }
    const currentTally = entry.tally ?? entry.voteSummary;
    if (currentTally) {
      setTally({
        fulfilled: currentTally.fulfilled ?? 0,
        not_fulfilled: currentTally.not_fulfilled ?? 0,
      });
    }
  }, [entry.id, entry._id, entry.myVote, entry.userVote, entry.hasVoted, entry.tally, entry.voteSummary]);

  const total = (tally.fulfilled ?? 0) + (tally.not_fulfilled ?? 0);

  const submitVote = () => {
    if (!selectedChoice) return;

    vote.mutate(
      { choice: selectedChoice },
      {
        onSuccess: (data) => {
          if (data?.tally || data?.voteSummary) {
            setTally(data.tally ?? data.voteSummary);
          } else {
            const nextTally = { ...tally };
            if (confirmedVote && nextTally[confirmedVote] > 0) nextTally[confirmedVote] -= 1;
            nextTally[selectedChoice] = (nextTally[selectedChoice] || 0) + 1;
            setTally(nextTally);
          }
          setConfirmedVote(selectedChoice);
          toast.success(`Vote submitted: ${VOTE_LABELS[selectedChoice]}`);
        },
        onError: (error) => {
          toast.error(error?.message ?? "Could not save your vote to the database.");
        },
      }
    );
  };

  const withdrawVote = () => {
    vote.mutate(
      { choice: "withdraw" },
      {
        onSuccess: (data) => {
          if (data?.tally || data?.voteSummary) {
            setTally(data.tally ?? data.voteSummary);
          } else {
            const nextTally = { ...tally };
            if (confirmedVote && nextTally[confirmedVote] > 0) nextTally[confirmedVote] -= 1;
            setTally(nextTally);
          }
          setConfirmedVote(null);
          toast.success("Vote withdrawn.");
        },
        onError: (error) => {
          toast.error(error?.message ?? "Could not withdraw vote.");
        }
      }
    );
  };

  return (
    <section className="rounded-lg border border-border bg-card p-5">
      <h2 className="text-sm font-semibold text-card-foreground">Community verdict</h2>

      {confirmedVote ? (
        <div className="mt-4 space-y-3">
          {CHOICES.map((choice) => {
            const count = tally[choice] ?? 0;
            const pct = total ? Math.round((count / total) * 100) : 0;
            const isUserChoice = confirmedVote === choice;
            return (
              <div key={choice}>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className={isUserChoice ? "font-medium text-foreground" : ""}>
                    {VOTE_LABELS[choice]} {isUserChoice ? "✓ (Your vote)" : ""}
                  </span>
                  <span>
                    {count} · {pct}%
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className={
                      choice === "fulfilled"
                        ? "h-full rounded-full bg-emerald-500 transition-all duration-500"
                        : "h-full rounded-full bg-amber-500 transition-all duration-500"
                    }
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
          <p className="mt-2 text-[11px] text-muted-foreground">
            {total} total verified resident {total === 1 ? "vote" : "votes"} recorded in database
          </p>
        </div>
      ) : (
        <div className="mt-3 rounded-lg border border-border bg-muted/40 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Votes in Database:</span>
            <span className="font-semibold text-foreground">
              {total} {total === 1 ? "vote" : "votes"} recorded
            </span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
            Submit your vote below to unlock the community percentage breakdown.
          </p>
        </div>
      )}

      <div className="mt-5 border-t border-border pt-5">
        {!isAuthenticated ? (
          <div className="text-sm text-muted-foreground">
            <p>Verify your phone number to add your voice to this entry.</p>
            <Link
              to="/auth/phone"
              search={{ redirect: `/entries/${entryId}` }}
              className="mt-3 inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Verify phone to vote
            </Link>
          </div>
        ) : !sameDistrict ? (
          <p className="text-sm text-muted-foreground">
            You can only vote on entries in your own district
            {district ? ` (${typeof district === "object" ? district.name : titleCase(district)})` : ""}.
          </p>
        ) : (
          <div className="space-y-3">
            <label className="text-xs font-medium text-muted-foreground">
              {confirmedVote ? "Change your verdict:" : "Select your verdict:"}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {CHOICES.map((choice) => {
                const isSelected = selectedChoice === choice;
                return (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => setSelectedChoice(choice)}
                    className={
                      isSelected
                        ? "inline-flex h-9 items-center justify-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground shadow-sm ring-2 ring-primary ring-offset-1"
                        : "inline-flex h-9 items-center justify-center rounded-md border border-border px-3 text-xs text-foreground transition-colors hover:bg-accent"
                    }
                  >
                    {VOTE_LABELS[choice]}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={vote.isPending || !selectedChoice}
              onClick={submitVote}
              className="mt-2 flex h-10 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
            >
              {vote.isPending
                ? "Saving to database…"
                : confirmedVote
                ? "Update Vote"
                : "Submit Vote"}
            </button>

            {confirmedVote && (
              <button
                type="button"
                disabled={vote.isPending}
                onClick={withdrawVote}
                className="w-full text-center text-xs text-muted-foreground hover:text-foreground hover:underline"
              >
                Withdraw my vote
              </button>
            )}

            <p className="text-center text-[11px] text-muted-foreground">
              ⚡ Active 15-minute voting session
            </p>
          </div>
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
