import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck } from "lucide-react";

import { ErrorBanner } from "@/components/common/ErrorBanner";
import { Loader } from "@/components/common/Loader";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { useAuth } from "@/hooks/useAuth";
import { useVoteHistory } from "@/hooks/useEntries";
import { formatDate, maskPhone, titleCase, VOTE_LABELS } from "@/lib/format";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your profile — Civic Tracker" },
      {
        name: "description",
        content: "Your verified status, declared district, and the votes you have recorded.",
      },
      { property: "og:title", content: "Your profile — Civic Tracker" },
      { property: "og:description", content: "Verified status, district, and vote history." },
    ],
  }),
  component: () => (
    <ProtectedRoute>
      <Profile />
    </ProtectedRoute>
  ),
});

function Profile() {
  const { user, district, isVerified, signOut } = useAuth();
  const history = useVoteHistory(true);

  // Safely extract district name and slug
  const districtObj = typeof district === "object" && district !== null ? district : null;
  const districtName = districtObj?.name || (typeof district === "string" ? titleCase(district) : "New Delhi");
  const districtSlug = districtObj?.code ? districtObj.code.toLowerCase() : (districtObj?.slug || (typeof district === "string" ? district.toLowerCase() : "dl-new-delhi"));

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="font-display text-3xl tracking-tight text-foreground">Your profile</h1>

      <dl className="mt-6 grid gap-4 rounded-lg border border-border bg-card p-5 sm:grid-cols-3">
        <div>
          <dt className="text-xs uppercase tracking-wide text-muted-foreground">Phone</dt>
          <dd className="mt-1 text-sm text-card-foreground">{maskPhone(user?.phone)}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-muted-foreground">District</dt>
          <dd className="mt-1 text-sm text-card-foreground">
            {district ? (
              <Link
                to="/district/$slug"
                params={{ slug: districtSlug }}
                className="text-primary hover:underline"
              >
                {districtName}
              </Link>
            ) : (
              "Not set"
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-muted-foreground">Status</dt>
          <dd className="mt-1 flex items-center gap-1.5 text-sm text-card-foreground">
            {isVerified && <BadgeCheck className="h-4 w-4 text-primary" aria-hidden="true" />}
            {isVerified ? "Phone verified" : "Unverified"}
          </dd>
        </div>
      </dl>

      <h2 className="mt-10 text-base font-semibold text-foreground">Your recorded votes</h2>
      <div className="mt-4">
        {history.error ? (
          <ErrorBanner error={history.error} title="Vote history could not be loaded" />
        ) : history.isPending ? (
          <Loader label="Loading your votes…" />
        ) : (history.data ?? []).length === 0 ? (
          <p className="rounded-md border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
            You haven't voted on any entries yet.
          </p>
        ) : (
          <ul className="divide-y divide-border rounded-lg border border-border bg-card">
            {history.data.map((vote) => {
              const entryId = String(vote.entry?._id ?? vote.entry?.id ?? vote.entryId ?? vote.entry);
              const entryTitle = vote.entry?.title ?? `Entry ${entryId}`;
              const voteChoice = vote.vote ?? vote.choice;
              const voteTime = vote.updatedAt ?? vote.createdAt ?? vote.votedAt;
              return (
                <li key={String(vote._id ?? vote.id ?? entryId)} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <Link
                      to="/entries/$id"
                      params={{ id: entryId }}
                      className="line-clamp-2 text-sm font-medium text-card-foreground hover:underline"
                    >
                      {entryTitle}
                    </Link>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Voted on {formatDate(voteTime)}
                    </p>
                  </div>
                  <span
                    className={
                      voteChoice === "fulfilled"
                        ? "shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400"
                        : "shrink-0 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-600 dark:text-amber-400"
                    }
                  >
                    {VOTE_LABELS[voteChoice] ?? titleCase(voteChoice)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <button
        type="button"
        onClick={signOut}
        className="mt-10 h-10 rounded-md border border-border px-5 text-sm text-foreground transition-colors hover:bg-accent"
      >
        Sign out
      </button>
    </div>
  );
}
