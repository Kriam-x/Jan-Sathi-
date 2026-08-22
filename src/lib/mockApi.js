/**
 * Offline fallback for the Civic Tracker API.
 *
 * When a request cannot reach the backend, `apiRequest` hands the path here.
 * Routes resolve against an in-memory clone of the demo dataset, so votes and
 * admin actions still behave like real mutations for the rest of the session.
 * Returns `undefined` for any path this layer does not implement, letting the
 * caller surface the original network error.
 */
import {
  MOCK_DISTRICTS,
  MOCK_ENTRIES,
  MOCK_REPRESENTATIVES,
  MOCK_SCRAPE_JOBS,
  MOCK_USER,
  MOCK_VOTES,
} from "./mockData";

const clone = (value) => JSON.parse(JSON.stringify(value));

const store = {
  districts: clone(MOCK_DISTRICTS),
  entries: clone(MOCK_ENTRIES),
  votes: clone(MOCK_VOTES),
  scrapeJobs: clone(MOCK_SCRAPE_JOBS),
  representatives: clone(MOCK_REPRESENTATIVES),
};

// Seed "my vote" on entries the demo user already voted on.
for (const vote of store.votes) {
  const entry = store.entries.find((e) => e.id === vote.entryId);
  if (entry) entry.myVote = vote.choice;
}


/* ---------------------------------------------------------------- demo flag */

let demoMode = false;
const listeners = new Set();

export function isDemoMode() {
  return demoMode;
}

