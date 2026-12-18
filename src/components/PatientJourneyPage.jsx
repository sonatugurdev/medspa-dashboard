import { useEffect, useState } from "react";
import { useAuth, apiClient } from "../lib/auth";
import { loadPatientJourney, savePatientMemory } from "../lib/patientJourney";
import {
  AppointmentRow,
  JourneyTimeline,
  MindfulChips,
  ScanSnapshot,
  SectionEyebrow,
  SoftCard,
  StageRail,
} from "./journeyUi";

export default function PatientJourneyPage({
  patient,
  contact,
  onBack,
  onMessagePatient,
  onViewIntake,
  onUnauth,
}) {
  const { token } = useAuth();
  const client = apiClient(token);
  const [journey, setJourney] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveState, setSaveState] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    loadPatientJourney(client, {
      patientId: patient?.id || contact?.patient_id,
      patient,
      contact,
    }).then(data => {
      if (cancelled) return;
      setJourney(data);
      setNotes(data.memory?.provider_notes || "");
      setLoading(false);
    }).catch(e => {
      if (cancelled) return;
      if (e.message === "UNAUTHORIZED") onUnauth?.();
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [patient?.id, contact?.id, token]);

  const handleSaveNotes = async () => {
    const patientId = journey?.patient?.id || patient?.id;
    setSaving(true);
    setSaveState("");
    setJourney(prev => prev ? { ...prev, memory: { ...prev.memory, provider_notes: notes } } : prev);
    try {
      const result = await savePatientMemory(client, patientId, { provider_notes: notes });
      setJourney(prev => prev ? { ...prev, memory: { ...prev.memory, ...result.memory, provider_notes: notes } } : prev);
      setSaveState(result.persisted === "server" ? "Saved" : "Saved on this device");
    } catch (e) {
      if (e.message === "UNAUTHORIZED") onUnauth?.();
      else setSaveState("Could not save just now");
    }
    setSaving(false);
  };

  if (loading && !journey) {
    return (
      <div style={{ padding: 48, textAlign: "center", color: "var(--text-muted)", fontSize: 13 }}>
        Gathering this patient's journey…
      </div>
    );
  }

  const profile = journey?.patient || patient || {};
  const name = profile.name || patient?.name || "Patient";
  const initials = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div style={{ maxWidth: 1180, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 22 }}>
        <button onClick={onBack} style={ghostBtn}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M8 2L4 6l4 4" /></svg>
          Back
        </button>
        <div style={{ display: "flex", gap: 8 }}>
          {onViewIntake && patient?.sessions && (
            <button onClick={onViewIntake} style={ghostBtn}>View intake & scans</button>
          )}
          <button onClick={() => onMessagePatient?.(patient || profile)} style={primaryBtn}>Message Patient</button>
        </div>
      </div>

      <SoftCard style={{ padding: "26px 28px", marginBottom: 20, display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{
          width: 72, height: 72, borderRadius: "50%",
          background: "var(--accent-subtle)", color: "var(--accent-dark)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: "var(--font-display)", fontSize: 26, flexShrink: 0,
        }}>{initials}</div>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 400, letterSpacing: "-0.03em", color: "var(--text-primary)", marginBottom: 6 }}>
            {name}
          </h1>
          <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
            {[profile.age && `Age ${profile.age}`, profile.email, profile.phone].filter(Boolean).join(" · ") || "Patient journey"}
          </div>
        </div>
        <div style={{ minWidth: 220 }}>
          <AppointmentRow status={journey?.memory?.appointment_status} nextAt={journey?.memory?.next_appointment_at} />
        </div>
      </SoftCard>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.15fr) minmax(320px, 0.85fr)", gap: 20, alignItems: "start" }}>
        <SoftCard style={{ padding: "22px 24px 10px" }}>
          <SectionEyebrow>Patient Journey</SectionEyebrow>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 400, marginBottom: 16 }}>Scan → Chat → Consult → Follow-up</h2>
          <StageRail stages={journey?.stages} />
          <div style={{ height: 1, background: "var(--border)", margin: "8px 0 18px" }} />
          <SectionEyebrow>Timeline</SectionEyebrow>
          <JourneyTimeline items={journey?.timeline} />
        </SoftCard>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <SoftCard style={{ padding: "20px 20px 18px" }}>
            <SectionEyebrow>20-Second Pre-Consult Brief</SectionEyebrow>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 400, marginBottom: 16 }}>Before you walk in</h2>

            <SectionEyebrow>Suggested opening line</SectionEyebrow>
            <div style={{
              padding: "14px 16px", borderRadius: 14, marginBottom: 16,
              background: "linear-gradient(180deg, #FBF4EC 0%, #F7EFE6 100%)",
              border: "1px solid var(--champagne)",
              fontFamily: "var(--font-display)", fontSize: 18, lineHeight: 1.4,
              color: "var(--text-primary)",
            }}>
              {journey?.memory?.suggested_opening_line}
            </div>

            <SectionEyebrow>Goals</SectionEyebrow>
            <div style={{ marginBottom: 16 }}>
              <MindfulChips items={journey?.memory?.goals} empty="No goals captured yet." />
            </div>

            <SectionEyebrow>Mindful of</SectionEyebrow>
            <div style={{ marginBottom: 16 }}>
              <MindfulChips items={[
                ...(journey?.memory?.anxieties || []),
                ...(journey?.memory?.mindful_of || []),
              ].filter((item, i, arr) => arr.findIndex(x => x.toLowerCase() === item.toLowerCase()) === i)} />
            </div>

            <SectionEyebrow>Skin scan snapshot</SectionEyebrow>
            <div style={{ marginBottom: 16 }}>
              <ScanSnapshot scan={journey?.latest_scan} />
            </div>

            <SectionEyebrow>Appointment status</SectionEyebrow>
            <div style={{ marginBottom: 16 }}>
              <AppointmentRow status={journey?.memory?.appointment_status} nextAt={journey?.memory?.next_appointment_at} />
            </div>

            <SectionEyebrow>Provider notes</SectionEyebrow>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Add a private note for the consult…"
              rows={5}
              style={{
                width: "100%", padding: "12px 12px", borderRadius: 12,
                border: "1px solid var(--border)", background: "var(--bg)",
                color: "var(--text-primary)", fontSize: 13, lineHeight: 1.5,
                resize: "vertical", outline: "none", fontFamily: "var(--font-body)",
              }}
            />
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10, paddingBottom: 4 }}>
              <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>{saveState}</div>
              <button onClick={handleSaveNotes} disabled={saving} style={primaryBtn}>
                {saving ? "Saving…" : "Save notes"}
              </button>
            </div>
          </SoftCard>
        </div>
      </div>
    </div>
  );
}

const ghostBtn = {
  display: "inline-flex", alignItems: "center", gap: 6,
  padding: "8px 12px", borderRadius: 10, fontSize: 12.5, fontWeight: 600,
  border: "1px solid var(--border)", background: "var(--surface-raised)",
  color: "var(--text-secondary)", cursor: "pointer", fontFamily: "var(--font-body)",
};

const primaryBtn = {
  display: "inline-flex", alignItems: "center", gap: 6,
  padding: "8px 14px", borderRadius: 10, fontSize: 12.5, fontWeight: 600,
  border: "none", background: "var(--accent)", color: "#fff",
  cursor: "pointer", fontFamily: "var(--font-body)",
};
