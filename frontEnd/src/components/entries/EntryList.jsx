import { EntryCard } from "@/components/entries/EntryCard";

export function EntryList({ entries = [], emptyLabel = "No entries yet for this filter." }) {
  if (!entries.length) {
    return (
      <p className="rounded-md border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
        {emptyLabel}
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {entries.map((entry) => (
        <EntryCard key={String(entry.id ?? entry._id)} entry={entry} />
      ))}
    </div>
  );
}
