// Patient Memory & Journey — live endpoints with graceful synthesis
// when /journey or /memory are not deployed yet.

const MEMORY_PREFIX = "glowa.patientMemory.";

export function memoryStorageKey(patientId) {
  return `${MEMORY_PREFIX}${patientId}`;
}

export function readLocalMemory(patientId) {
  if (!patientId || typeof localStorage === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(memoryStorageKey(patientId)) || "{}") || {};
  } catch {
    return {};
  }
}

export function writeLocalMemory(patientId, patch) {
  if (!patientId || typeof localStorage === "undefined") return { ...patch };
  const next = { ...readLocalMemory(patientId), ...patch, updated_at: new Date().toISOString() };
  try {
    localStorage.setItem(memoryStorageKey(patientId), JSON.stringify(next));
  } catch {
    // Ignore quota / private-mode failures; the in-memory UI still updates.
  }
  return next;
}

export function patientDisplayName(patient, contact) {
  if (patient?.name) return patient.name;
  const fromContact = `${contact?.first_name || ""} ${contact?.last_name || ""}`.trim();
  return fromContact || "Unknown";
}

export function resolvePatientId(patient, contact) {
  return patient?.id || contact?.patient_id || null;
}

function asArray(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === "string") {
    return value.split(/[,;|]/).map(s => s.trim()).filter(Boolean);
  }
  return [];
}

function uniqueStrings(list) {
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const label = String(item || "").trim();
    if (!label) continue;
    const key = label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(label);
  }
  return out;
}

function httpStatus(error) {
  const match = String(error?.message || "").match(/HTTP (\d+)/);
  return match ? Number(match[1]) : null;
}

function isMissingEndpoint(error) {
  const status = httpStatus(error);
  return status === 404 || status === 405 || status === 501;
}

export function appointmentLabel(status, nextAt) {
  const normalized = String(status || "").toLowerCase();
  if (normalized === "consult_booked" || normalized === "booked" || normalized === "upcoming") {
    return nextAt ? `Booked · ${formatShortDate(nextAt)}` : "Consult booked";
  }
  if (normalized === "consult_requested" || normalized === "requested") return "Consult requested";
  if (normalized === "converted" || normalized === "completed") return "Consult completed";
  if (normalized === "follow_up") return "Follow-up due";
  if (nextAt) return `Upcoming · ${formatShortDate(nextAt)}`;
  return "No consult on the calendar";
}

export function formatShortDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function formatTimelineTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) +
    " · " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function inferAppointmentStatus(patient, contact, memory) {
  if (memory?.appointment_status) return memory.appointment_status;
  const stage = contact?.stage || patient?.contact_stage || "";
  if (stage === "consult_booked") return "consult_booked";
  if (stage === "converted") return "converted";
  if (stage === "consult_requested" || patient?.consult_requested_at) return "consult_requested";
  if (stage === "follow_up") return "follow_up";
  return "none";
}

function inferStageFlags({ patient, contact, messages, latestScan }) {
  const sessions = patient?.sessions || [];
  const hasScan = Boolean(latestScan?.score != null || latestScan?.scanned_at || sessions.length || patient?.latest_score != null);
  const hasChat = Boolean((messages && messages.length) || patient?.last_session_at);
  const stage = contact?.stage || patient?.contact_stage || "";
  const hasConsult = Boolean(
    patient?.consult_requested_at ||
    ["consult_requested", "consult_booked", "converted"].includes(stage)
  );
  const hasFollowUp = ["follow_up", "retention", "converted", "active"].includes(stage) || sessions.length > 1;
  return { hasScan, hasChat, hasConsult, hasFollowUp };
}

function goalsFromSources(patient, progress, memory) {
  const fromMemory = asArray(memory?.goals);
  if (fromMemory.length) return fromMemory;
  const fromPatient = asArray(patient?.goals || patient?.primary_goals);
  if (fromPatient.length) return fromPatient;
  const sessionGoals = asArray(patient?.sessions?.[0]?.goals_summary);
  if (sessionGoals.length) return sessionGoals;
  const progressGoals = asArray(progress?.goals || progress?.skin_profile?.goals);
  if (progressGoals.length) return progressGoals;
  if (patient?.top_concern) return [patient.top_concern];
  return [];
}

