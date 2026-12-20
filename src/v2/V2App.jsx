import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth, apiClient } from "../lib/auth";
import { isV2DemoUser, readDataMode, writeDataMode } from "./allowlist";
import {
  DEMO_CLINIC,
  DEMO_DAYS,
  DEMO_PATIENTS,
  DEMO_RESULTS,
  DEMO_RESULT_DELTAS,
  DEMO_WINS,
} from "./data/demoPatients";
import { applyConversationDetail, applySessionDetail, liveResultsFromPeople, mapLivePeople } from "./data/live";
import { clinicianFromSession } from "./lib/clinician";
import { formatDayLabel, formatPhrase, greetingForHour, startOfDay } from "./lib/format";
import PatientFlow from "./components/PatientFlow";
import MessagesView from "./components/MessagesView";
import PatientProfile from "./components/PatientProfile";
import ResultsView from "./components/ResultsView";
import { BellIcon, SparkIcon } from "./components/Icons";
import "./v2.css";

function latestAct(person) {
  return person?.acts?.[person.acts.length - 1] || null;
}

function withJourneyFlags(person) {
  const act = latestAct(person);
  return {
    ...person,
    needsClinic: Boolean(person.needsClinic || act?.needsClinic),
    reason: person.reason || act?.reason || null,
    stage: act?.stage || person.stage,
  };
}

function cloneDemoPeople() {
  return DEMO_PATIENTS.map((p) => withJourneyFlags({
    ...p,
    thread: (p.thread || []).map((m) => ({ ...m })),
    acts: (p.acts || []).map((a) => ({ ...a })),
    mindfulSrc: (p.mindfulSrc || []).map((m) => ({ ...m })),
  }));
}

function liveDays() {
  const days = [];
  for (let i = 2; i >= 0; i -= 1) {
    const d = startOfDay(new Date(Date.now() - i * 86400000));
    days.push({
      key: d.toISOString().slice(0, 10),
      iso: d.toISOString().slice(0, 10),
      label: formatDayLabel(d),
      phrase: formatPhrase(d),
      short: i === 0 ? "Today" : i === 1 ? "Yesterday" : d.toLocaleDateString("en-US", { weekday: "short" }),
    });
  }
  return days;
}

