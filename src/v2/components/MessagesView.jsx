import { useEffect, useMemo, useRef, useState } from "react";
import Avatar from "./Avatar";
import VoiceCard from "./VoiceCard";
import { ScoreRing } from "./ScoreRing";
import { CalIcon, SearchIcon, SendIcon, SparkIcon, StarIcon } from "./Icons";
import { scoreColor } from "../lib/scores";
import { escalationPrefill } from "../lib/clinician";

export default function MessagesView({
  people,
  activeId,
  clinician,
  onSelect,
  onOpenProfile,
  onSend,
  loading,
}) {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const active = people.find((p) => p.id === activeId) || people[0] || null;
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return people
      .filter((p) => {
        if (filter === "unread" && !p.unread) return false;
        if (filter === "reply" && !p.reply) return false;
        if (filter === "needs" && !needsClinicNow(p)) return false;
        if (q && !(`${p.name} ${p.hook || ""}`.toLowerCase().includes(q))) return false;
        return true;
      })
      .sort((a, b) => (needsClinicNow(b) ? 1 : 0) - (needsClinicNow(a) ? 1 : 0));
  }, [people, filter, query]);

  return (
    <div className="messages-shell">
      <aside className="convos">
        <div className="convos-head">
          <h2>Messages</h2>
          <label className="search">
            <SearchIcon />
            <input value={query} onChange={(e) => setQuery(e.target.value)} type="search" placeholder="Search conversations" autoComplete="off" />
          </label>
          <div className="conv-filters">
            <button className={`pill${filter === "all" ? " on" : ""}`} onClick={() => setFilter("all")}>All</button>
            <button className={`pill${filter === "unread" ? " on" : ""}`} onClick={() => setFilter("unread")}>Unread</button>
            <button className={`pill${filter === "reply" ? " on" : ""}`} onClick={() => setFilter("reply")}>Needs reply</button>
            <button className={`pill${filter === "needs" ? " on" : ""}`} onClick={() => setFilter("needs")}><span className="pill-dot" />Needs clinic <span className="n">{people.filter(needsClinicNow).length}</span></button>
          </div>
        </div>
        <div className="conv-list">
          {loading && !list.length ? <div className="empty">Loading conversations…</div> : null}
          {!loading && !list.length ? <div className="empty">No conversations match</div> : null}
          {list.map((p) => {
            const last = lastSnippet(p);
            return (
              <div key={p.id} className={`conv${active?.id === p.id ? " active" : ""}`} onClick={() => onSelect(p.id)}>
                <Avatar person={p} size={44} unread={p.unread} />
                <div className="c-main">
                  <div className="c-top"><span className="c-name">{p.name}</span><span className="c-time">{last.time}</span></div>
                  <div className={`c-snip${p.unread ? " unread" : ""}`}>{last.text}</div>
                  <div className="c-status">
                    <span className="stage-pill">{stageLabel(p.stage)}</span>
                    {needsClinicNow(p) && <span className="status-needs"><span className="pill-dot" />Needs clinic</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </aside>
      {active ? (
        <Thread
          person={active}
          clinician={clinician}
          onOpenProfile={onOpenProfile}
          onSend={onSend}
        />
      ) : (
        <div className="thread"><div className="empty">Select a conversation</div></div>
      )}
      {active ? <Hub person={active} onOpenProfile={onOpenProfile} /> : <aside className="hub" />}
    </div>
  );
}

function Thread({ person, clinician, onOpenProfile, onSend }) {
  const [draft, setDraft] = useState("");
  const bodyRef = useRef(null);
  const first = person.name.split(" ")[0];

  useEffect(() => {
    if (needsClinicNow(person)) setDraft(escalationPrefill(first, clinician.shortName));
    else setDraft("");
  }, [person.id, person.needsClinic, person.acts, first, clinician.shortName]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [person.id, person.thread?.length]);

  return (
    <div className="thread">
      <div className="thread-head">
        <Avatar person={person} size={40} />
        <div>
          <div className="t-name">{person.name}</div>
          <div className="t-sub">{person.hook}</div>
        </div>
        <span className="stage-pill">{stageLabel(person.stage)}</span>
        {needsClinicNow(person) && <span className="status-needs"><span className="pill-dot" />Needs clinic</span>}
        <div className="spacer" />
        <button className="btn ghost" type="button" onClick={() => onOpenProfile(person.id)}>Patient profile →</button>
      </div>
      <div className="thread-body" ref={bodyRef}>
        {(person.thread || []).length === 0 && <div className="empty">No messages yet.</div>}
        {(person.thread || []).map((m, i) => {
          if (m.day) return <div className="day-sep" key={i}>{m.day}</div>;
          if (m.voice) return <VoiceCard key={i} message={m} />;
          if (m.from === "patient") {
            return (
              <div className="msg patient" key={i}>
                <Avatar person={person} size={30} />
                <div><div className="bub">{m.text}</div><div className="m-meta">{m.time}</div></div>
              </div>
            );
          }
          if (m.from === "glowa") {
            return (
              <div className="msg glowa" key={i}>
                <div className="g-av glowa"><SparkIcon /></div>
                <div><div className="bub"><div className="glowa-label">Glowa check-in</div>{m.text}</div><div className="m-meta">Automated · {m.time}</div></div>
              </div>
            );
          }
          return (
            <div className="msg staff" key={i}>
              <div className="g-av staff">{clinician.initials}</div>
              <div><div className="bub">{m.text}</div><div className="m-meta">{clinician.shortName} · {m.time}</div></div>
            </div>
          );
        })}
      </div>
      <div className="composer">
        {needsClinicNow(person) && (
          <div className="escalation-hint">
            Glowa handed this to the clinic. Your reply starts with a personal intro so {first} knows a real clinician stepped in.
          </div>
        )}
        <div className="sugg-label"><SparkIcon size={13} /> Suggested replies, written in your voice. Tap one to edit before sending.</div>
        <div className="sugg">
          {(person.suggest || []).map((s, i) => (
            <button key={i} type="button" onClick={() => setDraft(s)}>{s}</button>
          ))}
        </div>
        <div className="input-row">
          <textarea
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Write a message to ${first}…`}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (draft.trim()) { onSend(person.id, draft.trim()); setDraft(""); }
              }
            }}
          />
          <button className="send" type="button" title="Send" onClick={() => { if (draft.trim()) { onSend(person.id, draft.trim()); setDraft(""); } }}>
            <SendIcon />
          </button>
        </div>
      </div>
    </div>
  );
}

function Hub({ person, onOpenProfile }) {
  const concerns = [...(person.concerns7 || [])].sort((a, b) => a[1] - b[1]).slice(0, 3);
  return (
    <aside className="hub">
      <div className="hub-top">
        <Avatar person={person} size={54} />
        <div>
          <div className="h-name">{person.name}</div>
          <div className="h-sub">{person.since}</div>
          <span className="stage-pill">{stageLabel(person.stage)}</span>
          {needsClinicNow(person) && <span className="status-needs" style={{ marginLeft: 8 }}><span className="pill-dot" />Needs clinic</span>}
        </div>
      </div>
      <div className="sticky">
        <h3><StarIcon /> Mindful of</h3>
        <ul>
          {(person.mindfulSrc || []).slice(0, 4).map((m, i) => (
            <li key={i}><span>{m.t} <span className="src">· {m.src}</span></span></li>
          ))}
          {!(person.mindfulSrc || []).length && <li>No memory notes yet.</li>}
        </ul>
      </div>
      <div className="hub-sec">
        <h4>Skin scan snapshot</h4>
        <div className="scan-card">
          <div className="scan-row">
            <ScoreRing score={person.noScan ? null : person.score} />
            <div className="scan-stats">
              {person.noScan ? <span><b>Scan not finished</b></span> : (
                <>
                  <span>Skin age <b>{person.skinAge ?? "—"}</b></span>
                  <span className="age-sub">Actual age {person.ageRange || "—"}</span>
                  <span className="age-sub">Scanned {person.scanned || "—"}</span>
                </>
              )}
            </div>
          </div>
          {concerns.length > 0 && (
            <div className="cg-grid" style={{ marginTop: 12 }}>
              {concerns.map(([name, value]) => (
                <div className="cg-item" key={name}>
                  <div className="cg-top"><span>{name}</span><b className="cg-val" style={{ color: scoreColor(value) }}>{value}</b></div>
                  <div className="cg-bar"><i style={{ width: `${value}%`, background: scoreColor(value) }} /></div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="hub-sec">
        <h4>Appointments</h4>
        <div className="mb-card">
          <div className="cal"><CalIcon /></div>
          <div>
            <div className="mb-t">{person.mb?.title || "No appointment on file"}</div>
            <div className="mb-s">{person.mb?.sub || "Read-only"} · read-only</div>
          </div>
        </div>
      </div>
      <button className="btn primary open-brief" type="button" onClick={() => onOpenProfile(person.id)}>Patient profile →</button>
    </aside>
  );
}

function needsClinicNow(person) {
  const act = person?.acts?.[person.acts.length - 1];
  return Boolean(person?.needsClinic || act?.needsClinic);
}

function lastSnippet(person) {
  const items = [...(person.thread || [])].reverse();
  const last = items.find((m) => m.text || m.voice);
  if (!last) return { text: person.hook || "", time: person.when || "" };
  if (last.voice) return { text: `Voice call · ${last.summary?.split(".")[0] || "Glowa Voice"}`, time: last.time };
  const prefix = last.from === "patient" ? "" : last.from === "glowa" ? "Glowa: " : "You: ";
  return { text: prefix + (last.text || ""), time: last.time || "" };
}

function stageLabel(stage) {
  if (stage === "booked") return "Consult Booked";
  if (stage === "followup") return "Follow-Up";
  return "Nurturing";
}
