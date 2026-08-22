import { useMutation, useQueryClient } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api";

/**
 * POST /entries/:id/vote with optimistic tally update.
 * Every recorded verdict carries a fresh phone code (`otpCode`).
 * Backend may reject with 401 (not verified / bad code) or 403 (district lock).
 */
export function useVote(entryId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ choice, otpCode } = {}) =>
      apiRequest(`/entries/${entryId}/vote`, {
        method: "POST",
        body: otpCode ? { choice, otpCode } : { choice },
      }),

    onMutate: async ({ choice } = {}) => {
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

    onError: (_err, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(["entry", entryId], context.previous);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["entry", entryId] });
      queryClient.invalidateQueries({ queryKey: ["vote-history"] });
      queryClient.invalidateQueries({ queryKey: ["entries"] });
    },
  });
}

/** POST /entries/:id/vote/request-otp — sends a fresh code to the verified phone. */
export function useVoteOtpRequest(entryId) {
  return useMutation({
    mutationFn: () => apiRequest(`/entries/${entryId}/vote/request-otp`, { method: "POST" }),
  });
}
