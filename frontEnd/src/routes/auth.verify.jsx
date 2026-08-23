import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { ErrorBanner } from "@/components/common/ErrorBanner";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/api";
import { getDeviceId } from "@/lib/deviceId";
import { getConfirmationResult } from "@/lib/firebase";

export const Route = createFileRoute("/auth/verify")({
  validateSearch: (search) => ({
    phone: typeof search.phone === "string" ? search.phone : "",
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Enter your code — Civic Tracker" },
      {
        name: "description",
        content: "Enter the one-time code we sent to finish verifying your phone number.",
      },
      { property: "og:title", content: "Enter your code — Civic Tracker" },
      { property: "og:description", content: "Finish verifying your phone number." },
    ],
  }),
  component: OtpVerify,
});

function OtpVerify() {
  const { phone, redirect } = Route.useSearch();
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);
  const [coords, setCoords] = useState(null);

  // Ensure device fingerprint exists & request current geolocation position
  useEffect(() => {
    getDeviceId();
    if (typeof window !== "undefined" && "geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        },
        () => {
          /* optional location permission denied */
        },
        { timeout: 5000 }
      );
    }
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const confirmation = getConfirmationResult();
      let result;

      if (confirmation && typeof confirmation.confirm === "function") {
        // 1. Confirm code with Firebase Auth
        const userCredential = await confirmation.confirm(code);
        const firebaseUser = userCredential.user;
        const idToken = await firebaseUser.getIdToken();

        // 2. Exchange Firebase token for backend 15-minute session JWT
        result = await apiRequest("/auth/firebase-login", {
          method: "POST",
          body: {
            idToken,
            phone: firebaseUser.phoneNumber || phone,
            uid: firebaseUser.uid,
            ...(coords ? { lat: coords.lat, lng: coords.lng, latitude: coords.lat, longitude: coords.lng } : {}),
          },
          auth: false,
        });
      } else {
        // 3. Fallback to standard backend OTP verification
        const body = {
          phone,
          code,
          otp: code,
          ...(coords ? { lat: coords.lat, lng: coords.lng, latitude: coords.lat, longitude: coords.lng } : {}),
        };

        result = await apiRequest("/auth/verify-otp", {
          method: "POST",
          body,
          auth: false,
        });
      }

      const token = result?.token ?? result?.data?.token ?? result?.jwt ?? result?.accessToken;
      const user = result?.user ?? result?.data?.user ?? null;

      if (!token) throw new Error("The server did not return a session token.");
      signIn(token, user);

      const district = user?.district;
      if (!district) navigate({ to: "/onboarding/district" });
      else navigate({ to: redirect ?? "/" });
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <h1 className="font-display text-2xl tracking-tight text-foreground">Enter your code</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {phone ? `We sent a 6-digit code to ${phone}.` : "Enter the 6-digit code we sent you."}
      </p>

      <form onSubmit={submit} className="mt-8 space-y-4">
        <div>
          <label htmlFor="code" className="text-xs font-medium text-muted-foreground">
            One-time code
          </label>
          <input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="123456"
            className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-center text-lg tracking-[0.4em] text-foreground outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {error && <ErrorBanner error={error} title="Verification failed" />}

        <button
          type="submit"
          disabled={pending || code.length < 4}
          className="h-10 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {pending ? "Verifying…" : "Verify"}
        </button>
        <button
          type="button"
          onClick={() => navigate({ to: "/auth/phone", search: { redirect } })}
          className="h-10 w-full rounded-md border border-border text-sm text-foreground transition-colors hover:bg-accent"
        >
          Use a different number
        </button>
      </form>
    </div>
  );
}
