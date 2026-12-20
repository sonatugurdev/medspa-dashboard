import { firstNameOf } from "./scores";

export function clinicianFromSession(user, profile, demoClinic) {
  if (demoClinic) {
    return {
      displayName: demoClinic.clinicianName,
      shortName: demoClinic.clinicianShort,
      firstName: demoClinic.firstName,
      title: demoClinic.clinicianTitle,
      initials: demoClinic.clinicianInitials,
      clinicName: demoClinic.name,
    };
  }

  const meta = user?.user_metadata || {};
  const rawName =
    meta.full_name ||
    meta.name ||
    profile?.practitioner_name ||
    profile?.full_name ||
    profile?.name ||
    "";
  const emailLocal = String(user?.email || "").split("@")[0] || "";
  const displayName = rawName.trim() || titleCase(emailLocal.replace(/[._-]+/g, " ")) || "Clinician";
  const shortName = displayName.startsWith("Dr")
    ? displayName
    : displayName.split(/\s+/).length > 1
      ? `Dr. ${displayName.split(/\s+/).slice(-1)[0]}`
      : displayName;
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("") || "CL";

  return {
    displayName,
    shortName,
    firstName: firstNameOf(displayName.replace(/^Dr\.?\s+/i, "")),
    title: meta.title || profile?.role || "Clinician",
    initials,
    clinicName: profile?.practice_name || profile?.clinic_name || "Your clinic",
  };
}

export function escalationPrefill(patientFirstName, clinicianShort) {
  return `Hi ${patientFirstName}, ${clinicianShort} here —`;
}

function titleCase(value) {
  return String(value || "")
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
