import { appointmentLabel, formatShortDate, formatTimelineTime } from "../lib/patientJourney";

export function SectionEyebrow({ children }) {
  return (
    <div style={{
      fontSize: 10.5, fontWeight: 700, textTransform: "uppercase",
      letterSpacing: "0.1em", color: "var(--text-muted)", marginBottom: 8,
    }}>{children}</div>
  );
}

export function SoftCard({ children, style }) {
  return (
    <div style={{
      background: "var(--surface-raised)",
      border: "1px solid var(--border)",
      borderRadius: 16,
      boxShadow: "var(--shadow-soft)",
      ...style,
    }}>{children}</div>
  );
}

export function MindfulChips({ items, empty = "No personal notes yet." }) {
  if (!items?.length) {
    return <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{empty}</div>;
  }
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
      {items.map(item => (
        <span key={item} style={{
          fontSize: 11.5, fontWeight: 600, padding: "5px 10px", borderRadius: 999,
          background: "var(--accent-subtle)", color: "var(--accent-dark)",
          border: "1px solid var(--champagne)",
        }}>{item}</span>
      ))}
    </div>
  );
}

export function ScanSnapshot({ scan, compact }) {
  const score = scan?.score;
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: compact ? "auto 1fr" : "72px 1fr",
      gap: 12, alignItems: "center",
      padding: compact ? "10px 12px" : "14px 16px",
      background: "var(--bg)",
      border: "1px solid var(--border)",
      borderRadius: 14,
    }}>
      <div style={{
        width: compact ? 44 : 64, height: compact ? 44 : 64, borderRadius: "50%",
        border: `2px solid ${scoreColor(score)}`,
        background: "var(--surface-raised)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "var(--font-display)", fontSize: compact ? 14 : 20,
        color: scoreColor(score),
      }}>
        {score != null ? Number(score).toFixed(1) : "—"}
      </div>
      <div>
        <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text-primary)" }}>
          {scan?.top_concern || "No scan on file yet"}
        </div>
        <div style={{ fontSize: 11.5, color: "var(--text-muted)", marginTop: 3, lineHeight: 1.45 }}>
          {scan?.skin_age != null && <span>Skin age {scan.skin_age}</span>}
          {scan?.skin_age != null && scan?.scanned_at && <span> · </span>}
          {scan?.scanned_at && <span>Scanned {formatShortDate(scan.scanned_at)}</span>}
          {!scan?.scanned_at && scan?.score == null && <span>Waiting for the first analysis</span>}
        </div>
      </div>
    </div>
  );
}

export function AppointmentRow({ status, nextAt }) {
  const label = appointmentLabel(status, nextAt);
  const tone = status === "consult_booked" || status === "booked"
    ? { bg: "var(--sage-subtle)", color: "var(--sage)", border: "#c9d9cf" }
    : status === "consult_requested" || status === "requested"
      ? { bg: "var(--accent-subtle)", color: "var(--accent-dark)", border: "var(--champagne)" }
      : { bg: "var(--bg)", color: "var(--text-secondary)", border: "var(--border)" };
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10,
      padding: "10px 12px", borderRadius: 12,
      background: tone.bg, border: `1px solid ${tone.border}`,
    }}>
      <div style={{ fontSize: 12.5, fontWeight: 600, color: tone.color }}>{label}</div>
      {nextAt && (
        <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>{formatShortDate(nextAt)}</div>
      )}
    </div>
  );
}

export function StageRail({ stages }) {
  const steps = [
    { id: "scan", label: "Scan", done: stages?.hasScan },
    { id: "chat", label: "Chat", done: stages?.hasChat },
    { id: "consult", label: "Consult", done: stages?.hasConsult },
    { id: "follow_up", label: "Follow-up", done: stages?.hasFollowUp },
  ];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 0, padding: "4px 0 8px" }}>
      {steps.map((step, i) => (
        <div key={step.id} style={{ display: "flex", alignItems: "center", flex: i < steps.length - 1 ? 1 : "none" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, minWidth: 64 }}>
            <div style={{
              width: 28, height: 28, borderRadius: "50%",
              background: step.done ? "var(--accent)" : "var(--surface-raised)",
              color: step.done ? "#fff" : "var(--text-muted)",
              border: `1px solid ${step.done ? "var(--accent)" : "var(--border)"}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 11, fontWeight: 700,
            }}>{i + 1}</div>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: step.done ? "var(--text-primary)" : "var(--text-muted)" }}>{step.label}</div>
          </div>
          {i < steps.length - 1 && (
            <div style={{
              flex: 1, height: 1, margin: "0 6px 18px",
              background: steps[i + 1].done || step.done ? "var(--champagne)" : "var(--border)",
            }} />
          )}
        </div>
      ))}
    </div>
  );
}

export function JourneyTimeline({ items, compact, empty = "No journey events yet." }) {
  if (!items?.length) {
    return <div style={{ fontSize: 12, color: "var(--text-muted)", padding: compact ? "4px 0" : "12px 0" }}>{empty}</div>;
  }
  const visible = compact ? items.slice(-6) : items;
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {visible.map((item, i) => (
        <div key={item.id || i} style={{ display: "grid", gridTemplateColumns: "16px 1fr", gap: 10 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{
              width: 9, height: 9, borderRadius: "50%", marginTop: 5,
              background: typeColor(item.type),
              boxShadow: "0 0 0 3px var(--surface-raised)",
            }} />
            {i < visible.length - 1 && <div style={{ width: 1, flex: 1, background: "var(--border)", minHeight: compact ? 18 : 28 }} />}
          </div>
          <div style={{ paddingBottom: compact ? 10 : 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
              <div style={{ fontSize: compact ? 12 : 13, fontWeight: 600, color: "var(--text-primary)" }}>{item.title}</div>
              <div style={{ fontSize: 10.5, color: "var(--text-muted)", whiteSpace: "nowrap" }}>{formatTimelineTime(item.timestamp)}</div>
            </div>
            {item.summary && (
              <div style={{
                fontSize: compact ? 11.5 : 12.5, color: "var(--text-secondary)",
                marginTop: 3, lineHeight: 1.45,
                display: "-webkit-box", WebkitLineClamp: compact ? 2 : 4, WebkitBoxOrient: "vertical", overflow: "hidden",
              }}>{item.summary}</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function typeColor(type) {
  if (type === "scan") return "var(--accent)";
  if (type === "booking") return "var(--sage)";
  if (type === "reminder") return "var(--amber)";
  if (type === "note") return "var(--text-secondary)";
  return "#C4A484";
}

function scoreColor(score) {
  if (score == null) return "var(--text-muted)";
  if (score >= 7.5) return "var(--sage)";
  if (score >= 5.5) return "var(--accent)";
  if (score >= 4) return "var(--amber)";
  return "var(--red)";
}
