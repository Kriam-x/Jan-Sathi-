import { ExternalLink } from "lucide-react";

/**
 * Links out to the grievance portal for a district.
 * Falls back to the national CPGRAMS portal — state- or district-specific
 * portals should replace the default wherever one is available.
 */
const DEFAULT_GRIEVANCE_URL = "https://pgportal.gov.in";

export function GrievanceButton({ url, label = "File a grievance", className = "" }) {
  return (
    <a
      href={url || DEFAULT_GRIEVANCE_URL}
      target="_blank"
      rel="noreferrer noopener"
      className={`inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent ${className}`}
    >
      {label}
      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  );
}
