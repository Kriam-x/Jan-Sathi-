import { AlertTriangle } from "lucide-react";

export function ErrorBanner({ error, title = "Something went wrong" }) {
  const message =
    typeof error === "string" ? error : error?.message || "Unexpected error. Please try again.";

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
      <div>
        <p className="font-medium text-foreground">{title}</p>
        <p className="mt-1 text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}
