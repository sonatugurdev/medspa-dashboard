import Avatar from "./Avatar";
import { MiniScoreRing } from "./ScoreRing";
import { CalIcon, ChatIcon, SearchIcon } from "./Icons";

const COLS = [
  { key: "nurturing", label: "Nurturing", desc: "New prospects chatting with Glowa" },
  { key: "booked", label: "Consult Booked", desc: "Confirmed in Mindbody · review the brief first" },
  { key: "followup", label: "Follow-Up", desc: "Returning patients · check-ins and next visits" },
];

export default function PatientFlow({
  people,
  days,
  dayIdx,
  range7,
  filter,
  query,
  greeting,
  clinicianFirst,
  onFilter,
  onQuery,
  onPrevDay,
  onNextDay,
  onToggleRange,
  onOpenProfile,
  onOpenMessages,
  liveEmpty,
}) {
  const entries = viewEntries(people, days, dayIdx, range7);
  const q = query.trim().toLowerCase();
  const visibleEntries = entries.filter((e) => matchesFilter(e, filter) && matchesQuery(e.person, q));
  const needs = entries.filter((e) => e.act.needsClinic).length;
  const booked = entries.filter((e) => e.act.stage === "booked").length;
  const calls = entries.filter((e) => e.act.voice).length;
  const refs = entries.filter((e) => e.person.referral).length;
  const day = days[dayIdx];

  return (
    <div className="page">
      <div className="flow-head">
        <div>
          <h1 className="greet">
            {greeting}, <em>{clinicianFirst}</em>
            <span className="dotsep">·</span>
            {filter === "all" && !q
              ? `${entries.length} ${entries.length === 1 ? "person" : "people"}`
              : `${visibleEntries.length} of ${entries.length} people`}
            {" "}moving through Glowa {range7 ? "in the last 7 days" : day?.phrase || "today"}
          </h1>
          <p className="subgreet">
            {needs ? <><b>{needs}</b> need{needs === 1 ? "s" : ""} the clinic</> : "Nobody needs the clinic"}
            <span className="sep" />
            {booked ? <><b>{booked}</b> consult{booked === 1 ? "" : "s"} booked</> : "no consults booked"}
            {calls ? <><span className="sep" /><b>{calls}</b> call{calls === 1 ? "" : "s"} answered</> : null}
            {refs ? <><span className="sep" /><b>{refs}</b> referral{refs === 1 ? "" : "s"}</> : null}
          </p>
        </div>
        <div className="flow-tools">
          <div className="pills">
            <button className={`pill${filter === "all" ? " on" : ""}`} onClick={() => onFilter("all")}>All <span className="n">{entries.length}</span></button>
            <button className={`pill${filter === "needs" ? " on" : ""}`} onClick={() => onFilter("needs")}><span className="pill-dot" />Needs clinic <span className="n">{needs}</span></button>
            <button className={`pill${filter === "first" ? " on" : ""}`} onClick={() => onFilter("first")}>First-timers <span className="n">{entries.filter((e) => e.person.first).length}</span></button>
            <button className={`pill${filter === "event" ? " on" : ""}`} onClick={() => onFilter("event")}>Upcoming event <span className="n">{entries.filter((e) => e.person.event).length}</span></button>
          </div>
          <label className="search">
            <SearchIcon />
            <input value={query} onChange={(e) => onQuery(e.target.value)} type="search" placeholder="Find a person…" autoComplete="off" />
          </label>
          <div className="dateswitch" role="group" aria-label="Choose day">
            <button className="ds-arrow" type="button" disabled={!range7 && dayIdx === 0} onClick={onPrevDay} aria-label="Previous day">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
            </button>
            <span className="ds-label">{range7 ? "Last 7 days" : day?.label}</span>
            <button className="ds-arrow" type="button" disabled={!range7 && dayIdx === days.length - 1} onClick={onNextDay} aria-label="Next day">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
            </button>
          </div>
          <button className={`range-btn${range7 ? " on" : ""}`} type="button" onClick={onToggleRange}>Last 7 days</button>
        </div>
      </div>

      {liveEmpty ? (
        <div className="live-empty">No live patients or conversations yet. Switch to Demo to preview the full Glowa journey.</div>
      ) : (
        <div className="board">
          {COLS.map((col) => {
            const inCol = entries
              .filter((e) => e.act.stage === col.key)
              .sort((a, b) => ((b.act.needsClinic ? 1 : 0) - (a.act.needsClinic ? 1 : 0)) || (a.act.sort - b.act.sort));
            const shown = inCol.filter((e) => matchesFilter(e, filter) && matchesQuery(e.person, q));
            return (
              <div className="col" key={col.key}>
                <div className="col-head">
                  <div>
                    <h2>{col.label}</h2>
                    <p className="col-desc">{col.desc}</p>
                  </div>
                  <span className="cnt">{shown.length}</span>
                </div>
                <div className="col-body">
                  {shown.length ? shown.map(({ person, act }) => (
                    <div
                      key={person.id}
                      className={`prow${act.needsClinic ? " pinned" : ""}`}
                      onClick={() => onOpenProfile(person.id)}
                      onKeyDown={(e) => { if (e.key === "Enter") onOpenProfile(person.id); }}
                      tabIndex={0}
                    >
                      <Avatar person={person} size={46} />
                      <div className="p-main">
                        <div className="p-name">{person.name}</div>
                        <div className="p-hook">{hookFor(person, act)}</div>
                        {act.needsClinic && act.reason && <div className="p-reason">{act.reason}</div>}
                        <div className="p-meta">
                          <span>{stampFor(act, range7, days)}</span>
                          {person.eventLabel && <span className="p-event"><CalIcon /> {person.eventLabel}</span>}
                          {person.noScan && <span className="p-noscan">Scan not finished</span>}
                          {person.note && <span className="p-note">{person.note}</span>}
                        </div>
                      </div>
                      {!person.noScan && <MiniScoreRing score={person.score} />}
                      <button
                        className="row-msg"
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onOpenMessages(person.id); }}
                      >
                        <ChatIcon /> Message
                      </button>
                    </div>
                  )) : (
                    <div className="empty">{filter === "needs" ? (q ? "No matches" : "No one here needs the clinic") : (q ? "No matches" : "No one here")}</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function viewEntries(people, days, dayIdx, range7) {
  const out = [];
  people.forEach((person) => {
    let act = null;
    if (range7) act = person.acts?.[person.acts.length - 1] || null;
    else {
      const key = days[dayIdx]?.key;
      const iso = days[dayIdx]?.iso;
      act = (person.acts || []).find((a) => a.day === key || a.iso === iso || a.day === iso) || null;
    }
    if (act) out.push({ person, act });
  });
  return out;
}

function matchesFilter(entry, filter) {
  if (filter === "needs") return !!entry.act.needsClinic;
  if (filter === "first") return !!entry.person.first;
  if (filter === "event") return !!entry.person.event;
  return true;
}

function matchesQuery(person, q) {
  if (!q) return true;
  return `${person.name} ${person.hook || ""}`.toLowerCase().includes(q);
}

function hookFor(person, act) {
  return (person.hookByDay && person.hookByDay[act.day]) || person.hook;
}

function stampFor(act, range7, days) {
  if (!range7) return act.time;
  const day = days.find((d) => d.key === act.day || d.iso === act.iso);
  return `${day?.short || ""} · ${act.time}`.replace(/^ · /, "");
}
