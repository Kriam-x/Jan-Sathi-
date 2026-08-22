import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { ErrorBanner } from "@/components/common/ErrorBanner";
import { Loader } from "@/components/common/Loader";
import { EntryList } from "@/components/entries/EntryList";
import { useDistrict } from "@/hooks/useDistricts";
import { useEntries } from "@/hooks/useEntries";
import { titleCase } from "@/lib/format";

export const Route = createFileRoute("/district/$slug")({
  head: ({ params }) => {
    const name = titleCase(params.slug);
    return {
      meta: [
        { title: `${name} district feed — Civic Tracker` },
        {
          name: "description",
          content: `Public commitments recorded in ${name}, with the community verdict on each one.`,
        },
        { property: "og:title", content: `${name} district feed — Civic Tracker` },
        {
          property: "og:description",
          content: `Public commitments recorded in ${name} and how neighbours voted.`,
        },
      ],
    };
  },
  component: DistrictFeed,
});

function DistrictFeed() {
  const { slug } = Route.useParams();
  const [category, setCategory] = useState("all");
  const district = useDistrict(slug);
  const entries = useEntries({ district: slug, category });

  const categories = useMemo(() => {
    const set = new Set((entries.data ?? []).map((e) => e.category).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [entries.data]);

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <Link to="/map" className="text-sm text-muted-foreground hover:text-foreground">
        ← Back to map
      </Link>

      <h1 className="mt-4 font-display text-3xl tracking-tight text-foreground">
        {district.data?.name ?? titleCase(slug)}
      </h1>
      {district.data?.description && (
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{district.data.description}</p>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={
              category === cat
                ? "rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
                : "rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            }
          >
            {cat === "all" ? "All categories" : titleCase(cat)}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {entries.error ? (
          <ErrorBanner error={entries.error} title="Entries could not be loaded" />
        ) : entries.isPending ? (
          <Loader label="Loading entries…" />
        ) : (
          <EntryList entries={entries.data ?? []} />
        )}
      </div>
    </div>
  );
}