export default function V2App({ user, profile, onSwitchToV1, forceDemo = false }) {
  const { token, logout } = useAuth();
  const client = useMemo(() => apiClient(token), [token]);
  const startInDemo = forceDemo || isV2DemoUser(user) || Boolean(profile?.showcase) || readDataMode() === "demo";
  const [mode, setMode] = useState(() => (startInDemo ? "demo" : "live"));
  const [screen, setScreen] = useState("flow");
  const [people, setPeople] = useState(() => (startInDemo ? cloneDemoPeople() : []));
  const [loading, setLoading] = useState(!startInDemo);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [dayIdx, setDayIdx] = useState(2);
  const [range7, setRange7] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const [profileId, setProfileId] = useState(null);
  const [profileFrom, setProfileFrom] = useState("flow");
  const [notes, setNotes] = useState({});
  const [period, setPeriod] = useState("month");

  const clinician = useMemo(
    () => clinicianFromSession(user, profile, mode === "demo" ? DEMO_CLINIC : null),
    [user, profile, mode],
  );
  const days = mode === "demo" ? DEMO_DAYS : liveDays();
  const peopleById = useMemo(() => Object.fromEntries(people.map((p) => [p.id, p])), [people]);
  const needsCount = people.filter((p) => p.needsClinic || p.acts?.[p.acts.length - 1]?.needsClinic).length;

  const loadLive = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [patientsRes, contactsRes, convosRes] = await Promise.all([
        client.get("/api/dashboard/patients"),
        client.get("/api/dashboard/messages/contacts").catch(() => []),
        client.get("/api/dashboard/messages/conversations?filter=all").catch(() => []),
      ]);
      const mapped = mapLivePeople({
        patients: patientsRes.patients || [],
        contacts: Array.isArray(contactsRes) ? contactsRes : [],
        conversations: Array.isArray(convosRes) ? convosRes : [],
      });
      setPeople(mapped.map(withJourneyFlags));
      setNotes(Object.fromEntries(mapped.map((p) => [p.id, p.notes || ""])));
    } catch (e) {
      if (e.message === "UNAUTHORIZED") logout();
      else setError("Could not load live clinic data. You can still switch to Demo.");
      setPeople([]);
    }
    setLoading(false);
  }, [client, logout]);

  useEffect(() => {
    writeDataMode(mode);
    setDayIdx(2);
    setRange7(false);
    setFilter("all");
    setQuery("");
    setScreen("flow");
    setProfileId(null);
    if (mode === "demo") {
      const demo = cloneDemoPeople();
      setPeople(demo);
      setNotes(Object.fromEntries(demo.map((p) => [p.id, p.notes || ""])));
      setActiveId(demo.find((p) => p.id === "rachel")?.id || demo[0]?.id || null);
      setLoading(false);
      setError("");
    } else {
      loadLive();
    }
  }, [mode, loadLive]);

  const enrichPerson = useCallback(async (person) => {
    if (!person || mode === "demo") return person;
    let next = person;
    if (person.patientId && person.sessions?.[0]?.id) {
      try {
        const detail = await client.get(`/api/dashboard/sessions/${person.sessions[0].id}`);
        next = applySessionDetail(next, detail);
      } catch {
        // Keep the list-level record if session detail is unavailable.
      }
    } else if (person.patientId) {
      try {
        const progress = await client.get(`/api/dashboard/patients/${person.patientId}/progress`);
        const latest = progress?.sessions?.[progress.sessions.length - 1];
        if (latest?.id) {
          const detail = await client.get(`/api/dashboard/sessions/${latest.id}`);
          next = applySessionDetail(next, detail);
        }
      } catch {
        // Progress is optional.
      }
    }
    if (person.conversationId) {
      try {
        const detail = await client.get(`/api/dashboard/messages/conversations/${person.conversationId}`);
        next = applyConversationDetail(next, detail, clinician.shortName);
        if (detail.unread_count > 0) {
          client.post(`/api/dashboard/messages/conversations/${person.conversationId}/read`, {}).catch(() => {});
        }
      } catch {
        // Conversation detail is optional for profile-only records.
      }
    }
    setPeople((prev) => prev.map((p) => (p.id === next.id ? next : p)));
    return next;
  }, [client, mode, clinician.shortName]);

  const openProfile = async (id, from = screen === "messages" ? "messages" : screen === "results" ? "results" : "flow") => {
    setProfileFrom(from);
    setProfileId(id);
    setScreen("profile");
    const person = peopleById[id];
    if (person) await enrichPerson(person);
  };

  const openMessages = async (id) => {
    setActiveId(id);
    setScreen("messages");
    setPeople((prev) => prev.map((p) => (p.id === id ? { ...p, unread: false } : p)));
    const person = peopleById[id];
    if (person) await enrichPerson(person);
  };

  const sendMessage = async (id, text) => {
    const person = peopleById[id];
    if (!person) return;
    const stamp = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    if (mode === "live" && person.conversationId) {
      try {
        await client.post(`/api/dashboard/messages/conversations/${person.conversationId}/messages`, {
          body: text,
          channel: "sms",
        });
      } catch (e) {
        if (e.message === "UNAUTHORIZED") logout();
        else setError("Message could not be sent.");
        return;
      }
    }
    setPeople((prev) => prev.map((p) => {
      if (p.id !== id) return p;
      const acts = (p.acts || []).map((a, i, arr) => (i === arr.length - 1 ? { ...a, needsClinic: false, reason: null } : a));
      return {
        ...p,
        reply: false,
        needsClinic: false,
        reason: null,
        acts,
        thread: [...(p.thread || []), { from: "staff", text, time: stamp }],
      };
    }));
  };

  const saveNote = (id, value) => {
    setNotes((prev) => ({ ...prev, [id]: value }));
    setPeople((prev) => prev.map((p) => {
      if (p.id !== id) return p;
      const mindfulSrc = [...(p.mindfulSrc || [])].filter((m) => !m.fromBox);
      if (value.trim()) mindfulSrc.push({ t: value.trim(), src: clinician.shortName, fromBox: true });
      return { ...p, notes: value, mindfulSrc };
    }));
  };

  const liveResults = liveResultsFromPeople(people);
  const results = mode === "demo" ? DEMO_RESULTS[period] : liveResults;
  const wins = mode === "demo"
    ? DEMO_WINS
    : people.filter((p) => p.stage === "booked").slice(0, 5).map((p) => ({ id: p.id, text: p.hook || "Consult booked", when: p.when || "Recently" }));

  return (
    <div className="glowa-v2">
      <nav className="topnav">
        <div className="brand">
          <div className="mark"><SparkIcon size={16} /></div>
          <div>
            <div className="name">Glowa</div>
            <div className="clinic">{clinician.clinicName}</div>
          </div>
        </div>
        <div className="tabs">
          <button className={`tab${screen === "flow" || (screen === "profile" && profileFrom === "flow") ? " active" : ""}`} onClick={() => { setScreen("flow"); setProfileId(null); }}>Patient Flow</button>
          <button className={`tab${screen === "messages" || (screen === "profile" && profileFrom === "messages") ? " active" : ""}`} onClick={() => { setScreen("messages"); setProfileId(null); }}>
            Messages {needsCount > 0 && <span className="badge">{needsCount}</span>}
          </button>
          <button className={`tab${screen === "results" || (screen === "profile" && profileFrom === "results") ? " active" : ""}`} onClick={() => { setScreen("results"); setProfileId(null); }}>Results</button>
        </div>
        <div className="nav-right">
          <div className="mode-switch" role="group" aria-label="Live or demo data">
            <button type="button" className={mode === "live" ? "on" : ""} onClick={() => setMode("live")}>Live</button>
            <button type="button" className={mode === "demo" ? "on" : ""} onClick={() => setMode("demo")}>Demo</button>
          </div>
          {mode === "demo" && <span className="demo-chip">Demo data</span>}
          <span className="sync"><span className="live" />Synced with Mindbody · read-only</span>
          <button className="nav-ico" type="button" title="Notifications"><BellIcon /></button>
          <div className="me">
            <div className="av">{clinician.initials}</div>
            <div className="who">{clinician.displayName}<small>{clinician.title}</small></div>
          </div>
        </div>
      </nav>

      {error && <div className="banner-error">{error}</div>}

      <div className="v2-main">
        {screen === "flow" && (
          <PatientFlow
            people={people}
            days={days}
            dayIdx={Math.min(dayIdx, days.length - 1)}
            range7={range7}
            filter={filter}
            query={query}
            greeting={mode === "demo" ? "Good afternoon" : greetingForHour()}
            clinicianFirst={clinician.firstName}
            onFilter={setFilter}
            onQuery={setQuery}
            onPrevDay={() => { if (range7) { setRange7(false); setDayIdx(days.length - 1); } else setDayIdx((i) => Math.max(0, i - 1)); }}
            onNextDay={() => { if (range7) { setRange7(false); setDayIdx(days.length - 1); } else setDayIdx((i) => Math.min(days.length - 1, i + 1)); }}
            onToggleRange={() => { setRange7((v) => !v); setDayIdx(days.length - 1); }}
            onOpenProfile={(id) => openProfile(id, "flow")}
            onOpenMessages={openMessages}
            liveEmpty={mode === "live" && !loading && people.length === 0}
          />
        )}
        {screen === "messages" && (
          <MessagesView
            people={people}
            activeId={activeId}
            clinician={clinician}
            onSelect={openMessages}
            onOpenProfile={(id) => openProfile(id, "messages")}
            onSend={sendMessage}
            loading={loading}
          />
        )}
        {screen === "profile" && profileId && peopleById[profileId] && (
          <PatientProfile
            key={profileId}
            person={peopleById[profileId]}
            from={profileFrom}
            notes={notes[profileId] || ""}
            onBack={() => { setScreen(profileFrom); setProfileId(null); }}
            onMessage={openMessages}
            onSaveNote={saveNote}
          />
        )}
        {screen === "results" && (
          <ResultsView
            clinicName={clinician.clinicName}
            period={period}
            onPeriod={setPeriod}
            results={results}
            deltas={mode === "demo" ? DEMO_RESULT_DELTAS[period] : null}
            wins={wins}
            peopleById={peopleById}
            onOpenProfile={(id) => openProfile(id, "results")}
            demo={mode === "demo"}
          />
        )}
      </div>

      <footer className="v2-footer">
        <span>{mode === "demo" ? "Demo data · showcase clinic" : "Live clinic data"}</span>
        <div style={{ display: "flex", gap: 16 }}>
          <button type="button" onClick={onSwitchToV1}>Switch to v1</button>
          <button type="button" onClick={logout}>Sign out</button>
        </div>
      </footer>
    </div>
  );
}
