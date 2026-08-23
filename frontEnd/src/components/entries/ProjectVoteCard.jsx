import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { useAuth } from "@/hooks/useAuth";
import { useVote } from "@/hooks/useVote";
import { formatDate, isSameDistrict, titleCase, VOTE_LABELS } from "@/lib/format";

const CHOICES = ["fulfilled", "not_fulfilled"];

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
          toast.error(error?.message ?? "Could not save your vote.");
        },
      },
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

      {confirmedVote ? (
        <div className="mt-4 space-y-2">
          {CHOICES.map((choice) => {
            const count = tally[choice] ?? 0;
            const pct = total ? Math.round((count / total) * 100) : 0;
            const isUserChoice = confirmedVote === choice;
            return (
              <div key={choice}>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className={isUserChoice ? "font-medium text-foreground" : ""}>
                    {VOTE_LABELS[choice]} {isUserChoice ? "✓" : ""}
                  </span>
                  <span>
                    {count} · {pct}%
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className={
                      choice === "fulfilled"
                        ? "h-full rounded-full bg-emerald-500 transition-all duration-300"
                        : "h-full rounded-full bg-amber-500 transition-all duration-300"
                    }
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span>Votes recorded:</span>
          <span className="font-semibold text-foreground">{total} {total === 1 ? "vote" : "votes"}</span>
        </div>
      )}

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
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-1.5">
              {CHOICES.map((choice) => {
                const isSelected = selectedChoice === choice;
                return (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => setSelectedChoice(choice)}
                    className={
                      isSelected
                        ? "inline-flex h-8 items-center justify-center rounded-md bg-primary px-2 text-[11px] font-medium text-primary-foreground shadow-sm ring-1 ring-primary"
                        : "inline-flex h-8 items-center justify-center rounded-md border border-border px-2 text-[11px] text-foreground transition-colors hover:bg-accent"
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
              className="flex h-8 w-full items-center justify-center rounded-md bg-primary text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
            >
              {vote.isPending ? "Saving…" : confirmedVote ? "Update Vote" : "Submit Vote"}
            </button>

            {confirmedVote && (
              <button
                type="button"
                disabled={vote.isPending}
                onClick={withdrawVote}
                className="w-full text-center text-[11px] text-muted-foreground hover:text-foreground hover:underline"
              >
                Withdraw vote
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
