import { concernBarsFromCategories, initialsFor, toScore100 } from "../lib/scores";
import { formatTime, relativeStamp } from "../lib/format";

const BOOKED = new Set(["consult_booked"]);
const FOLLOW = new Set(["converted", "follow_up", "retention", "active", "dormant"]);

export function stageFromLive({ contactStage, contactType, consultRequestedAt, sessionCount }) {
  if (BOOKED.has(contactStage)) return "booked";
  if (FOLLOW.has(contactStage)) return "followup";
  if (contactType === "patient" && (sessionCount || 0) > 1) return "followup";
  if (consultRequestedAt) return "nurturing";
  return "nurturing";
}

export function mapLivePeople({ patients = [], contacts = [], conversations = [] }) {
  const contactsByPatient = new Map();
  const contactsByEmail = new Map();
  contacts.forEach((c) => {
    if (c.patient_id) contactsByPatient.set(c.patient_id, c);
    if (c.email) contactsByEmail.set(String(c.email).toLowerCase(), c);
  });

  const convosByContact = new Map();
  conversations.forEach((conv) => {
    const contactId = conv.contact?.id;
    if (contactId) convosByContact.set(contactId, conv);
  });

  const people = [];
  const seenContactIds = new Set();

  patients.forEach((patient) => {
    const contact =
      contactsByPatient.get(patient.id) ||
      (patient.email ? contactsByEmail.get(String(patient.email).toLowerCase()) : null);
    if (contact?.id) seenContactIds.add(contact.id);
    const conversation = contact ? convosByContact.get(contact.id) : null;
    people.push(personFromPatient(patient, contact, conversation));
  });

  contacts.forEach((contact) => {
    if (seenContactIds.has(contact.id)) return;
    if (contact.patient_id && patients.some((p) => p.id === contact.patient_id)) return;
    people.push(personFromContact(contact, convosByContact.get(contact.id)));
  });

  return people;
}

function personFromPatient(patient, contact, conversation) {
  const name = patient.name || contactName(contact) || "Unknown";
  const lastAt = conversation?.last_message_at || patient.last_session_at || patient.consult_requested_at || contact?.updated_at || contact?.created_at;
  const needsClinic = Boolean(
    (conversation?.unread_count > 0 && conversation?.last_message_direction === "inbound") ||
    patient.consult_requested_at && !BOOKED.has(contact?.stage) && !FOLLOW.has(contact?.stage)
  );
  const stage = stageFromLive({
    contactStage: contact?.stage || patient.contact_stage,
    contactType: contact?.contact_type || "patient",
    consultRequestedAt: patient.consult_requested_at,
    sessionCount: patient.session_count || patient.sessions?.length,
  });
  const score = toScore100(patient.latest_score);
  return basePerson({
    id: `patient-${patient.id}`,
    patientId: patient.id,
    contactId: contact?.id || null,
    conversationId: conversation?.id || null,
    name,
    email: patient.email || contact?.email || "",
    phone: patient.phone || contact?.phone || "",
    stage,
    score,
    hook: patient.top_concern || conversation?.last_message_preview || "In conversation with Glowa",
    lastAt,
    needsClinic,
    reason: needsClinic
      ? (patient.consult_requested_at ? "Requested consult · needs clinic" : "Needs provider answer")
      : null,
    first: (patient.session_count || patient.sessions?.length || 0) <= 1,
    unread: (conversation?.unread_count || 0) > 0,
    reply: conversation?.last_message_direction === "inbound",
    since: patient.created_at ? `Patient since ${new Date(patient.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })}` : "Glowa contact",
    photo: patient.photo_url || patient.avatar_url || null,
    sessions: patient.sessions || [],
    age: patient.age || null,
    topConcern: patient.top_concern || null,
    source: "patient",
  });
}

function personFromContact(contact, conversation) {
  const name = contactName(contact) || "Unknown";
  const lastAt = conversation?.last_message_at || contact.updated_at || contact.created_at;
  const needsClinic = Boolean(conversation?.unread_count > 0 && conversation?.last_message_direction === "inbound");
  const stage = stageFromLive({
    contactStage: contact.stage,
    contactType: contact.contact_type,
    consultRequestedAt: null,
    sessionCount: 0,
  });
  return basePerson({
    id: `contact-${contact.id}`,
    patientId: contact.patient_id || null,
    contactId: contact.id,
    conversationId: conversation?.id || null,
    name,
    email: contact.email || "",
    phone: contact.phone || "",
    stage,
    score: null,
    hook: conversation?.last_message_preview || "New conversation with Glowa",
    lastAt,
    needsClinic,
    reason: needsClinic ? "Needs provider answer" : null,
    first: contact.contact_type !== "patient",
    unread: (conversation?.unread_count || 0) > 0,
    reply: conversation?.last_message_direction === "inbound",
    since: contact.created_at ? `Since ${new Date(contact.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}` : "Glowa contact",
    photo: null,
    sessions: [],
    age: null,
    topConcern: null,
    source: "contact",
  });
}

