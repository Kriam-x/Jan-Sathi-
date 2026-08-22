import { useQuery } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api";

/** GET /districts — centroid (and optionally boundary) per district. */
export function useDistricts() {
  return useQuery({
    queryKey: ["districts"],
    queryFn: async () => {
      const data = await apiRequest("/districts", { auth: false });
      return normalizeList(data);
    },
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

export function useDistrict(slug) {
  return useQuery({
    queryKey: ["district", slug],
    queryFn: () => apiRequest(`/districts/${slug}`, { auth: false }),
    enabled: Boolean(slug),
    retry: 1,
  });
}

/** GET /districts/:slug/representatives */
export function useRepresentatives(slug) {
  return useQuery({
    queryKey: ["representatives", slug],
    queryFn: async () =>
      normalizeList(await apiRequest(`/districts/${slug}/representatives`, { auth: false })),
    enabled: Boolean(slug),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}


function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.districts)) return data.districts;
  if (Array.isArray(data?.representatives)) return data.representatives;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

