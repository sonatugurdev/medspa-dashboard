import { useState } from "react";
import Avatar from "./Avatar";
import { ScoreRing } from "./ScoreRing";
import { CalIcon, ChatIcon, CheckIcon, StarIcon } from "./Icons";
import { scoreColor } from "../lib/scores";

const STEPS = ["Scan", "Chat", "Consult", "Check-In"];
const STAGE_STEP = { nurturing: 1, booked: 2, followup: 3 };

export default function PatientProfile({ person, from, onBack, onMessage, notes, onSaveNote }) {
  const [openConcerns, setOpenConcerns] = useState(false);
  const [draft, setDraft] = useState(notes || "");
  const [saved, setSaved] = useState(false);
  if (!person) return null;

  const concerns = [...(person.concerns7 || [])].sort((a, b) => a[1] - b[1]);
  const shown = openConcerns ? concerns : concerns.slice(0, 4);
  const backLabel = from === "messages" ? "← Back to Messages" : from === "results" ? "← Back to Results" : "← Back to Patient Flow";
  const first = person.name.split(" ")[0];

  return (
    <div className="page">
      <button className="back" type="button" onClick={onBack}>{backLabel}</button>
      <div className="brief-head">
        <Avatar person={person} size={76} />
        <div>
          <h1>{person.name}</h1>
          <div className="tags">
            <span className="stage-pill">{stageLabel(person.stage)}</span>
            {person.needsClinic && <span className="status-needs"><span className="pill-dot" />Needs clinic</span>}
            {person.first && <span className="tag">First-timer</span>}
            {person.event && <span className="tag"><CalIcon /> {person.event}</span>}
            <span className="tag">{person.since}</span>
          </div>
        </div>
        <div className="actions">
          <span className="mb-pill"><span className="live" />Synced with Mindbody</span>
          <button className="btn primary" type="button" onClick={() => onMessage(person.id)}>
            <ChatIcon size={15} /> Message {first}
          </button>
        </div>
      </div>

      <div className="brief-grid">
        <div className="stack">
          <div className="brief-card">
            <h4>Patient memory</h4>
            <div className="sticky">
              <h3><StarIcon /> Mindful of</h3>
              <ul>
                {(person.mindfulSrc || []).length ? person.mindfulSrc.map((m, i) => (
                  <li key={i}><span>{m.t} <span className="src">· {m.src}</span></span></li>
                )) : <li>No memory notes yet.</li>}
              </ul>
            </div>
          </div>

          {person.opening && (
            <div className="opening">
              <span className="q">“</span>
              <h4 style={{ margin: "0 0 10px 38px", fontSize: 11.5, fontWeight: 700, letterSpacing: ".6px", textTransform: "uppercase", color: "#9A8354" }}>Suggested opening line</h4>
              <blockquote>{person.opening}</blockquote>
              <div className="by">Warm, unhurried, and personal to what {first} shared with Glowa.</div>
            </div>
          )}

          <div className="brief-card">
            <h4>Skin scan snapshot</h4>
            <div className="scan-big">
              <ScoreRing score={person.noScan ? null : person.score} large />
              <div>
                {person.noScan ? (
                  <div className="scan-meta v5"><div className="skin-age">Scan not finished yet</div></div>
                ) : (
                  <div className="scan-meta v5">
                    <div className="skin-age">Skin age <b>{person.skinAge ?? "—"}</b></div>
                    <div className="age-sub">Actual age {person.ageRange || "—"}</div>
                    <div className="age-sub scanned">Scanned {person.scanned || "—"}</div>
                  </div>
                )}
                {person.noScan ? (
                  <div className="concerns" style={{ color: "#737B89", fontSize: 12.5, marginTop: 12 }}>This person started a conversation, but the scan is not finished yet.</div>
                ) : concerns.length ? (
                  <div className="cg-wrap">
                    <div className="cg-head">
                      <span>Skin concerns · focus areas first</span>
                      <div className="cg-legend">
                        <span><i style={{ background: "#2F7D5B" }} />80+ strong</span>
                        <span><i style={{ background: "#C98A2E" }} />65–79 moderate</span>
                        <span><i style={{ background: "#C25934" }} />Under 65 focus</span>
                      </div>
                    </div>
                    <div className="cg-grid">
                      {shown.map(([name, value]) => (
                        <div className="cg-item" key={name}>
                          <div className="cg-top"><span>{name}</span><b className="cg-val" style={{ color: scoreColor(value) }}>{value}</b></div>
                          <div className="cg-bar"><i style={{ width: `${value}%`, background: scoreColor(value) }} /></div>
                        </div>
                      ))}
                    </div>
                    {concerns.length > 4 && (
                      <button className="cg-toggle" type="button" onClick={() => setOpenConcerns((v) => !v)}>
                        {openConcerns ? "Show top 4 focus concerns" : `Show all ${concerns.length} concerns`}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="age-sub" style={{ marginTop: 12 }}>Concern scores will appear after the next completed scan.</div>
                )}
              </div>
            </div>
          </div>

          <div className="brief-card notes">
            <div className="notes-head">
              <h4>Provider notes</h4>
              <span className="notes-hint">Only your team sees these</span>
              {saved && <span className="saved">Saved</span>}
              <button
                className="btn primary small"
                type="button"
                onClick={() => { onSaveNote(person.id, draft); setSaved(true); }}
              >
                Save note
              </button>
            </div>
            <textarea
              value={draft}
              onChange={(e) => { setDraft(e.target.value); setSaved(false); }}
              placeholder={`Add anything you want to remember about ${first}…`}
            />
          </div>
        </div>

        <div className="stack">
          {person.routine && (
            <div className="brief-card routine">
              <h4>AM / PM routine <span className="rt-by">Recommended by Glowa</span></h4>
              <div className="rt-grid">
                <div className="rt-col"><div className="rt-h">Morning</div><ol>{person.routine.am.map((s) => <li key={s}>{s}</li>)}</ol></div>
                <div className="rt-col"><div className="rt-h">Evening</div><ol>{person.routine.pm.map((s) => <li key={s}>{s}</li>)}</ol></div>
              </div>
            </div>
          )}
          {person.referralRow && (
            <div className="brief-card">
              <h4>Referral & review</h4>
              <div className="ref-line">{person.referralRow}</div>
            </div>
          )}
          <div className="brief-card">
            <h4>Glowa journey</h4>
            <JourneyStepper person={person} />
            <div className="mb-card" style={{ marginBottom: 20 }}>
              <div className="cal"><CalIcon /></div>
              <div>
                <div className="mb-t">{person.mb?.title || "No appointment on file"}</div>
                <div className="mb-s">{person.mb?.sub || "Read-only"} · read-only</div>
              </div>
            </div>
            <ul className="tl">
              {(person.timeline || []).map((e, i) => (
                <li key={i} className={e.future ? "future" : ""}>
                  <span className="tdot">{e.k === "scan" ? "◎" : e.k === "consult" ? "▣" : "✦"}</span>
                  <div className="tl-top"><span className="tl-title">{e.t}</span><span className="tl-when">{e.w}</span></div>
                  <div className="tl-body">{e.b}</div>
                  {e.q && <div className="quote">{e.q}</div>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function JourneyStepper({ person }) {
  const cur = STAGE_STEP[person.stage] || 1;
  return (
    <div className="jsteps">
      {STEPS.map((label, i) => {
        let st;
        if (person.noScan && i === 0) st = "current";
        else if (person.noScan && i === 1) st = "done";
        else st = i < cur ? "done" : i === cur ? "current" : "future";
        return (
          <div className={`jstep ${st}`} key={label}>
            <span className="jd">{st === "done" ? <CheckIcon /> : null}</span>
            <span className="jl">{label}</span>
          </div>
        );
      })}
    </div>
  );
}

function stageLabel(stage) {
  if (stage === "booked") return "Consult Booked";
  if (stage === "followup") return "Follow-Up";
  return "Nurturing";
}
