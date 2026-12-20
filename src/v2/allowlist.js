const PREFER_V1_KEY = "glowa.dashboard.preferV1";
const DATA_MODE_KEY = "glowa.v2.dataMode";

export const DEFAULT_V2_DEMO_EMAILS = ["demov2@gmail.com"];

export const SHOWCASE_PROFILE = {
  practice_slug: "lumen-aesthetics",
  practice_name: "Lumen Aesthetics",
  practitioner_name: "Dr. Elena Ruiz",
  role: "Medical Director, MD",
  showcase: true,
};

export function parseAllowlist(raw = import.meta.env.VITE_V2_DASHBOARD_EMAILS) {
  return String(raw || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function parseDemoEmails(raw = import.meta.env.VITE_V2_DEMO_EMAILS) {
  const fromEnv = String(raw || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  return [...new Set([...DEFAULT_V2_DEMO_EMAILS, ...fromEnv])];
}

export function isV2DemoUser(user) {
  const email = String(user?.email || "").trim().toLowerCase();
  return Boolean(email && parseDemoEmails().includes(email));
}

export function isV2Allowlisted(user) {
  if (!user) return false;
  const email = String(user.email || "").trim().toLowerCase();
  if (email && parseAllowlist().includes(email)) return true;
  if (isV2DemoUser(user)) return true;
  if (user.app_metadata?.dashboard_version === "v2") return true;
  if (user.user_metadata?.dashboard_version === "v2") return true;
  return false;
}

export function showcaseProfileFor() {
  return { ...SHOWCASE_PROFILE };
}

export function readPreferV1() {
  try {
    return localStorage.getItem(PREFER_V1_KEY) === "1";
  } catch {
    return false;
  }
}

export function writePreferV1(preferV1) {
  try {
    if (preferV1) localStorage.setItem(PREFER_V1_KEY, "1");
    else localStorage.removeItem(PREFER_V1_KEY);
  } catch {
    // Ignore storage failures; the in-memory toggle still works for this session.
  }
}

export function readDataMode() {
  try {
    const value = localStorage.getItem(DATA_MODE_KEY);
    return value === "demo" ? "demo" : "live";
  } catch {
    return "live";
  }
}

export function writeDataMode(mode) {
  try {
    localStorage.setItem(DATA_MODE_KEY, mode === "demo" ? "demo" : "live");
  } catch {
    // Ignore storage failures.
  }
}
