import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { ErrorBanner } from "@/components/common/ErrorBanner";
import { Loader } from "@/components/common/Loader";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { MapCanvas } from "@/components/map/MapCanvas";
import { useAuth } from "@/hooks/useAuth";
import { useDistricts } from "@/hooks/useDistricts";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/onboarding/district")({
  head: () => ({
    meta: [
      { title: "Declare your district — Civic Tracker" },
      {
        name: "description",
        content:
          "Pick the district you live in. This one-time choice decides which entries you can vote on.",
      },
      { property: "og:title", content: "Declare your district — Civic Tracker" },
      { property: "og:description", content: "A one-time district declaration unlocks voting." },
    ],
  }),
  component: () => (
    <ProtectedRoute requireDistrict={false}>
      <DistrictOnboarding />
    </ProtectedRoute>
  ),
});

function DistrictOnboarding() {
  const { data: districts, isPending, error } = useDistricts();
  const { updateUser } = useAuth();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const [pending, setPending] = useState(false);

  const confirm = async () => {
    if (!selected) return;
    setPending(true);
    setSaveError(null);
    try {
      const slug = String(selected.slug ?? selected.id);
      await apiRequest("/users/me/district", { method: "POST", body: { district: slug } });
      updateUser({ district: slug });
      toast.success("District saved.");
      navigate({ to: "/district/$slug", params: { slug } });
    } catch (err) {
      setSaveError(err);
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="font-display text-3xl tracking-tight text-foreground">
        Which district do you live in?
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Pick it once — it decides which entries you can vote on and cannot be changed casually
        afterwards.
      </p>

      {error && (
        <div className="mt-6">
          <ErrorBanner error={error} title="Districts could not be loaded" />
        </div>
      )}

      <div className="mt-6">
        {isPending ? (
          <Loader label="Loading districts…" />
        ) : (
          <MapCanvas
            districts={districts ?? []}
            onSelect={setSelected}
            selectedSlug={selected?.slug}
            height={480}
          />
        )}
      </div>

      {saveError && (
        <div className="mt-4">
          <ErrorBanner error={saveError} title="Could not save your district" />
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <p className="text-sm text-muted-foreground">
          {selected ? (
            <>
              Selected: <span className="font-medium text-foreground">{selected.name ?? selected.slug}</span>
            </>
          ) : (
            "Tap a marker on the map to choose your district."
          )}
        </p>
        <button
          type="button"
          onClick={confirm}
          disabled={!selected || pending}
          className="h-10 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {pending ? "Saving…" : "Confirm district"}
        </button>
      </div>
    </div>
  );
}
