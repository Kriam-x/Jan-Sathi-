import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Check, X } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { ErrorBanner } from "@/components/common/ErrorBanner";
import { useDistricts } from "@/hooks/useDistricts";
import { SOCIAL_WORK_FIELDS, useRegisterSocialWorker } from "@/hooks/useSocialWorkers";
import { titleCase } from "@/lib/format";

export const Route = createFileRoute("/social-workers/register")({
  head: () => ({
    meta: [
      { title: "Register as a social worker — Civic Tracker" },
      {
        name: "description",
        content:
          "Volunteer to help residents in your districts. Share the fields you work in so neighbours can reach you.",
      },
      { property: "og:title", content: "Register as a social worker — Civic Tracker" },
      {
        property: "og:description",
        content: "List yourself as a social worker for the districts and issues you can help with.",
      },
    ],
  }),
  component: RegisterSocialWorker,
});

const inputClass =
  "mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring";

function RegisterSocialWorker() {
  const navigate = useNavigate();
  const districts = useDistricts();
  const register = useRegisterSocialWorker();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    organisation: "",
    experience: "",
    pastExperience: "",
    about: "",
  });
  const [fields, setFields] = useState([]);
  const [slugs, setSlugs] = useState([]);
  const [districtQuery, setDistrictQuery] = useState("");
  const [districtOpen, setDistrictOpen] = useState(false);

  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));
  const toggle = (list, setList, value) =>
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const districtList = districts.data ?? [];
  const districtMatches = useMemo(() => {
    const term = districtQuery.trim().toLowerCase();
    const matches = term
      ? districtList.filter((d) =>
          `${d.name ?? ""} ${d.slug ?? ""}`.toLowerCase().includes(term),
        )
      : districtList;
    return matches.slice(0, 50);
  }, [districtList, districtQuery]);

  const districtLabel = (slug) => {
    const match = districtList.find((d) => d.slug === slug);
    return match?.name ?? titleCase(slug);
  };

  const canSubmit =
    form.name.trim().length > 1 &&
    /^[+\d][\d\s-]{7,}$/.test(form.phone.trim()) &&
    form.pastExperience.trim().length >= 20 &&
    form.pastExperience.trim().length <= 1000 &&
    fields.length > 0 &&
    slugs.length > 0;

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) return;
    try {
      await register.mutateAsync({ ...form, fields, districts: slugs });
      toast.success("You are listed as a social worker.");
      navigate({ to: "/district/$slug", params: { slug: slugs[0] } });
    } catch {
      toast.error("Registration could not be completed.");
    }
  };

  const chip = (active) =>
    active
      ? "rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
      : "rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <Link to="/map" className="text-sm text-muted-foreground hover:text-foreground">
        ← Back to map
      </Link>

      <h1 className="mt-4 font-display text-3xl tracking-tight text-foreground">
        Register as a social worker
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Your name, phone number and the issues you handle appear on the district pages you select, so
        residents can reach you directly.
      </p>

      {register.isError && (
        <div className="mt-6">
          <ErrorBanner error={register.error} title="Registration failed" />
        </div>
      )}

      <form onSubmit={onSubmit} className="mt-8 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="sw-name" className="text-xs font-medium text-muted-foreground">
              Full name *
            </label>
            <input id="sw-name" required value={form.name} onChange={set("name")} className={inputClass} />
          </div>
          <div>
            <label htmlFor="sw-phone" className="text-xs font-medium text-muted-foreground">
              Phone number *
            </label>
            <input
              id="sw-phone"
              required
              inputMode="tel"
              placeholder="+91 98xxx xxxxx"
              value={form.phone}
              onChange={set("phone")}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="sw-email" className="text-xs font-medium text-muted-foreground">
              Email
            </label>
            <input
              id="sw-email"
              type="email"
              value={form.email}
              onChange={set("email")}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="sw-org" className="text-xs font-medium text-muted-foreground">
              Organisation / collective
            </label>
            <input id="sw-org" value={form.organisation} onChange={set("organisation")} className={inputClass} />
          </div>
          <div>
            <label htmlFor="sw-exp" className="text-xs font-medium text-muted-foreground">
              Years of experience
            </label>
            <input
              id="sw-exp"
              placeholder="e.g. 5 years"
              value={form.experience}
              onChange={set("experience")}
              className={inputClass}
            />
          </div>
        </div>

        <fieldset>
          <legend className="text-xs font-medium text-muted-foreground">
            Fields you can help in *
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {SOCIAL_WORK_FIELDS.map((field) => (
              <button
                key={field}
                type="button"
                onClick={() => toggle(fields, setFields, field)}
                className={chip(fields.includes(field))}
                aria-pressed={fields.includes(field)}
              >
                {titleCase(field)}
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="sw-districts" className="text-xs font-medium text-muted-foreground">
            Districts you can help in *
          </label>

          {slugs.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-2">
              {slugs.map((slug) => (
                <li key={slug}>
                  <button
                    type="button"
                    onClick={() => toggle(slugs, setSlugs, slug)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
                    aria-label={`Remove ${districtLabel(slug)}`}
                  >
                    {districtLabel(slug)}
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="relative mt-2">
            <input
              id="sw-districts"
              value={districtQuery}
              onChange={(event) => setDistrictQuery(event.target.value)}
              onFocus={() => setDistrictOpen(true)}
              onBlur={() => window.setTimeout(() => setDistrictOpen(false), 120)}
              placeholder="Type a district name to search…"
              autoComplete="off"
              role="combobox"
              aria-expanded={districtOpen}
              aria-controls="sw-district-options"
              className={inputClass.replace("mt-1 ", "")}
            />

            {districtOpen && (
              <ul
                id="sw-district-options"
                className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-md border border-border bg-popover p-1 shadow-md"
              >
                {districts.isPending && (
                  <li className="px-3 py-2 text-xs text-muted-foreground">Loading districts…</li>
                )}
                {!districts.isPending && districtMatches.length === 0 && (
                  <li className="px-3 py-2 text-xs text-muted-foreground">
                    No districts match “{districtQuery}”.
                  </li>
                )}
                {districtMatches.map((d) => (
                  <li key={String(d.slug)}>
                    <button
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        toggle(slugs, setSlugs, d.slug);
                        setDistrictQuery("");
                      }}
                      className="flex w-full items-center justify-between rounded-sm px-3 py-2 text-left text-sm text-popover-foreground transition-colors hover:bg-accent"
                    >
                      {d.name ?? titleCase(d.slug)}
                      {slugs.includes(d.slug) && (
                        <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Search and pick as many districts as you cover. {slugs.length} selected.
          </p>
        </div>

        <div>
          <label htmlFor="sw-past" className="text-xs font-medium text-muted-foreground">
            Past experience *
          </label>
          <textarea
            id="sw-past"
            required
            rows={4}
            maxLength={1000}
            value={form.pastExperience}
            onChange={set("pastExperience")}
            placeholder="Work you have already done — campaigns, complaints resolved, organisations you volunteered with…"
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            At least 20 characters so residents know your track record.{" "}
            {form.pastExperience.trim().length}/1000
          </p>
        </div>

        <div>
          <label htmlFor="sw-about" className="text-xs font-medium text-muted-foreground">
            How you can help
          </label>
          <textarea
            id="sw-about"
            rows={4}
            value={form.about}
            onChange={set("about")}
            placeholder="Filing complaints, RTI drafting, ward follow-ups…"
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <button
          type="submit"
          disabled={!canSubmit || register.isPending}
          className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {register.isPending ? "Submitting…" : "Register"}
        </button>
        <p className="text-xs text-muted-foreground">
          By registering you agree to your name, phone number and listed fields being shown publicly.
        </p>
      </form>
    </div>
  );
}
