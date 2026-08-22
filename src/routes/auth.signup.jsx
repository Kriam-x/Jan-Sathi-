import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { ErrorBanner } from "@/components/common/ErrorBanner";
import { useAuth } from "@/hooks/useAuth";
import { useDistricts } from "@/hooks/useDistricts";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/auth/signup")({
  validateSearch: (search) => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Create your account — Civic Tracker" },
      {
        name: "description",
        content:
          "Sign up with an email and password to start voting on local promises. No phone verification needed.",
      },
      { property: "og:title", content: "Create your account — Civic Tracker" },
      {
        property: "og:description",
        content: "Email and password signup — pick your district and start voting.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SignUp,
});

function SignUp() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const districts = useDistricts();

  const [form, setForm] = useState({ name: "", email: "", password: "", district: "" });
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const districtOptions = districts.data ?? [];
  const valid =
    form.name.trim().length > 1 && form.email.includes("@") && form.password.length >= 6;

  const submit = async (event) => {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const payload = await apiRequest("/auth/signup", {
        method: "POST",
        auth: false,
        body: {
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          district: form.district || districtOptions[0]?.slug || null,
        },
      });
      signIn(payload?.token ?? "session", payload?.user ?? null);
      toast.success("Account created — you can vote now.");
      navigate({ to: redirect ?? "/" });
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <h1 className="font-display text-2xl tracking-tight text-foreground">Create your account</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Email and password only — no one-time code. Pick the district you live in so your votes
        count where you are.
      </p>

      <form onSubmit={submit} className="mt-8 space-y-4">
        <div>
          <label htmlFor="name" className="text-xs font-medium text-muted-foreground">
            Display name
          </label>
          <input
            id="name"
            required
            autoComplete="name"
            value={form.name}
            onChange={set("name")}
            placeholder="Asha K."
            className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div>
          <label htmlFor="email" className="text-xs font-medium text-muted-foreground">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={set("email")}
            placeholder="you@example.com"
            className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div>
          <label htmlFor="password" className="text-xs font-medium text-muted-foreground">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={form.password}
            onChange={set("password")}
            placeholder="At least 6 characters"
            className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div>
          <label htmlFor="district" className="text-xs font-medium text-muted-foreground">
            District
          </label>
          <select
            id="district"
            value={form.district}
            onChange={set("district")}
            className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">
              {districts.isLoading ? "Loading districts…" : "Select your district"}
            </option>
            {districtOptions.map((district) => (
              <option key={district.slug} value={district.slug}>
                {district.name}
              </option>
            ))}
          </select>
        </div>

        {error && <ErrorBanner error={error} title="Could not create your account" />}

        <button
          type="submit"
          disabled={pending || !valid}
          className="h-10 w-full rounded-md bg-primary text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {pending ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-xs text-muted-foreground">
        Prefer to verify by phone instead?{" "}
        <Link to="/auth/phone" className="text-primary underline-offset-2 hover:underline">
          Use a one-time code
        </Link>
        .
      </p>
    </div>
  );
}
