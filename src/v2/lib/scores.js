export const SAGE = "#2F7D5B";
export const AMBER = "#C98A2E";
export const TERRA = "#C25934";

export function toScore100(score) {
  if (score == null || Number.isNaN(Number(score))) return null;
  const n = Number(score);
  if (n <= 10) return Math.round(n * 10);
  return Math.round(n);
}

export function scoreColor(score) {
  if (score == null) return "#A39D94";
  if (score >= 80) return SAGE;
  if (score >= 65) return AMBER;
  return TERRA;
}

export function concernBarsFromCategories(categories, overall) {
  if (!categories || typeof categories !== "object") return [];
  const entries = Object.entries(categories)
    .map(([key, value]) => {
      const score = typeof value === "number" ? value : value?.score;
      if (score == null) return null;
      const label = (typeof value === "object" && value?.label) || humanize(key);
      return [label, Math.round(Number(score))];
    })
    .filter(Boolean);
  if (!entries.length) return [];
  if (overall == null) return entries;
  return alignConcernMean(entries, overall);
}

export function alignConcernMean(entries, overall) {
  if (!entries.length) return entries;
  const mean = entries.reduce((sum, [, v]) => sum + v, 0) / entries.length;
  const delta = overall - mean;
  return entries.map(([label, value], i) => {
    const next = Math.max(0, Math.min(100, Math.round(value + delta)));
    return [label, i === entries.length - 1 ? next : next];
  }).map((entry, i, arr) => {
    if (i !== arr.length - 1) return entry;
    const others = arr.slice(0, -1).reduce((sum, [, v]) => sum + v, 0);
    const last = Math.max(0, Math.min(100, Math.round(overall * arr.length - others)));
    return [entry[0], last];
  });
}

function humanize(key) {
  return String(key)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function initialsFor(name) {
  return String(name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "?";
}

export function firstNameOf(name) {
  return String(name || "").trim().split(/\s+/)[0] || "there";
}
