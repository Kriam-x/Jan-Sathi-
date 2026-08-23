import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { MapPin, ShieldCheck, Vote } from "lucide-react";

import { ErrorBanner } from "@/components/common/ErrorBanner";
import { ProjectVoteCard } from "@/components/entries/ProjectVoteCard";
import { MapCanvas } from "@/components/map/MapCanvas";
import { useAuth } from "@/hooks/useAuth";
import { useDistricts } from "@/hooks/useDistricts";
import { useEntries } from "@/hooks/useEntries";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Jan-Sakshi — Track local promises, district by district" },
      {
        name: "description",
        content:
          "Explore public commitments in your district and record whether they were fulfilled. Crowd sentiment, locked to your district.",
      },
      { property: "og:title", content: "Jan-Sakshi — Track local promises" },
      {
        property: "og:description",
        content:
          "Explore public commitments in your district and vote on whether they were fulfilled.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const features = [
  {
    icon: MapPin,
    title: "Zoom to your street",
    body: "Start at the state level and zoom right down to your city block to see what was promised nearby.",
  },
  {
    icon: ShieldCheck,
    title: "One account, one voice",
    body: "A device check plus your account keeps the tally honest without collecting your identity.",
  },
  {
    icon: Vote,
    title: "District-aware votes",
    body: "Pick your district at signup so the signal on each promise stays local.",
  },
];

function Home() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const districts = useDistricts();
  const entries = useEntries();
  const featured = (entries.data ?? []).slice(0, 6);


  return (
    <div>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-5xl px-6 py-20 text-center sm:py-28">
          <span className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Community record
          </span>
          <h1 className="mt-6 font-display text-4xl leading-tight tracking-tight text-foreground sm:text-6xl">
            What was promised. <br /> 
            What actually happened.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
            Jan-Sakshi collects public commitments made in your district and lets neighbours mark
            each one fulfilled, unfulfilled, or unclear.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            {!isAuthenticated && (
              <Link
                to="/auth/phone"
                className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Verify your phone
              </Link>

            )}
            <Link
              to="/map"
              className="inline-flex h-11 items-center justify-center rounded-md border border-border px-6 text-sm font-medium text-foreground transition-colors hover:bg-accent"
            >
              Open the map
            </Link>
            <Link
              to="/about"
              className="inline-flex h-11 items-center justify-center rounded-md border border-border px-6 text-sm font-medium text-foreground transition-colors hover:bg-accent"
            >
              How it works
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pt-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl tracking-tight text-foreground">
              Find your district
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Tap a district to open its feed, representatives, and grievance links.
            </p>
          </div>
          <Link to="/map" className="text-sm text-primary underline-offset-2 hover:underline">
            Full map →
          </Link>
        </div>
        <div className="mt-6">
          <MapCanvas
            districts={districts.data ?? []}
            height={360}
            onSelect={(district) =>
              district?.slug &&
              navigate({ to: "/district/$slug", params: { slug: district.slug } })
            }
          />
        </div>
      </section>



      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl tracking-tight text-foreground">
              Projects open for voting
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Cast your verdict on live commitments. Tap again to withdraw your vote.
            </p>
          </div>
          <Link to="/map" className="text-sm text-primary underline-offset-2 hover:underline">
            Browse by district →
          </Link>
        </div>

        {entries.isError && (
          <div className="mt-6">
            <ErrorBanner error={entries.error} title="Could not load projects" />
          </div>
        )}

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {entries.isLoading
            ? Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-64 animate-pulse rounded-lg border border-border bg-surface"
                />
              ))
            : featured.map((entry) => (
                <ProjectVoteCard key={String(entry.id ?? entry._id)} entry={entry} />
              ))}
        </div>

        {!entries.isLoading && featured.length === 0 && !entries.isError && (
          <p className="mt-8 text-sm text-muted-foreground">No projects published yet.</p>
        )}
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-20">
        <div className="grid gap-6 sm:grid-cols-3">
          {features.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-lg border border-border bg-card p-6">
              <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
              <h3 className="mt-4 text-base font-semibold text-card-foreground">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
        <p className="mt-10 rounded-md border border-border bg-surface px-4 py-3 text-xs text-muted-foreground">
          Jan Sakshi records crowd sentiment. It is not a legal finding about any person or
          institution.
        </p>
      </section>
    </div>
  );
}
