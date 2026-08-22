import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin, ShieldCheck, Vote } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Civic Tracker — Track local promises, district by district" },
      {
        name: "description",
        content:
          "Explore public commitments in your district and record whether they were fulfilled. Crowd sentiment, verified by phone, locked to your district.",
      },
      { property: "og:title", content: "Civic Tracker — Track local promises" },
      {
        property: "og:description",
        content:
          "Explore public commitments in your district and vote on whether they were fulfilled.",
      },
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
    title: "One phone, one voice",
    body: "Phone verification plus a device check keeps the tally honest without collecting your identity.",
  },
  {
    icon: Vote,
    title: "District-locked votes",
    body: "You can only vote on entries in the district you declared, so the signal stays local.",
  },
];

function Home() {
  return (
    <div>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-5xl px-6 py-20 text-center sm:py-28">
          <span className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Community record
          </span>
          <h1 className="mt-6 font-display text-4xl leading-tight tracking-tight text-foreground sm:text-6xl">
            What was promised. What actually happened.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
            Civic Tracker collects public commitments made in your district and lets verified
            neighbours mark each one fulfilled, unfulfilled, or unclear.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link
              to="/map"
              className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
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

      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="grid gap-6 sm:grid-cols-3">
          {features.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-lg border border-border bg-card p-6">
              <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
              <h2 className="mt-4 text-base font-semibold text-card-foreground">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
        <p className="mt-10 rounded-md border border-border bg-surface px-4 py-3 text-xs text-muted-foreground">
          Civic Tracker records crowd sentiment. It is not a legal finding about any person or
          institution.
        </p>
      </section>
    </div>
  );
}
