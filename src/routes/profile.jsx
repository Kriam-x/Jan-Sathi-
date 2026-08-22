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
                params={{ slug: String(district) }}
                className="text-primary hover:underline"
              >
                {titleCase(String(district))}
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

      <h2 className="mt-10 text-base font-semibold text-foreground">Your votes</h2>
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
              const entryId = String(vote.entryId ?? vote.entry?.id ?? vote.entry);
              return (
                <li key={String(vote.id ?? entryId)} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div>
                    <Link
                      to="/entries/$id"
                      params={{ id: entryId }}
                      className="text-sm font-medium text-card-foreground hover:underline"
                    >
                      {vote.entry?.title ?? `Entry ${entryId}`}
                    </Link>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDate(vote.createdAt ?? vote.votedAt)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
                    {VOTE_LABELS[vote.choice] ?? titleCase(vote.choice)}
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
