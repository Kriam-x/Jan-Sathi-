import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

import { ErrorBanner } from "@/components/common/ErrorBanner";
import { Loader } from "@/components/common/Loader";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { useScrapeJobs } from "@/hooks/useEntries";
import { apiRequest } from "@/lib/api";
import { formatDate, titleCase } from "@/lib/format";

export const Route = createFileRoute("/admin/scrape-jobs")({
  head: () => ({
    meta: [
      { title: "Scrape review queue — Civic Tracker admin" },
      {
        name: "description",
        content: "Moderator queue: review AI-extracted entry drafts and publish, edit, or reject them.",
      },
      { property: "og:title", content: "Scrape review queue — Civic Tracker admin" },
      { property: "og:description", content: "Review and publish AI-extracted entry drafts." },
    ],
  }),
  component: () => (
    <ProtectedRoute role="admin" requireDistrict={false}>
      <ScrapeQueue />
    </ProtectedRoute>
  ),
});

const EMPTY_DRAFT = { title: "", summary: "", category: "", district: "", sourceUrl: "" };

function ScrapeQueue() {
  const jobs = useScrapeJobs();
  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState(null);
  const [draft, setDraft] = useState(EMPTY_DRAFT);

  const openJob = (job) => {
    setActiveId(String(job.id ?? job._id));
    setDraft({
      title: job.title ?? job.extracted?.title ?? "",
      summary: job.summary ?? job.extracted?.summary ?? "",
      category: job.category ?? job.extracted?.category ?? "",
      district: job.district ?? job.extracted?.district ?? "",
      sourceUrl: job.sourceUrl ?? job.url ?? "",
    });
  };

  const action = useMutation({
    mutationFn: ({ id, verb, body }) =>
      apiRequest(`/admin/scrape-jobs/${id}/${verb}`, { method: "POST", body }),
    onSuccess: (_data, variables) => {
      toast.success(`Job ${variables.verb}ed.`);
      setActiveId(null);
      queryClient.invalidateQueries({ queryKey: ["scrape-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["entries"] });
    },
    onError: (error) => toast.error(error?.message ?? "Action failed."),
  });

  const list = jobs.data ?? [];

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-display text-3xl tracking-tight text-foreground">Scrape review queue</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Edit the AI-extracted fields, then publish or reject. Published rows become public entries.
      </p>

      <div className="mt-6">
        {jobs.error ? (
          <ErrorBanner error={jobs.error} title="Queue could not be loaded" />
        ) : jobs.isPending ? (
          <Loader label="Loading queue…" />
        ) : list.length === 0 ? (
          <p className="rounded-md border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
            Nothing waiting for review.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">District</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Found</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-card">
                {list.map((job) => {
                  const id = String(job.id ?? job._id);
                  return (
                    <tr key={id}>
                      <td className="px-4 py-3 text-card-foreground">
                        {job.title ?? job.extracted?.title ?? "(untitled draft)"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {titleCase(job.district ?? job.extracted?.district ?? "—")}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {titleCase(job.status ?? "pending")}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {formatDate(job.createdAt ?? job.scrapedAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openJob(job)}
                          className="rounded-md border border-border px-3 py-1.5 text-xs text-foreground transition-colors hover:bg-accent"
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {activeId && (
        <div className="fixed inset-0 z-[1200] flex justify-end bg-foreground/20">
          <div className="h-full w-full max-w-md overflow-y-auto border-l border-border bg-background p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">Edit draft</h2>
              <button
                type="button"
                onClick={() => setActiveId(null)}
                className="rounded-md border border-border px-3 py-1.5 text-xs text-foreground hover:bg-accent"
              >
                Close
              </button>
            </div>

            <div className="mt-6 space-y-4">
              {[
                ["title", "Title"],
                ["category", "Category"],
                ["district", "District slug"],
                ["sourceUrl", "Source URL"],
              ].map(([field, label]) => (
                <div key={field}>
                  <label htmlFor={field} className="text-xs font-medium text-muted-foreground">
                    {label}
                  </label>
                  <input
                    id={field}
                    value={draft[field]}
                    onChange={(e) => setDraft((d) => ({ ...d, [field]: e.target.value }))}
                    className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              ))}
              <div>
                <label htmlFor="summary" className="text-xs font-medium text-muted-foreground">
                  Summary
                </label>
                <textarea
                  id="summary"
                  rows={5}
                  value={draft.summary}
                  onChange={(e) => setDraft((d) => ({ ...d, summary: e.target.value }))}
                  className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={action.isPending}
                onClick={() => action.mutate({ id: activeId, verb: "publish", body: draft })}
                className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                Save &amp; publish
              </button>
              <button
                type="button"
                disabled={action.isPending}
                onClick={() => action.mutate({ id: activeId, verb: "approve", body: draft })}
                className="h-10 rounded-md border border-border px-4 text-sm text-foreground hover:bg-accent disabled:opacity-50"
              >
                Approve only
              </button>
              <button
                type="button"
                disabled={action.isPending}
                onClick={() => action.mutate({ id: activeId, verb: "reject" })}
                className="h-10 rounded-md border border-destructive/40 px-4 text-sm text-destructive hover:bg-destructive/10 disabled:opacity-50"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