export function subscribeDemoMode(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function enableDemoMode() {
  if (demoMode) return;
  demoMode = true;
  for (const listener of listeners) listener(true);
}

/* -------------------------------------------------------------------- utils */

function withDistrictName(entry) {
  const district = store.districts.find((d) => d.slug === entry.district);
  return { ...entry, districtName: entry.districtName ?? district?.name ?? entry.district };
}

function voteEntry(id, choice) {
  const entry = store.entries.find((e) => String(e.id) === String(id));
  if (!entry) return null;

  const tally = { fulfilled: 0, not_fulfilled: 0, unsure: 0, ...(entry.tally ?? {}) };
  const previous = entry.myVote ?? null;
  if (previous && tally[previous] > 0) tally[previous] -= 1;

  const next = previous === choice ? null : choice;
  if (next) tally[next] = (tally[next] ?? 0) + 1;

  entry.tally = tally;
  entry.myVote = next;

  store.votes = store.votes.filter((v) => String(v.entryId) !== String(entry.id));
  if (next) {
    store.votes.unshift({
      id: `v-${Date.now()}`,
      entryId: entry.id,
      choice: next,
      createdAt: new Date().toISOString(),
    });
  }

  return { tally, myVote: next };
}

/* ------------------------------------------------------------------- router */

/**
 * @returns the mock payload, or `undefined` when the path is not mocked.
 */
export function resolveMockRequest(path, { method = "GET", body } = {}) {
  const [rawPath, rawQuery = ""] = path.split("?");
  const segments = rawPath.replace(/^\/+|\/+$/g, "").split("/");
  const query = new URLSearchParams(rawQuery);
  const verb = method.toUpperCase();

  // GET /districts, GET /districts/:slug
  if (segments[0] === "districts") {
    if (segments.length === 1) return clone(store.districts);
    const district = store.districts.find((d) => d.slug === segments[1]);
    if (!district) return undefined;
    const entries = store.entries.filter((e) => e.district === district.slug);
    return { ...clone(district), entryCount: entries.length };
  }

  // GET /entries, GET /entries/:id, POST /entries/:id/vote
  if (segments[0] === "entries") {
    if (segments.length === 1 && verb === "GET") {
      const district = query.get("district");
      const category = query.get("category");
      const entries = store.entries
        .filter((e) => (district ? e.district === district : true))
        .filter((e) => (category && category !== "all" ? e.category === category : true))
        .map(withDistrictName);
      return clone(entries);
    }

    if (segments.length === 2 && verb === "GET") {
      const entry = store.entries.find((e) => String(e.id) === segments[1]);
      return entry ? clone(withDistrictName(entry)) : undefined;
    }

    if (segments.length === 3 && segments[2] === "vote" && verb === "POST") {
      const result = voteEntry(segments[1], body?.choice);
      return result ? clone(result) : undefined;
    }
  }

  // GET /votes/me
  if (segments[0] === "votes" && segments[1] === "me") {
    const votes = store.votes.map((vote) => {
      const entry = store.entries.find((e) => String(e.id) === String(vote.entryId));
      return { ...vote, entry: entry ? { id: entry.id, title: entry.title } : null };
    });
    return clone(votes);
  }

  // Admin queue
  if (segments[0] === "admin" && segments[1] === "scrape-jobs") {
    if (segments.length === 2) return clone(store.scrapeJobs);
    if (segments.length === 4 && verb === "POST") {
      const [, , id, action] = segments;
      const job = store.scrapeJobs.find((j) => String(j.id) === id);
      if (!job) return undefined;

      if (action === "reject") {
        store.scrapeJobs = store.scrapeJobs.filter((j) => j.id !== job.id);
        return { ok: true, status: "rejected" };
      }

      if (action === "publish") {
        store.scrapeJobs = store.scrapeJobs.filter((j) => j.id !== job.id);
        store.entries.unshift({
          id: `e-${Date.now()}`,
          district: body?.district ?? job.extracted?.district ?? "pune-city",
          category: body?.category ?? job.extracted?.category ?? "other",
          status: "in_progress",
          title: body?.title ?? job.extracted?.title ?? "Untitled entry",
          summary: body?.summary ?? job.extracted?.summary ?? "",
          detail: body?.summary ?? job.extracted?.summary ?? "",
          promisedAt: new Date().toISOString(),
          sourceUrl: body?.sourceUrl ?? job.url,
          sourceName: "Published from review queue",
          tally: { fulfilled: 0, not_fulfilled: 0, unsure: 0 },
        });
        return { ok: true, status: "published" };
      }

      if (action === "approve") {
        Object.assign(job, body ?? {}, { status: "approved" });
        return { ok: true, status: "approved" };
      }
    }
  }

  // Auth: any 6-digit code is accepted in demo mode.
  if (segments[0] === "auth" && verb === "POST") {
    if (segments[1] === "request-otp") return { ok: true, demo: true };
    if (segments[1] === "verify-otp") {
      if (!/^\d{6}$/.test(String(body?.code ?? ""))) return undefined;
      return {
        token: "demo-session-token",
        user: { ...clone(MOCK_USER), phone: body?.phone ?? MOCK_USER.phone },
      };
    }

    // Password signup / login — no OTP step in demo mode.
    if (segments[1] === "signup" || segments[1] === "login") {
      const email = String(body?.email ?? "").trim();
      const password = String(body?.password ?? "");
      if (!email.includes("@") || password.length < 6) return undefined;
      const district = body?.district ?? store.districts[0]?.slug ?? null;
      return {
        token: "demo-session-token",
        user: {
          id: `u-${email}`,
          name: body?.name ?? email.split("@")[0],
          email,
          district,
          role: MOCK_USER.role,
          verified: true,
          demo: true,
        },
      };
    }
  }


  // POST /users/me/district
  if (segments[0] === "users" && segments[1] === "me" && segments[2] === "district") {
    return { ok: true, district: body?.district ?? null };
  }

  return undefined;
}

/**
 * Called by `apiRequest` when the network is unreachable. Flips the app into
 * demo mode on the first successful fallback.
 */
export function mockFallback(path, options) {
  const payload = resolveMockRequest(path, options);
  if (payload === undefined) return undefined;
  enableDemoMode();
  return payload;
}
