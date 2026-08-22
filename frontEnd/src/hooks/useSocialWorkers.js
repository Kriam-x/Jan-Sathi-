import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api";

function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.socialWorkers)) return data.socialWorkers;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

/** GET /social-workers?district=<slug>&field=<category> */
export function useSocialWorkers({ district, field } = {}) {
  const params = new URLSearchParams();
  if (district) params.set("district", district);
  if (field && field !== "all") params.set("field", field);
  const qs = params.toString();

  return useQuery({
    queryKey: ["social-workers", district ?? null, field ?? "all"],
    queryFn: async () =>
      normalizeList(await apiRequest(`/social-workers${qs ? `?${qs}` : ""}`, { auth: false })),
    staleTime: 60 * 1000,
    retry: 1,
  });
}

/** POST /social-workers — self-registration. */
export function useRegisterSocialWorker() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) =>
      apiRequest("/social-workers", { method: "POST", body: payload, auth: false }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["social-workers"] }),
  });
}

export const SOCIAL_WORK_FIELDS = [
  "infrastructure",
  "water",
  "transport",
  "health",
  "education",
  "environment",
  "sanitation",
  "welfare",
  "other",
];
