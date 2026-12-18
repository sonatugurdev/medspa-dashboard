import { useEffect, useState } from "react";
import { loadPatientJourney } from "../lib/patientJourney";
import {
  AppointmentRow,
  JourneyTimeline,
  MindfulChips,
  ScanSnapshot,
  SectionEyebrow,
} from "./journeyUi";

const LEAD_STAGES = [
  { value: "nurturing", label: "Nurturing" },
  { value: "consult_requested", label: "Consult Requested" },
  { value: "consult_booked", label: "Consult Booked" },
  { value: "converted", label: "Converted" },
];
const PATIENT_STAGES = [
  { value: "active", label: "Active" },
  { value: "follow_up", label: "Follow-up" },
  { value: "retention", label: "Retention" },
  { value: "dormant", label: "Dormant" },
];

export default function PatientMemoryPanel({
  contact,
  messages,
  patient,
  client,
  onContactUpdated,
  onUnauth,
  onOpenProfile,
  onJourneyLoaded,
}) {
  const [journey, setJourney] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState({ first_name: "", last_name: "" });

  useEffect(() => {
    let cancelled = false;
    loadPatientJourney(client, {
      patientId: contact.patient_id || patient?.id,
      patient,
      contact,
      messages,
    }).then(data => {
      if (cancelled) return;
      setJourney(data);
      onJourneyLoaded?.(data);
    }).catch(e => {
      if (e.message === "UNAUTHORIZED") onUnauth?.();
    });
    return () => { cancelled = true; };
  }, [contact.id, messages?.length]);

  useEffect(() => {
    setEditingName(false);
    setDetailsOpen(false);
    setNameDraft({ first_name: contact.first_name || "", last_name: contact.last_name || "" });
  }, [contact.id]);

  const updateStage = async (newStage) => {
    try {
      const updated = await client.patch(`/api/dashboard/messages/contacts/${contact.id}`, { stage: newStage });
      onContactUpdated(updated);
    } catch (e) {
      if (e.message === "UNAUTHORIZED") onUnauth();
    }
  };

  const saveName = async () => {
    setEditingName(false);
    const trimmed = {
      first_name: nameDraft.first_name.trim(),
      last_name: nameDraft.last_name.trim(),
    };
    if (trimmed.first_name === (contact.first_name || "") && trimmed.last_name === (contact.last_name || "")) return;
    try {
      const updated = await client.patch(`/api/dashboard/messages/contacts/${contact.id}`, trimmed);
      onContactUpdated(updated);
    } catch (e) {
      if (e.message === "UNAUTHORIZED") onUnauth();
    }
  };

  const isPatient = contact.contact_type === "patient";
  const stages = isPatient ? PATIENT_STAGES : LEAD_STAGES;
  const name = `${contact.first_name || ""} ${contact.last_name || ""}`.trim() || "Unknown";

  return (
    <div style={{ overflowY: "auto", padding: "18px 16px 24px" }}>
      <SectionEyebrow>Patient Memory & Journey</SectionEyebrow>

      {editingName ? (
        <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
          <input autoFocus value={nameDraft.first_name} onChange={e => setNameDraft(d => ({ ...d, first_name: e.target.value }))} onBlur={saveName} onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") setEditingName(false); }} placeholder="First name" style={nameInput} />
          <input value={nameDraft.last_name} onChange={e => setNameDraft(d => ({ ...d, last_name: e.target.value }))} onBlur={saveName} onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") setEditingName(false); }} placeholder="Last name" style={nameInput} />
        </div>
      ) : (
        <div onClick={() => setEditingName(true)} title="Click to edit name" style={{
          fontSize: 20, fontWeight: 400, color: "var(--text-primary)",
          fontFamily: "var(--font-display)", marginBottom: 12, cursor: "pointer",
        }}>{name}</div>
      )}

      <SectionEyebrow>Skin scan snapshot</SectionEyebrow>
      <div style={{ marginBottom: 14 }}>
        <ScanSnapshot scan={journey?.latest_scan} compact />
      </div>

      <SectionEyebrow>Mindful of</SectionEyebrow>
      <div style={{ marginBottom: 14 }}>
        <MindfulChips items={journey?.memory?.mindful_of} />
      </div>

      <SectionEyebrow>Appointment</SectionEyebrow>
      <div style={{ marginBottom: 14 }}>
        <AppointmentRow status={journey?.memory?.appointment_status} nextAt={journey?.memory?.next_appointment_at} />
      </div>

      <SectionEyebrow>Journey</SectionEyebrow>
      <div style={{ marginBottom: 14 }}>
        <JourneyTimeline items={journey?.timeline} compact />
      </div>

      <button
        onClick={() => onOpenProfile?.({ patient, contact, journey })}
        style={{
          width: "100%", padding: "10px 12px", borderRadius: 12, marginBottom: 12,
          border: "none", background: "var(--accent)", color: "#fff",
          fontSize: 12.5, fontWeight: 600, cursor: "pointer", fontFamily: "var(--font-body)",
        }}
      >
        Open full profile
      </button>

      <button
        onClick={() => setDetailsOpen(v => !v)}
        style={{
          width: "100%", padding: "8px 10px", borderRadius: 10,
          border: "1px solid var(--border)", background: "var(--bg)",
          color: "var(--text-secondary)", fontSize: 12, fontWeight: 600,
          cursor: "pointer", fontFamily: "var(--font-body)", textAlign: "left",
        }}
      >
        {detailsOpen ? "Hide contact details" : "Contact, stage & consent"}
      </button>

      {detailsOpen && (
        <div style={{ marginTop: 12 }}>
          <InfoRow label="Phone" value={contact.phone || "—"} />
          <InfoRow label="Email" value={contact.email || "—"} />
          <InfoRow label="Source" value={contact.source || "—"} />
          <InfoRow label="Created" value={formatTimestamp(contact.created_at)} />

          <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.09em", color: "var(--text-muted)", marginTop: 14, marginBottom: 6 }}>Stage</div>
          <select
            value={contact.stage}
            onChange={e => updateStage(e.target.value)}
            style={{
              width: "100%", padding: "7px 10px", borderRadius: 8,
              border: "1px solid var(--border)", background: "var(--bg)",
              fontSize: 12.5, color: "var(--text-primary)",
              fontFamily: "var(--font-body)", outline: "none", marginBottom: 12,
            }}
          >
            {stages.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>

          <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.09em", color: "var(--text-muted)", marginBottom: 6 }}>Consent</div>
          <ConsentRow label="SMS" granted={contact.sms_consent} />
          <ConsentRow label="Email" granted={contact.email_consent} />
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div style={{ display: "flex", padding: "5px 0", fontSize: 12 }}>
      <div style={{ width: 70, color: "var(--text-muted)" }}>{label}</div>
      <div style={{ flex: 1, color: "var(--text-primary)", wordBreak: "break-word" }}>{value}</div>
    </div>
  );
}

function ConsentRow({ label, granted }) {
  return (
    <div style={{ display: "flex", alignItems: "center", padding: "4px 0", fontSize: 12 }}>
      <div style={{ flex: 1, color: "var(--text-secondary)" }}>{label}</div>
      <span style={{
        fontSize: 10.5, fontWeight: 600, padding: "2px 8px", borderRadius: 999,
        color: granted ? "var(--sage)" : "var(--text-muted)",
        background: granted ? "var(--sage-subtle)" : "var(--bg)",
        border: "1px solid " + (granted ? "#c9d9cf" : "var(--border)"),
      }}>{granted ? "Granted" : "Not granted"}</span>
    </div>
  );
}

function formatTimestamp(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  const today = new Date();
  const isToday = d.toDateString() === today.toDateString();
  if (isToday) return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

const nameInput = {
  width: "50%", padding: "5px 8px", borderRadius: 8, fontSize: 14, fontWeight: 600,
  border: "1px solid var(--accent)", background: "var(--bg)",
  color: "var(--text-primary)", fontFamily: "var(--font-display)", outline: "none",
};