function anxietiesFromSources(patient, progress, memory, messages) {
  const fromMemory = asArray(memory?.anxieties);
  if (fromMemory.length) return fromMemory;
  const flags = asArray(patient?.medical_flags);
  const allergies = progress?.allergies_lifestyle?.known_allergies || {};
  const activeAllergies = Object.entries(allergies).filter(([, v]) => v).map(([k]) => k.replace(/_/g, " "));
  const fromChat = [];
  const inbound = (messages || []).filter(m => m.direction === "inbound").map(m => String(m.body || "").toLowerCase()).join(" ");
  if (/nervous|anxious|worried|scared|hesitant/.test(inbound)) fromChat.push("Feeling hesitant");
  if (/downtime|recover/.test(inbound)) fromChat.push("Asking about downtime");
  if (/overdone|natural|frozen/.test(inbound)) fromChat.push("Wants natural-looking results");
  if (/first time|never (had|tried)|new to/.test(inbound)) fromChat.push("First-timer");
  return uniqueStrings([...flags, ...activeAllergies, ...fromChat]);
}

function mindfulFromSources({ patient, contact, memory, anxieties, firstTimer }) {
  const chips = [];
  chips.push(...asArray(memory?.mindful_of));
  if (firstTimer) chips.push("First-timer");
  if (memory?.upcoming_event) chips.push(memory.upcoming_event);
  chips.push(...anxieties);
  if (contact?.stage === "consult_requested" || patient?.consult_requested_at) chips.push("Wants a consult");
  return uniqueStrings(chips).slice(0, 8);
}

function latestScanFromSources(patient, progress, scan) {
  if (scan && (scan.score != null || scan.top_concern || scan.scanned_at)) {
    return {
      score: scan.score ?? patient?.latest_score ?? null,
      top_concern: scan.top_concern || patient?.top_concern || null,
      skin_age: scan.skin_age ?? progress?.skin_age ?? patient?.skin_age ?? null,
      concerns: asArray(scan.concerns),
      scanned_at: scan.scanned_at || patient?.last_session_at || null,
      summary: scan.summary || null,
    };
  }
  return {
    score: patient?.latest_score ?? progress?.latest_score ?? null,
    top_concern: patient?.top_concern || progress?.top_concern || null,
    skin_age: progress?.skin_age ?? patient?.skin_age ?? null,
    concerns: asArray(progress?.concerns).map(c => c.concern_name || c.name || c).filter(Boolean),
    scanned_at: patient?.last_session_at || progress?.last_session_at || null,
    summary: progress?.headline_summary || null,
  };
}

function synthesizeTimeline({ patient, contact, messages, latestScan, memory }) {
  const events = [];
  const sessions = patient?.sessions || [];

  sessions.forEach((session, index) => {
    events.push({
      id: `scan-${session.id || index}`,
      type: "scan",
      stage: "scan",
      title: index === 0 ? "Skin scan completed" : `Follow-up scan ${index + 1}`,
      summary: session.goals_summary || latestScan?.summary || (patient?.top_concern ? `Top concern: ${patient.top_concern}` : "Intake scan on file"),
      timestamp: session.created_at || patient?.last_session_at,
      metadata: { session_id: session.id, score: session.skin_score ?? patient?.latest_score },
    });
  });

  if (!sessions.length && (latestScan?.scanned_at || patient?.latest_score != null)) {
    events.push({
      id: "scan-latest",
      type: "scan",
      stage: "scan",
      title: "Skin scan completed",
      summary: latestScan?.summary || (latestScan?.top_concern ? `Top concern: ${latestScan.top_concern}` : "Latest analysis on file"),
      timestamp: latestScan?.scanned_at || patient?.last_session_at,
      metadata: { score: latestScan?.score },
    });
  }

  (messages || []).forEach((message) => {
    const outbound = message.direction === "outbound";
    const automated = Boolean(message.sent_by_ai || message.is_automated || message.metadata?.automated);
    events.push({
      id: `msg-${message.id}`,
      type: automated ? "reminder" : (message.channel === "email" ? "email" : "sms"),
      stage: outbound ? "chat" : "chat",
      title: automated
        ? "Automated reminder"
        : outbound
          ? `You sent a ${message.channel === "email" ? "email" : "text"}`
          : `${patientDisplayName(patient, contact).split(" ")[0]} replied`,
      summary: message.body || message.subject || "",
      timestamp: message.created_at,
      metadata: { channel: message.channel, direction: message.direction, status: message.status },
    });
  });

  if (patient?.consult_requested_at) {
    events.push({
      id: "consult-requested",
      type: "booking",
      stage: "consult",
      title: "Consult requested",
      summary: "Asked to book a consultation after intake.",
      timestamp: patient.consult_requested_at,
      metadata: {},
    });
  } else if (["consult_requested", "consult_booked"].includes(contact?.stage)) {
    events.push({
      id: "consult-stage",
      type: "booking",
      stage: "consult",
      title: contact.stage === "consult_booked" ? "Consult booked" : "Consult requested",
      summary: "Pipeline stage updated by the practice.",
      timestamp: contact.created_at || patient?.created_at,
      metadata: { stage: contact.stage },
    });
  }

  if (memory?.provider_notes) {
    events.push({
      id: "note-provider",
      type: "note",
      stage: "follow_up",
      title: "Provider note",
      summary: memory.provider_notes,
      timestamp: memory.updated_at || new Date().toISOString(),
      metadata: {},
    });
  }

  return events
    .filter(e => e.timestamp)
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
}

