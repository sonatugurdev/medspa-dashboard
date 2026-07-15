// Severity convention shared with the intake app (medspa-intake-frontend
// src/screens/ScoreRevealScreen.jsx SEVERITY_CONFIG). Keep these two maps in
// sync if either app's convention changes.
const SEVERITY_CONFIG = {
  none: { label: "Excellent", color: "#2D8B4E" },
  minimal: { label: "Excellent", color: "#2D8B4E" },
  good: { label: "Excellent", color: "#2D8B4E" },
  excellent: { label: "Excellent", color: "#2D8B4E" },
  mild: { label: "Mild", color: "#3B8B8A" },
  low: { label: "Mild", color: "#3B8B8A" },
  moderate: { label: "Moderate", color: "#D4930D" },
  medium: { label: "Moderate", color: "#D4930D" },
  significant: { label: "Moderate", color: "#D4930D" },
  severe: { label: "Concern", color: "#C43E3E" },
  high: { label: "Concern", color: "#C43E3E" },
};

const RANK_BY_LABEL = { Concern: 3, Moderate: 2, Mild: 1, Excellent: 0 };

export function getSeverityConfig(severity) {
  if (!severity) return null;
  return SEVERITY_CONFIG[String(severity).toLowerCase()] || null;
}

// Unspecified/unrecognized severity sorts below every recognized tier, including "none".
export function severityRank(severity) {
  const config = getSeverityConfig(severity);
  return config ? RANK_BY_LABEL[config.label] : -1;
}

export default function SeverityBadge({ severity }) {
  const config = getSeverityConfig(severity);
  if (!config) return null;
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, color: config.color,
      background: `${config.color}18`, padding: "3px 9px",
      borderRadius: 20, whiteSpace: "nowrap", flexShrink: 0,
      fontFamily: "var(--font-body)",
    }}>{config.label}</span>
  );
}
