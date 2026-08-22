import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About & disclaimer — Civic Tracker" },
      {
        name: "description",
        content:
          "How Civic Tracker collects entries, how voting works, and why the results are crowd sentiment rather than a legal finding.",
      },
      { property: "og:title", content: "About & disclaimer — Civic Tracker" },
      {
        property: "og:description",
        content: "How entries are collected, how voting works, and what the results mean.",
      },
    ],
  }),
  component: About,
});

const sections = [
  {
    heading: "What this is",
    body: "Civic Tracker collects publicly reported commitments — budgets, projects, deadlines, pledges — and organises them by district so residents can say whether they were actually delivered.",
  },
  {
    heading: "Where entries come from",
    body: "Entries are drafted from public sources such as news reports and official releases, reviewed by a moderator, and published with a link back to the original source.",
  },
  {
    heading: "How voting works",
    body: "You verify a phone number once. That verification is bound to your device and to the single district you declare, so each person contributes one voice in the place they actually live. Every entry can be marked fulfilled, not fulfilled, or unsure — and because each verdict matters, we send a fresh code to your verified phone every time you record one (withdrawing a vote needs no code). Each entry and district page also carries a grievance-portal button, so you can raise an issue with the responsible authority directly instead of only registering sentiment here.",
  },

  {
    heading: "Disclaimer",
    body: "The tallies on this site record crowd sentiment from self-declared residents. They are not audits, investigations, or legal adjudications, and they should not be read as findings of fact about any person or institution. Always check the linked source.",
  },
  {
    heading: "Privacy",
    body: "Your phone number is used only for verification and is never shown publicly — profiles display a masked form. Your declared district is public only as an aggregate part of vote tallies.",
  },
];

function About() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="font-display text-3xl tracking-tight text-foreground">About Civic Tracker</h1>
      <div className="mt-8 space-y-8">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-base font-semibold text-foreground">{section.heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{section.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
