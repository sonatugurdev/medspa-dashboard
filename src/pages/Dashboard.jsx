import { useState, useEffect, useCallback } from "react";
import { useAuth, apiClient } from "../lib/auth";
import PatientList from "../components/PatientList";
import SessionDetail from "../components/SessionDetail";
import OverviewPanel from "../components/OverviewPanel";
import ProgressPage from "../components/ProgressPage";
import SettingsPage from "../components/SettingsPage";
import IntegrationsPage from "../components/IntegrationsPage";
import MessagesPage from "../components/MessagesPage";
import GlowaMarketingPage from "../components/GlowaMarketingPage";
import PatientsPage from "../components/PatientsPage";
import PatientJourneyPage from "../components/PatientJourneyPage";

export default function Dashboard({ onUnauth }) {
  const { token, logout } = useAuth();
  const client = apiClient(token);

  const [screen, setScreen] = useState("overview"); // "overview" | "patients" | "journey" | "patient" | "session" | "progress" | "settings" | "messages" | "integrations" | "marketing"
  const [patients, setPatients] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedContact, setSelectedContact] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);
  const [sessionDetail, setSessionDetail] = useState(null);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [loadingSession, setLoadingSession] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [pendingMessageContact, setPendingMessageContact] = useState(null);
  const [journeyReturnScreen, setJourneyReturnScreen] = useState("overview");

  const fetchPatients = useCallback(async () => {
    setLoadingPatients(true);
    try {
      const data = await client.get("/api/dashboard/patients");
      setPatients(data.patients || []);
    } catch (e) {
      if (e.message === "UNAUTHORIZED") { logout(); onUnauth(); }
      else setError("Failed to load patients");
    }
    setLoadingPatients(false);
  }, [token]);

  const fetchContacts = useCallback(async () => {
    try {
      const data = await client.get("/api/dashboard/messages/contacts");
      setContacts(Array.isArray(data) ? data : []);
    } catch (e) {
      if (e.message === "UNAUTHORIZED") { logout(); onUnauth(); }
      // Non-fatal otherwise — the Home page's consult-request section just degrades to empty.
    }
  }, [token]);

  const fetchSession = useCallback(async (sessionId) => {
    setLoadingSession(true);
    setSessionDetail(null);
    try {
      const data = await client.get(`/api/dashboard/sessions/${sessionId}`);
      setSessionDetail(data);
    } catch (e) {
      if (e.message === "UNAUTHORIZED") { logout(); onUnauth(); }
      else setError("Failed to load session");
    }
    setLoadingSession(false);
  }, [token]);

  useEffect(() => { fetchPatients(); }, [fetchPatients]);
  useEffect(() => { fetchContacts(); }, [fetchContacts]);

  const handleSelectPatient = (patient, fromScreen = screen) => {
    if (!patient?.name && !patient?.id) return;
    setSelectedPatient(patient);
    setSelectedContact(null);
    setSelectedSession(null);
    setSessionDetail(null);
    setJourneyReturnScreen(fromScreen === "patients" ? "patients" : fromScreen === "messages" ? "messages" : "overview");
    setScreen("journey");
  };

  const handleOpenProfileFromMessages = ({ patient, contact }) => {
    const matched = patient || patients.find(p => p.id === contact?.patient_id) || null;
    if (matched) {
      handleSelectPatient(matched, "messages");
      setSelectedContact(contact || null);
      return;
    }
    const synthesized = {
      id: contact?.patient_id || contact?.id,
      name: `${contact?.first_name || ""} ${contact?.last_name || ""}`.trim() || "Unknown",
      email: contact?.email,
      phone: contact?.phone,
      contact_stage: contact?.stage,
      source: contact?.source,
    };
    setSelectedPatient(synthesized);
    setSelectedContact(contact || null);
    setSelectedSession(null);
    setSessionDetail(null);
    setJourneyReturnScreen("messages");
    setScreen("journey");
  };

  const handleMessagePatient = (patient) => {
    setPendingMessageContact(patient);
    setSelectedPatient(null);
    setSelectedContact(null);
    setSelectedSession(null);
    setScreen("messages");
  };

  const handleSelectSession = (session) => {
    setSelectedSession(session);
    fetchSession(session.id);
    setScreen("session");
  };

  const handleBack = () => {
    if (screen === "session") {
      setScreen("patient");
      setSelectedSession(null);
      setSessionDetail(null);
    } else if (screen === "patient") {
      setScreen("journey");
    } else if (screen === "journey") {
      setScreen(journeyReturnScreen || "overview");
      if (journeyReturnScreen !== "messages") {
        setSelectedPatient(null);
        setSelectedContact(null);
      }
    } else {
      setScreen("overview");
      setSelectedPatient(null);
      setSelectedContact(null);
    }
  };

  const filteredPatients = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.email || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: "var(--bg)" }}>
      {/* ── Sidebar ── */}
      <aside style={{
        width: 232, flexShrink: 0,
        background: "var(--surface)",
        borderRight: "1px solid var(--border)",
        display: "flex", flexDirection: "column",
        height: "100vh",
        boxShadow: "var(--shadow-soft)",
      }}>
        {/* Logo */}
        <div style={{
          padding: "14px 20px",
          borderBottom: "1px solid var(--border)",
          display: "flex", alignItems: "center", gap: 10,
        }}>
          <img
            src="/logo-icon.png"
            alt=""
            style={{ width: 38, height: 38, objectFit: "contain", flexShrink: 0 }}
          />
          <span style={{ fontSize: 19, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.3px", fontFamily: "var(--font-display)", lineHeight: 1 }}>Glowa AI</span>
        </div>

        {/* Nav */}
        <nav style={{ padding: "12px 10px", flex: 1, overflowY: "auto" }}>
          <SideNavSection label="Practice">
            <NavItem icon={<HomeIcon />} label="Home" active={screen === "overview"} onClick={() => { setScreen("overview"); setSelectedPatient(null); setSelectedContact(null); setSelectedSession(null); }} />
            <NavItem icon={<PatientsIcon />} label="Glowa Contacts" active={["patients", "journey", "patient", "session"].includes(screen)} onClick={() => { setScreen("patients"); setSelectedPatient(null); setSelectedContact(null); setSelectedSession(null); }} badge={patients.length || null} />
            <NavItem
              icon={<MessagesIcon />}
              label="Messages"
              active={screen === "messages"}
              onClick={() => { setScreen("messages"); setSelectedPatient(null); setSelectedContact(null); setSelectedSession(null); }}
            />
            <NavItem icon={<IntegrationsIcon />} label="Integrations" active={screen === "integrations"} onClick={() => { setScreen("integrations"); setSelectedPatient(null); setSelectedContact(null); setSelectedSession(null); }} />
            <NavItem icon={<ProgressIcon />} label="Patient Progress" active={screen === "progress"} onClick={() => { setScreen("progress"); setSelectedPatient(null); setSelectedContact(null); setSelectedSession(null); }} />
            <NavItem icon={<SettingsIcon />} label="Glowa Settings" active={screen === "settings"} onClick={() => { setScreen("settings"); setSelectedPatient(null); setSelectedContact(null); setSelectedSession(null); }} />
          </SideNavSection>

          <SideNavSection label="Grow">
            <NavItem icon={<MarketingIcon />} label="Glowa Marketing" active={screen === "marketing"} onClick={() => { setScreen("marketing"); setSelectedPatient(null); setSelectedContact(null); setSelectedSession(null); }} isNew />
          </SideNavSection>

          {selectedPatient && (
            <SideNavSection label={selectedPatient.name.split(" ")[0]}>
              <NavItem icon={<ProfileIcon />} label="Patient Journey" active={screen === "journey"} onClick={() => { setScreen("journey"); setSelectedSession(null); setSessionDetail(null); }} />
              <NavItem icon={<ProfileIcon />} label="Intake Summary" active={screen === "patient"} onClick={() => { setScreen("patient"); setSelectedSession(null); setSessionDetail(null); }} />
              {selectedPatient.sessions?.map(s => (
                <NavItem
                  key={s.id}
                  icon={<ScanIcon />}
                  label={`Scan ${formatDate(s.created_at)}`}
                  active={selectedSession?.id === s.id}
                  onClick={() => handleSelectSession(s)}
                  indent
                />
              ))}
            </SideNavSection>
          )}
        </nav>

        {/* Bottom */}
        <div style={{ borderTop: "1px solid var(--border)", padding: "14px 16px" }}>
          <button onClick={() => { logout(); onUnauth(); }} style={{
            width: "100%", padding: "7px 10px",
            background: "transparent", border: "1px solid var(--border)",
            borderRadius: 6, fontSize: 12, color: "var(--text-muted)",
            cursor: "pointer", textAlign: "left",
            fontFamily: "var(--font-body)",
          }}>Sign out →</button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Topbar */}
        <header style={{
          height: 56, flexShrink: 0,
          background: "var(--surface-raised)", borderBottom: "1px solid var(--border)",
          display: "flex", alignItems: "center", padding: "0 24px",
          gap: 16,
        }}>
          {screen !== "overview" && screen !== "journey" && (
            <button onClick={handleBack} style={{
              padding: "5px 10px", borderRadius: 6, fontSize: 12,
              border: "1px solid var(--border)", background: "transparent",
              color: "var(--text-secondary)", cursor: "pointer",
              fontFamily: "var(--font-body)", display: "flex", alignItems: "center", gap: 5,
            }}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M8 2L4 6l4 4" /></svg>
              Back
            </button>
          )}
          <Breadcrumb screen={screen} patient={selectedPatient} session={selectedSession} />
          <div style={{ flex: 1 }} />
          {/* Search — only show on patient list */}
          {screen === "overview" && (
            <div style={{ position: "relative" }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }}>
                <circle cx="6" cy="6" r="4" /><path d="M12 12l-2.5-2.5" />
              </svg>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search patients…"
                style={{
                  padding: "7px 12px 7px 30px", borderRadius: 7,
                  border: "1px solid var(--border)", background: "var(--bg)",
                  fontSize: 13, color: "var(--text-primary)", outline: "none",
                  width: 220, fontFamily: "var(--font-body)",
                }}
              />
            </div>
          )}
        </header>

        {/* Content */}
        <main style={{ flex: 1, overflowY: "auto", padding: "28px 28px 40px" }}>
          {error && (
            <div style={{ background: "var(--red-subtle)", border: "1px solid var(--red)", borderRadius: 8, padding: "12px 16px", marginBottom: 20, fontSize: 13, color: "var(--red)" }}>
              {error}
            </div>
          )}

          {screen === "overview" && (
            <OverviewPanel
              patients={filteredPatients}
              contacts={contacts}
              loading={loadingPatients}
              onSelectPatient={handleSelectPatient}
              onMessagePatient={handleMessagePatient}
              onViewAllPatients={() => { setScreen("patients"); setSelectedPatient(null); setSelectedContact(null); setSelectedSession(null); }}
              search={search}
            />
          )}

          {screen === "patients" && (
            <PatientsPage
              patients={patients}
              loading={loadingPatients}
              onSelectPatient={handleSelectPatient}
              onMessagePatient={handleMessagePatient}
              search={search}
              onSearchChange={setSearch}
            />
          )}

          {screen === "journey" && selectedPatient && (
            <PatientJourneyPage
              patient={selectedPatient}
              contact={selectedContact}
              onBack={handleBack}
              onMessagePatient={handleMessagePatient}
              onViewIntake={selectedPatient.id ? () => setScreen("patient") : undefined}
              onUnauth={() => { logout(); onUnauth(); }}
            />
          )}

          {screen === "patient" && selectedPatient && (
            <PatientList
              patient={selectedPatient}
              onSelectSession={handleSelectSession}
              selectedSessionId={selectedSession?.id}
            />
          )}

          {screen === "session" && (
            <SessionDetail
              session={selectedSession}
              detail={sessionDetail}
              loading={loadingSession}
            />
          )}
          {screen === "messages" && (
            <MessagesPage
              onUnauth={() => { logout(); onUnauth(); }}
              initialPatientToOpen={pendingMessageContact}
              onInitialPatientHandled={() => setPendingMessageContact(null)}
              patients={patients}
              onOpenProfile={handleOpenProfileFromMessages}
            />
          )}
          {screen === "progress" && (
            <ProgressPage />
          )}
          {screen === "settings" && (
            <SettingsPage onUnauth={() => { logout(); onUnauth(); }} />
          )}
          {screen === "integrations" && (
            <IntegrationsPage onUnauth={() => { logout(); onUnauth(); }} />
          )}
          {screen === "marketing" && (
            <GlowaMarketingPage />
          )}
        </main>
      </div>
    </div>
  );
}