function suggestedOpening({ name, latestScan, memory, anxieties, firstTimer }) {
  if (memory?.suggested_opening_line) return memory.suggested_opening_line;
  const first = (name || "there").split(" ")[0];
  const concern = latestScan?.top_concern;
  if (anxieties[0] && concern) {
    return `${first}, I read that ${concern.toLowerCase()} is on your mind — and I also want to be careful around ${String(anxieties[0]).toLowerCase()}. We'll go at your pace.`;
  }
  if (firstTimer && concern) {
    return `${first}, welcome in. Your scan highlighted ${concern.toLowerCase()}, and since this is your first visit we'll keep today calm and unhurried.`;
  }
  if (concern) {
    return `${first}, I looked at your latest scan — ${concern.toLowerCase()} stood out, and I'd love to hear what you're hoping to change.`;
  }
  return `${first}, thank you for coming in. I'd love to hear what would make this visit feel worthwhile for you.`;
}

export function normalizeJourney(raw, extras = {}) {
  const patient = { ...(extras.patient || {}), ...(raw?.patient || {}) };
  const contact = extras.contact || null;
  const memoryIn = { ...(raw?.memory || {}), ...readLocalMemory(resolvePatientId(patient, contact) || extras.patientId) };
  const latestScan = latestScanFromSources(patient, extras.progress, raw?.latest_scan);
  const sessionCount = Array.isArray(patient.sessions)
    ? patient.sessions.length
    : (patient.session_count ?? null);
  const firstTimer = memoryIn.first_timer ?? (sessionCount == null ? false : sessionCount <= 1);
  const anxieties = anxietiesFromSources(patient, extras.progress, memoryIn, extras.messages);
  const goals = goalsFromSources(patient, extras.progress, memoryIn);
  const appointmentStatus = inferAppointmentStatus(patient, contact, memoryIn);
  const name = patientDisplayName(patient, contact);
  const memory = {
    mindful_of: mindfulFromSources({ patient, contact, memory: memoryIn, anxieties, firstTimer }),
    goals,
    anxieties,
    first_timer: Boolean(firstTimer),
    upcoming_event: memoryIn.upcoming_event || null,
    suggested_opening_line: suggestedOpening({ name, latestScan, memory: memoryIn, anxieties, firstTimer }),
    provider_notes: memoryIn.provider_notes || "",
    appointment_status: appointmentStatus,
    next_appointment_at: memoryIn.next_appointment_at || patient.next_appointment_at || null,
  };
  const timeline = Array.isArray(raw?.timeline) && raw.timeline.length
    ? [...raw.timeline].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
    : synthesizeTimeline({ patient, contact, messages: extras.messages, latestScan, memory });

  return {
    patient: {
      id: resolvePatientId(patient, contact),
      name,
      email: patient.email || contact?.email || null,
      phone: patient.phone || contact?.phone || null,
      age: patient.age || null,
      source: patient.source || contact?.source || null,
      contact_stage: contact?.stage || patient.contact_stage || null,
      consult_requested_at: patient.consult_requested_at || null,
      sessions: patient.sessions || [],
    },
    memory,
    latest_scan: latestScan,
    timeline,
    stages: inferStageFlags({ patient, contact, messages: extras.messages, latestScan }),
    source: raw ? "api" : "synthesized",
  };
}

export function synthesizeJourney(extras = {}) {
  return normalizeJourney(null, extras);
}

async function safeGet(client, path) {
  try {
    return await client.get(path);
  } catch (e) {
    if (e.message === "UNAUTHORIZED") throw e;
    return null;
  }
}