function basePerson(fields) {
  const lastAt = fields.lastAt;
  return {
    ...fields,
    initials: initialsFor(fields.name),
    noScan: fields.score == null,
    event: null,
    eventLabel: null,
    when: lastAt ? relativeStamp(lastAt) : "",
    acts: lastAt
      ? [{
          day: dayKey(lastAt),
          iso: isoDate(lastAt),
          stage: fields.stage,
          time: formatTime(lastAt) || relativeStamp(lastAt),
          sort: new Date(lastAt).getTime(),
          reason: fields.reason,
          needsClinic: fields.needsClinic,
        }]
      : [],
    thread: [],
    timeline: [],
    mindful: [],
    mindfulSrc: [],
    concerns7: [],
    opening: "",
    notes: "",
    suggest: [],
    routine: null,
    referralRow: null,
    mb: { title: "No appointment on file", sub: "Read-only from clinic records", none: true },
    skinAge: null,
    ageRange: fields.age ? String(fields.age) : null,
    scanned: null,
  };
}

export function applySessionDetail(person, detail) {
  if (!detail) return person;
  const analysis = detail.analysis || {};
  const score = toScore100(analysis.skin_score ?? person.score);
  const photos = detail.photos || [];
  const frontal = photos.find((p) => (p.photo_type || p.angle) === "frontal" || p.photo_type === "frontal_neutral") || photos[0];
  const photo = frontal?.signed_url || frontal?.url || person.photo;
  const concerns7 = concernBarsFromCategories(analysis.categories || analysis.cv_scores, score);
  const scanned = detail.session?.created_at
    ? new Date(detail.session.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : person.scanned;
  const mindful = [];
  if (detail.session?.biggest_concern) mindful.push({ t: detail.session.biggest_concern, src: "Glowa" });
  if (detail.session?.goals_text) mindful.push({ t: detail.session.goals_text, src: "Glowa" });
  if (analysis.headline_summary) mindful.push({ t: analysis.headline_summary, src: "Glowa" });

  return {
    ...person,
    score,
    noScan: score == null,
    photo,
    concerns7,
    scanned,
    skinAge: analysis.skin_age || person.skinAge,
    ageRange: detail.patient?.age ? String(detail.patient.age) : person.ageRange,
    mindfulSrc: mindful.length ? mindful : person.mindfulSrc,
    opening: person.opening || (analysis.headline_summary
      ? `${person.name.split(" ")[0]}, thanks for coming in. ${analysis.headline_summary}`
      : ""),
    timeline: person.timeline.length
      ? person.timeline
      : [{
          k: "scan",
          t: score != null ? "AI Skin Scan completed" : "Intake recorded",
          w: scanned || "—",
          b: analysis.headline_summary || (score != null ? `Score ${score}` : "No score yet"),
        }],
  };
}

export function applyConversationDetail(person, detail, clinicianShort) {
  if (!detail) return person;
  const messages = detail.messages || [];
  const thread = messages.map((m) => mapMessage(m));
  const lastInbound = [...messages].reverse().find((m) => m.direction === "inbound");
  const escalated = messages.some((m) => isEscalation(m));
  const needsClinic = Boolean(detail.unread_count > 0 || (lastInbound && escalated) || person.needsClinic);
  const first = person.name.split(" ")[0];
  const suggest = [];
  if (needsClinic) {
    suggest.push(`Hi ${first}, ${clinicianShort} here — thanks for your patience. I wanted to follow up personally.`);
  }
  return {
    ...person,
    thread,
    conversationId: detail.id,
    unread: (detail.unread_count || 0) > 0,
    reply: detail.last_message_direction === "inbound" || lastInbound != null,
    needsClinic,
    reason: needsClinic ? (person.reason || "Needs provider answer") : null,
    suggest: suggest.length ? suggest : person.suggest,
    hook: person.hook || detail.last_message_preview || person.hook,
  };
}

function mapMessage(m) {
  if (m.voice || m.channel === "voice" || m.message_type === "voice") {
    return {
      voice: true,
      dir: m.direction === "outbound" ? "Outbound call · Glowa Voice" : "Inbound call · Glowa Voice",
      dur: m.duration_seconds || m.duration || 0,
      time: formatTime(m.created_at),
      summary: m.body || m.summary || "Voice call",
      transcript: Array.isArray(m.transcript) ? m.transcript : [],
      audioUrl: m.audio_url || m.recording_url || null,
    };
  }
  const from =
    m.direction === "inbound" ? "patient"
      : m.sender_type === "ai" || m.sender === "glowa" || m.is_ai ? "glowa"
        : "staff";
  return {
    from,
    text: m.body || "",
    time: formatTime(m.created_at),
  };
}

function isEscalation(m) {
  const text = String(m.body || "").toLowerCase();
  return text.includes("check with") || text.includes("get right back") || text.includes("pass it to");
}

function contactName(contact) {
  if (!contact) return "";
  return `${contact.first_name || ""} ${contact.last_name || ""}`.trim();
}

function isoDate(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

function dayKey(value) {
  return isoDate(value);
}

export function liveResultsFromPeople(people) {
  const scans = people.filter((p) => p.score != null).length;
  const chats = people.filter((p) => (p.thread && p.thread.length) || p.conversationId).length;
  const booked = people.filter((p) => p.stage === "booked").length;
  const follow = people.filter((p) => p.stage === "followup").length;
  const rate = scans ? `${((booked / scans) * 100).toFixed(1)}%` : "—";
  return {
    scans,
    chats,
    scanBooked: booked,
    rate,
    consults: booked,
    chat: booked,
    voice: 0,
    missed: null,
    reviews: null,
    gifted: null,
    friendsBooked: null,
    outbound: null,
    pickup: null,
    rebook: follow,
    replyRate: null,
    winbacks: null,
    routines: null,
    friendScans: null,
    referred: null,
    rev: null,
    revSub: "Live clinic totals from Glowa records",
  };
}
