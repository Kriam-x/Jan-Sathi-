import { Database } from "lucide-react";
import { useEffect, useState } from "react";

import { isDemoMode, subscribeDemoMode } from "@/lib/mockApi";

/**
 * Shown once the app has served at least one request from the demo dataset,
 * so nobody mistakes sample entries and tallies for live data.
 */
export function DemoModeBanner() {
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    setDemo(isDemoMode());
    return subscribeDemoMode(setDemo);
  }, []);

  if (!demo) return null;

  return (
    <div className="border-b border-border bg-accent px-6 py-2">
      <p className="mx-auto flex max-w-6xl items-center gap-2 text-xs text-accent-foreground">
        <Database className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          Demo data — the Civic Tracker API is unreachable, so districts, entries, and votes are
          sample values stored in your browser for this session only.
        </span>
      </p>
    </div>
  );
}
