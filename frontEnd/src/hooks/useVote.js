import { useMutation, useQueryClient } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api";

async function getBrowserCoords() {
  if (typeof window === "undefined" || !("geolocation" in navigator)) return null;
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(null),
      { timeout: 3000 }
    );
  });
}

/**
 * POST /entries/:id/vote with optimistic tally update.
 * Every recorded verdict carries a fresh phone code (`otpCode`).
 * Backend may reject with 401 (not verified / bad code) or 403 (district lock / 25km geofence).
 */
export function useVote(entryId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ choice, otpCode } = {}) => {
      const coords = await getBrowserCoords();
      const body = {
        vote: choice,
        choice,
        otp: otpCode,
        otpCode,
        ...(coords ? { lat: coords.lat, lng: coords.lng, latitude: coords.lat, longitude: coords.lng } : {})
      };
      return apiRequest(`/entries/${entryId}/vote`, {
        method: "POST",
        body
      });
    },

    onMutate: async ({ choice } = {}) => {
      const key = ["entry", entryId];
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData(key);

      queryClient.setQueryData(key, (old) => {
        if (!old) return old;
        const tally = { fulfilled: 0, not_fulfilled: 0, unsure: 0, ...(old.tally ?? old.voteSummary ?? {}) };
        const prevChoice = old.myVote ?? old.userVote ?? null;
        if (prevChoice && tally[prevChoice] > 0) tally[prevChoice] -= 1;
        if (prevChoice !== choice) tally[choice] = (tally[choice] ?? 0) + 1;
        return {
          ...old,
          tally,
          voteSummary: tally,
          myVote: prevChoice === choice ? null : choice,
          userVote: prevChoice === choice ? null : choice,
          hasVoted: true
        };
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
    mutationFn: async () => {
      const coords = await getBrowserCoords();
      const body = coords ? { lat: coords.lat, lng: coords.lng } : {};
      return apiRequest(`/entries/${entryId}/vote/request-otp`, { method: "POST", body });
    },
  });
}
