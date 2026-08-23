import { useQuery } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api";

function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.entries)) return data.entries;
  if (Array.isArray(data?.votes)) return data.votes;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

/** GET /entries?district=<slug>&category=<category>&sort=<sort> */
export function useEntries({ district, category, sort } = {}) {
  const params = new URLSearchParams();
  if (district) params.set("district", district);
  if (category && category !== "all") params.set("category", category);
  if (sort) params.set("sort", sort);
  const qs = params.toString();

  return useQuery({
    queryKey: ["entries", district ?? null, category ?? "all", sort ?? "newest"],
    queryFn: async () => normalizeList(await apiRequest(`/entries${qs ? `?${qs}` : ""}`)),
    retry: 1,
  });
}

/** GET /entries/:id */
export function useEntry(id) {
  return useQuery({
    queryKey: ["entry", id],
    queryFn: async () => {
      const res = await apiRequest(`/entries/${id}`);
      const entryObj = res?.entry ?? res?.data?.entry ?? res?.data ?? res;
      return entryObj;
    },
    enabled: Boolean(id),
    retry: 1,
  });
}

/** GET /admin/scrape-jobs */
export function useScrapeJobs() {
  return useQuery({
    queryKey: ["scrape-jobs"],
    queryFn: async () => normalizeList(await apiRequest("/admin/scrape-jobs")),
    retry: 1,
  });
}

/** GET /votes/me — the signed-in user's vote history. */
export function useVoteHistory(enabled) {
  return useQuery({
    queryKey: ["vote-history"],
    queryFn: async () => normalizeList(await apiRequest("/votes/me")),
    enabled: Boolean(enabled),
    retry: 1,
  });
}
