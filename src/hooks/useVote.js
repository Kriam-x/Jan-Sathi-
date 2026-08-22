import { useMutation, useQueryClient } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api";

/**
 * POST /entries/:id/vote with optimistic tally update.
 * Backend may reject with 401 (not verified) or 403 (district lock).
 */
export function useVote(entryId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (choice) =>
      apiRequest(`/entries/${entryId}/vote`, { method: "POST", body: { choice } }),

    onMutate: async (choice) => {
      const key = ["entry", entryId];
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData(key);

      queryClient.setQueryData(key, (old) => {
        if (!old) return old;
        const tally = { fulfilled: 0, not_fulfilled: 0, unsure: 0, ...(old.tally ?? {}) };
        const prevChoice = old.myVote ?? null;
        if (prevChoice && tally[prevChoice] > 0) tally[prevChoice] -= 1;
        if (prevChoice !== choice) tally[choice] = (tally[choice] ?? 0) + 1;
        return { ...old, tally, myVote: prevChoice === choice ? null : choice };
      });

      return { previous };
    },

    onError: (_err, _choice, context) => {
      if (context?.previous) queryClient.setQueryData(["entry", entryId], context.previous);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["entry", entryId] });
      queryClient.invalidateQueries({ queryKey: ["vote-history"] });
      queryClient.invalidateQueries({ queryKey: ["entries"] });
    },
  });
}
