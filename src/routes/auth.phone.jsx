import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { ErrorBanner } from "@/components/common/ErrorBanner";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/auth/phone")({
  validateSearch: (search) => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Verify your phone — Civic Tracker" },
      {
        name: "description",
        content: "Enter your phone number to receive a one-time code and start voting on entries.",
      },
      { property: "og:title", content: "Verify your phone — Civic Tracker" },
      { property: "og:description", content: "Request a one-time code to verify your number." },
    ],
  }),
  component: PhoneEntry,
});

function PhoneEntry() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      await apiRequest("/auth/request-otp", { method: "POST", body: { phone }, auth: false });
      navigate({ to: "/auth/verify", search: { phone, redirect } });
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <h1 className="font-display text-2xl tracking-tight text-foreground">Verify your phone</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        We send a one-time code to confirm you are a real resident. Your number is never shown
        publicly.
      </p>

      <form onSubmit={submit} className="mt-8 space-y-4">
        <div>
          <label htmlFor="phone" className="text-xs font-medium text-muted-foreground">
            Phone number
          </label>
          <input
            id="phone"
            type="tel"
            required
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {error && <ErrorBanner error={error} title="Could not send the code" />}

        <button
          type="submit"
          disabled={pending || phone.trim().length < 6}
          className="h-10 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {pending ? "Sending code…" : "Send code"}
        </button>
      </form>
    </div>
  );
}