// ── Sub-components ──

function SideNavSection({ label, children }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{
        fontSize: 9.5, fontWeight: 700, textTransform: "uppercase",
        letterSpacing: "0.09em", color: "var(--text-muted)",
        padding: "0 10px 6px",
      }}>{label}</div>
      {children}
    </div>
  );
}

function NavItem({ icon, label, active, onClick, badge, indent, isNew, comingSoon }) {
  return (
    <button
      onClick={comingSoon ? undefined : onClick}
      disabled={comingSoon}
      style={{
        width: "100%", display: "flex", alignItems: "center", gap: 9,
        padding: `7px ${indent ? "8px 7px 28px" : "10px 10px 10px"}`,
        borderRadius: 7, border: "none", cursor: comingSoon ? "not-allowed" : "pointer",
        background: active ? "var(--teal-subtle)" : "transparent",
        color: active ? "var(--teal)" : "var(--text-secondary)",
        fontSize: 13, fontWeight: active ? 600 : 400,
        fontFamily: "var(--font-body)",
        textAlign: "left", transition: "all 0.12s",
        marginBottom: 1,
        opacity: comingSoon ? 0.55 : 1,
      }}
    >
      <span style={{ flexShrink: 0, opacity: active ? 1 : 0.6 }}>{icon}</span>
      <span style={{ flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{label}</span>
      {badge && (
        <span style={{
          fontSize: 10, fontWeight: 700,
          background: "var(--teal-subtle)", color: "var(--teal)",
          borderRadius: 10, padding: "1px 6px",
        }}>{badge}</span>
      )}
      {comingSoon && (
        <span style={{
          fontSize: 9, fontWeight: 700, letterSpacing: "0.05em",
          background: "transparent", color: "var(--text-muted)",
          border: "1px solid var(--border)", borderRadius: 4, padding: "2px 8px",
          textTransform: "uppercase", whiteSpace: "nowrap", flexShrink: 0,
        }}>Soon</span>
      )}
      {isNew && !badge && !comingSoon && (
        <span style={{
          fontSize: 9, fontWeight: 700, letterSpacing: "0.06em",
          background: "var(--teal)", color: "#fff",
          borderRadius: 4, padding: "2px 5px", textTransform: "uppercase",
        }}>New</span>
      )}
    </button>
  );
}

function Breadcrumb({ screen, patient, session }) {
  const parts = screen === "overview" ? ["Home"]
    : screen === "settings" ? ["Glowa Settings"]
      : screen === "progress" ? ["Patient Progress"]
        : screen === "integrations" ? ["Integrations"]
          : screen === "messages" ? ["Messages"]
            : screen === "marketing" ? ["Grow", "Glowa Marketing"]
              : screen === "journey" ? ["Patient Journey"]
                : ["Glowa Contacts"];
  if (patient && !["settings", "progress", "integrations", "overview", "marketing"].includes(screen)) parts.push(patient.name);
  if (session && screen === "session") parts.push(`Scan · ${formatDate(session.created_at)}`);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-muted)" }}>
      {parts.map((p, i) => (
        <span key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {i > 0 && <span style={{ opacity: 0.4 }}>/</span>}
          <span style={{ color: i === parts.length - 1 ? "var(--text-primary)" : "var(--text-muted)", fontWeight: i === parts.length - 1 ? 600 : 400 }}>{p}</span>
        </span>
      ))}
    </div>
  );
}

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// Icons
const HomeIcon = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 6l5.5-4.5L13 6v7a1 1 0 01-1 1H3a1 1 0 01-1-1V6z" />
    <path d="M5.5 14V8.5h4V14" />
  </svg>
);
const PatientsIcon = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="5" cy="4.5" r="2.5" />
    <path d="M1 13c0-2.5 1.8-4 4-4s4 1.5 4 4" />
    <circle cx="11" cy="5" r="2" />
    <path d="M14 13c0-2 1-3 0-3" />
  </svg>
);
const ProfileIcon = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="1" width="11" height="13" rx="2" />
    <path d="M5 5h5M5 8h3" />
  </svg>
);
const ScanIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
    <rect x="1" y="1" width="11" height="11" rx="2" />
    <path d="M4 6.5h5M6.5 4v5" />
  </svg>
);

const ProgressIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="1.5,10 4.5,6 7,8 11.5,3" />
    <path d="M9.5 3h2v2" />
  </svg>
);

const SettingsIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="6.5" cy="6.5" r="1.8" />
    <path d="M6.5 1v1.2M6.5 10.8V12M1 6.5h1.2M10.8 6.5H12M2.7 2.7l.85.85M9.45 9.45l.85.85M2.7 10.3l.85-.85M9.45 3.55l.85-.85" />
  </svg>
);

const IntegrationsIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 1.5v3M9 1.5v3" />
    <path d="M2 4.5h9v2a3 3 0 01-3 3H5a3 3 0 01-3-3v-2z" />
    <path d="M6.5 9.5v2" />
  </svg>
);

const MessagesIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1.5 3.5a1.5 1.5 0 011.5-1.5h7a1.5 1.5 0 011.5 1.5v5a1.5 1.5 0 01-1.5 1.5H5l-2.5 2v-2H3a1.5 1.5 0 01-1.5-1.5v-5z"/>
  </svg>
);

const MarketingIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6.5 2l1.1 2.7L10.5 5l-2.6 2.5 0.7 3.5L6.5 9.5 4.4 11l0.7-3.5L2.5 5l2.9-.3z" />
  </svg>
);