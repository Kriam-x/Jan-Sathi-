export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export function formatCurrency(value, currency = "INR") {
  if (value === null || value === undefined || value === "") return "—";
  const amount = Number(value);
  if (Number.isNaN(amount)) return String(value);
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function maskPhone(phone) {
  if (!phone) return "—";
  const digits = String(phone).replace(/\D/g, "");
  if (digits.length < 4) return "••••";
  return `••• ••• ${digits.slice(-4)}`;
}

export const VOTE_LABELS = {
  fulfilled: "Fulfilled",
  not_fulfilled: "Not fulfilled",
  unsure: "Unsure",
};

export function titleCase(value) {
  if (!value) return "";
  if (typeof value === "object") {
    value = value.name || value.title || value.code || value.slug || "";
  }
  return String(value)
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function isSameDistrict(userDistrict, entry) {
  if (!userDistrict || !entry) return false;

  const normalize = (v) => {
    if (!v) return [];
    if (typeof v === "object") {
      return [v._id, v.id, v.slug, v.code, v.name]
        .filter(Boolean)
        .map((s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, ""));
    }
    return [String(v).toLowerCase().replace(/[^a-z0-9]/g, "")];
  };

  const userKeys = normalize(userDistrict);
  const entryKeys = [
    ...normalize(entry.district),
    ...normalize(entry.districtSlug),
    ...normalize(entry.districtName),
  ];

  return userKeys.some((k) => k && entryKeys.includes(k));
}
