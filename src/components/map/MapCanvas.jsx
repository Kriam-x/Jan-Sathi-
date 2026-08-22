import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

// Leaflet touches window at import time, so load it only in the browser.
const DistrictMap = lazy(() => import("@/components/map/DistrictMap"));

function MapSkeleton({ height }) {
  return (
    <div
      className="flex items-center justify-center rounded-lg border border-border bg-surface text-sm text-muted-foreground"
      style={{ height }}
    >
      Loading map…
    </div>
  );
}

export function MapCanvas({ height = 520, ...props }) {
  return (
    <ClientOnly fallback={<MapSkeleton height={height} />}>
      <Suspense fallback={<MapSkeleton height={height} />}>
        <DistrictMap height={height} {...props} />
      </Suspense>
    </ClientOnly>
  );
}