async function loadConversationContext(client, extras, patientId) {
  if (extras.messages?.length) {
    return { messages: extras.messages, contact: extras.contact || null };
  }
  const conversations = await safeGet(client, "/api/dashboard/messages/conversations?filter=all");
  const list = Array.isArray(conversations) ? conversations : [];
  const match = list.find(c =>
    (patientId && c.contact?.patient_id === patientId) ||
    (extras.contact?.id && c.contact?.id === extras.contact.id) ||
    (extras.patient?.email && c.contact?.email === extras.patient.email)
  );
  if (!match) return { messages: extras.messages || [], contact: extras.contact || null };
  const detail = await safeGet(client, `/api/dashboard/messages/conversations/${match.id}`);
  return {
    messages: detail?.messages || [],
    contact: detail?.contact || match.contact || extras.contact || null,
  };
}

export async function loadPatientJourney(client, extras = {}) {
  const patientId = extras.patientId || resolvePatientId(extras.patient, extras.contact);
  let progress = extras.progress || null;
  if (!progress && patientId) {
    progress = await safeGet(client, `/api/dashboard/patients/${patientId}/progress`);
  }

  if (patientId) {
    try {
      const data = await client.get(`/api/dashboard/patients/${patientId}/journey`);
      return normalizeJourney(data, { ...extras, patientId, progress });
    } catch (e) {
      if (e.message === "UNAUTHORIZED") throw e;
      if (!isMissingEndpoint(e) && httpStatus(e) && httpStatus(e) < 500) {
        // 4xx other than missing-endpoint still falls back so the UI never crashes.
      }
    }
  }

  const conversation = await loadConversationContext(client, extras, patientId);
  return synthesizeJourney({
    ...extras,
    patientId,
    progress,
    messages: conversation.messages,
    contact: conversation.contact || extras.contact,
  });
}

export async function savePatientMemory(client, patientId, patch) {
  const local = writeLocalMemory(patientId, patch);
  if (!patientId) return { memory: local, persisted: "local" };
  try {
    const data = await client.patch(`/api/dashboard/patients/${patientId}/memory`, patch);
    const merged = { ...local, ...(data?.memory || data || {}), ...patch };
    writeLocalMemory(patientId, merged);
    return { memory: merged, persisted: "server" };
  } catch (e) {
    if (e.message === "UNAUTHORIZED") throw e;
    return { memory: local, persisted: "local" };
  }
}

export function buildAiSuggestPayload({ conversationId, contact, journey }) {
  const memory = journey?.memory || {};
  const latestScan = journey?.latest_scan || {};
  return {
    conversation_id: conversationId,
    patient_id: contact?.patient_id || journey?.patient?.id || null,
    memory: {
      mindful_of: memory.mindful_of || [],
      goals: memory.goals || [],
      anxieties: memory.anxieties || [],
      first_timer: Boolean(memory.first_timer),
      upcoming_event: memory.upcoming_event || null,
      suggested_opening_line: memory.suggested_opening_line || null,
      provider_notes: memory.provider_notes || "",
      appointment_status: memory.appointment_status || null,
      next_appointment_at: memory.next_appointment_at || null,
    },
    latest_scan: {
      score: latestScan.score ?? null,
      top_concern: latestScan.top_concern || null,
      skin_age: latestScan.skin_age ?? null,
      concerns: latestScan.concerns || [],
      scanned_at: latestScan.scanned_at || null,
      summary: latestScan.summary || null,
    },
    journey_context: {
      timeline_preview: (journey?.timeline || []).slice(-6).map(item => ({
        type: item.type,
        title: item.title,
        summary: item.summary,
        timestamp: item.timestamp,
      })),
    },
  };
}

export function localAiSuggestions({ contact, journey }) {
  const first = contact?.first_name || journey?.patient?.name?.split(" ")[0] || "there";
  const concern = journey?.latest_scan?.top_concern;
  const hesitation = (journey?.memory?.anxieties || [])[0] || (journey?.memory?.mindful_of || [])[0];
  const opening = journey?.memory?.suggested_opening_line;
  const appointment = appointmentLabel(journey?.memory?.appointment_status, journey?.memory?.next_appointment_at);
  const suggestions = [];
  if (opening) suggestions.push(opening);
  if (concern) {
    suggestions.push(`Hi ${first}, your latest scan highlighted ${concern.toLowerCase()}. I can walk you through a gentle plan whenever you're ready.`);
  }
  if (hesitation) {
    suggestions.push(`Hi ${first}, I want this to feel comfortable — especially around ${String(hesitation).toLowerCase()}. Happy to answer anything before we book.`);
  }
  suggestions.push(`Hi ${first}, ${appointment === "No consult on the calendar" ? "would a short consult this week be helpful?" : `just checking in on your ${appointment.toLowerCase()}.`}`);
  return uniqueStrings(suggestions).slice(0, 3);
}
