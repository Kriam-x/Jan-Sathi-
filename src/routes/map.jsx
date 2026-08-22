import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { ErrorBanner } from "@/components/common/ErrorBanner";
import { Loader } from "@/components/common/Loader";
import { MapCanvas } from "@/components/map/MapCanvas";
import { useDistricts } from "@/hooks/useDistricts";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Map Explorer — Civic Tracker" },
      {
        name: "description",
        content:
          "Zoom from state level down to your street and open the commitment feed for any district.",
      },
      { property: "og:title", content: "Map Explorer — Civic Tracker" },
      {
        property: "og:description",
        content: "Zoom from state level down to your street and open any district's feed.",
      },
    ],
  }),
  component: MapExplorer,
});

function MapExplorer() {
  const { data: districts, isPending, error } = useDistricts();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const list = districts ?? [];
  const filtered = query
    ? list.filter((d) => (d.name ?? d.slug ?? "").toLowerCase().includes(query.toLowerCase()))
    : list;

  const openDistrict = (district) => {
    const slug = district.slug ?? district.id;
    if (slug) navigate({ to: "/district/$slug", params: { slug: String(slug) } });
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-display text-3xl tracking-tight text-foreground">Map Explorer</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Pan and zoom the map — state, district, city, right down to street level. Pick a district to
        read its commitment feed.
      </p>

      {error && (
        <div className="mt-6">
          <ErrorBanner error={error} title="Districts could not be loaded" />
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_18rem]">
        <MapCanvas districts={filtered} onSelect={openDistrict} height={560} />

        <aside className="rounded-lg border border-border bg-card p-4">
          <label htmlFor="district-search" className="text-xs font-medium text-muted-foreground">
            Find a district
          </label>
          <input
            id="district-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name"
            className="mt-2 h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
          />

          {isPending ? (
            <Loader label="Loading districts…" />
          ) : (
            <ul className="mt-4 max-h-[26rem] space-y-1 overflow-y-auto">
              {filtered.map((d) => (
                <li key={String(d.slug ?? d.id)}>
                  <button
                    type="button"
                    onClick={() => openDistrict(d)}
                    className="w-full rounded-md px-2 py-2 text-left text-sm text-foreground transition-colors hover:bg-accent"
                  >
                    {d.name ?? d.slug}
                  </button>
                </li>
              ))}
              {!filtered.length && (
                <li className="px-2 py-6 text-sm text-muted-foreground">No districts found.</li>
              )}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
