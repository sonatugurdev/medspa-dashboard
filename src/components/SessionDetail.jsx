import { useState, useRef } from "react";
import SeverityBadge, { getSeverityConfig, severityRank } from "./SeverityBadge";

/** @typedef {import("../lib/sessionTypes").SessionDetailResponse} SessionDetailResponse */

const MAGNIFIER_ZOOM = 2.5;
const MAGNIFIER_SIZE = 170;

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "skin_analysis", label: "Skin Analysis" },
  { id: "clinical", label: "Clinical Intel" },
  { id: "treatment", label: "Treatment Plan" },
  { id: "intake", label: "Intake Data" },
];

export default function SessionDetail({ session, detail, loading }) {
  const [tab, setTab] = useState("overview");
  const topRef = useRef(null);

  const goToTab = (id) => {
    setTab(id);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 300 }}>
        <div style={{ width: 36, height: 36, border: "3px solid var(--border)", borderTopColor: "var(--teal)", borderRadius: "50%", animation: "spin 0.8s linear infinite", marginBottom: 12 }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <div style={{ fontSize: 13, color: "var(--text-muted)" }}>Loading session analysis…</div>
      </div>
    );
  }

  if (!detail) return null;

  const analysis = detail.analysis || {};
  const cv = analysis.cv_scores || {};
  const patient = detail.patient || {};
  // consent.hipaa or consent.photo = has consented
  const consentOnFile = detail.session?.consent?.hipaa || detail.session?.consent?.photo;

  return (
    <div ref={topRef}>
      {/* Session meta */}
      <div style={{ marginBottom: 24, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.3px", fontFamily: "var(--font-display)", marginBottom: 3 }}>
            Session Analysis
          </h2>
          <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
            {formatDateTime(detail.session?.created_at)}
            {consentOnFile && (
              <span style={{ marginLeft: 10, color: "var(--green)", fontWeight: 600 }}>✓ Consent on file</span>
            )}
            {detail.session?.consult_requested_at && (
              <span style={{ marginLeft: 10, color: "var(--teal)", fontWeight: 600 }}>
                ● Consult requested {formatDateTime(detail.session.consult_requested_at)}
              </span>
            )}
          </div>
        </div>
        {analysis.skin_score != null && (
          <ScoreBadge score={analysis.skin_score} />
        )}
      </div>

      {/* Two-column layout: photo + tabs */}
      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 20, alignItems: "start" }}>
        {/* Left: Photo */}
        <div>
          <PhotoPanel photos={detail.photos || []} />
          {analysis.headline_summary && (
            <div style={{
              marginTop: 14,
              background: "var(--surface)", border: "1px solid var(--border)",
              borderRadius: 10, padding: "14px 16px",
            }}>
              <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", marginBottom: 8 }}>Clinical Summary</div>
              <p style={{ fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.7 }}>
                {analysis.headline_summary}
              </p>
            </div>
          )}
        </div>

        {/* Right: Tabs */}
        <div>
          {/* Tab bar */}
          <div style={{
            display: "flex", gap: 2,
            background: "var(--bg)", borderRadius: 9, padding: 4,
            border: "1px solid var(--border)", marginBottom: 20,
          }}>
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                flex: 1, padding: "7px 8px",
                background: tab === t.id ? "var(--surface)" : "transparent",
                border: tab === t.id ? "1px solid var(--border)" : "1px solid transparent",
                borderRadius: 6, fontSize: 12, fontWeight: tab === t.id ? 600 : 400,
                color: tab === t.id ? "var(--text-primary)" : "var(--text-muted)",
                cursor: "pointer", fontFamily: "var(--font-body)",
                transition: "all 0.12s",
                boxShadow: tab === t.id ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
              }}>{t.label}</button>
            ))}
          </div>

          {/* Tab content */}
          {tab === "overview" && <OverviewTab analysis={analysis} patient={patient} session={detail.session} concerns={detail.concerns || []} onNavigateToClinical={() => goToTab("clinical")} />}
          {tab === "skin_analysis" && <SkinAnalysisTab cv={cv} maskUrls={analysis.mask_urls || {}} facemapUrl={analysis.facemap_url} />}
          {tab === "clinical" && <ClinicalTab analysis={analysis} onNavigateToIntake={() => goToTab("intake")} />}
          {tab === "treatment" && <TreatmentTab analysis={analysis} onNavigateToClinical={() => goToTab("clinical")} />}
          {tab === "intake" && <IntakeTab patient={patient} session={detail.session} skinProfile={detail.session?.skin_profile} />}
        </div>
      </div>
    </div>
  );
}

// ── Photo Panel ──
function PhotoPanel({ photos }) {
  const [selected, setSelected] = useState(0);
  const [lens, setLens] = useState(null);
  const containerRef = useRef(null);
  const isFrontal = (p) => p.photo_type === "frontal" || p.photo_type === "front" || !p.photo_type;
  const frontal = photos.filter(isFrontal);
  const others = photos.filter(p => !isFrontal(p));
  const ordered = [...frontal, ...others];

  if (ordered.length === 0) {
    return (
      <div style={{
        background: "var(--surface)", border: "1px solid var(--border)",
        borderRadius: 10, aspectRatio: "3/4",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", gap: 10,
      }}>
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="var(--border)" strokeWidth="1.5">
          <rect x="4" y="8" width="32" height="26" rx="4"/>
          <circle cx="20" cy="20" r="6"/>
          <path d="M14 8l3-4h6l3 4"/>
        </svg>
        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>No photos</span>
      </div>
    );
  }

  const current = ordered[selected];

  const handleMouseMove = (e) => {
    const rect = containerRef.current.getBoundingClientRect();
    setLens({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      width: rect.width,
      height: rect.height,
    });
  };

  return (
    <div>
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setLens(null)}
        style={{
          background: "var(--bg)", border: "1px solid var(--border)",
          borderRadius: 10, overflow: "hidden", aspectRatio: "3/4",
          display: "flex", alignItems: "center", justifyContent: "center",
          position: "relative", cursor: lens ? "none" : "zoom-in",
        }}
      >
        <img
          src={current.signed_url}
          alt={current.photo_type || "Intake photo"}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          onError={e => { e.target.style.display = "none"; }}
        />
        <div style={{
          position: "absolute", bottom: 10, left: 10,
          background: "rgba(0,0,0,0.6)", borderRadius: 5,
          padding: "4px 8px", fontSize: 11, color: "white", fontWeight: 600,
          textTransform: "capitalize",
        }}>
          {current.photo_type || "Frontal"}
        </div>
        {lens && (
          <div style={{
            position: "absolute",
            left: lens.x - MAGNIFIER_SIZE / 2,
            top: lens.y - MAGNIFIER_SIZE / 2,
            width: MAGNIFIER_SIZE, height: MAGNIFIER_SIZE,
            borderRadius: "50%",
            border: "3px solid white",
            boxShadow: "0 4px 16px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(0,0,0,0.15)",
            pointerEvents: "none",
            backgroundImage: `url(${current.signed_url})`,
            backgroundRepeat: "no-repeat",
            backgroundSize: `${lens.width * MAGNIFIER_ZOOM}px ${lens.height * MAGNIFIER_ZOOM}px`,
            backgroundPosition: `${-(lens.x * MAGNIFIER_ZOOM - MAGNIFIER_SIZE / 2)}px ${-(lens.y * MAGNIFIER_ZOOM - MAGNIFIER_SIZE / 2)}px`,
            zIndex: 10,
          }} />
        )}
      </div>
      {ordered.length > 1 && (
        <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
          {ordered.map((p, i) => (
            <div key={i} onClick={() => { setSelected(i); setLens(null); }} style={{
              width: 56, height: 56, borderRadius: 6, overflow: "hidden",
              border: `2px solid ${selected === i ? "var(--teal)" : "var(--border)"}`,
              cursor: "pointer", flexShrink: 0,
              background: "var(--bg)",
            }}>
              <img src={p.signed_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Overview Tab ──
function OverviewTab({ analysis, patient, session, concerns, onNavigateToClinical }) {
  const fitz = getFitzpatrick(analysis, patient);
  const glogau = getGlogau(analysis, patient);
  const hasCategories = analysis.categories && typeof analysis.categories === "object" && Object.keys(analysis.categories).length > 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Classifications */}
      <SectionCard title="Skin Classification">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}>
          <ClassRow label="Fitzpatrick" value={fitz.type ? `Type ${toRoman(fitz.type)}` : "—"} desc={fitz.description} />
          <ClassRow label="Glogau" value={glogau.class ? `Class ${glogau.class}` : "—"} desc={glogau.description} />
          <ClassRow label="Skin Type" value={patient.skin_type || "—"} />
          {analysis.skin_age != null && (
            <ClassRow label="Skin Age" value={`${analysis.skin_age}`} desc="estimated" />
          )}
        </div>
      </SectionCard>

      {/* 5 main category scores, matching the intake app's ScoreRevealScreen category bars */}
      {hasCategories && (
        <SectionCard title="Skin Health Scores">
          <CategoryScoreBars categories={analysis.categories} />
          {onNavigateToClinical && (
            <button type="button" onClick={onNavigateToClinical} style={{
              marginTop: 14, background: "none", border: "none", padding: 0,
              color: "var(--teal)", fontSize: 12, fontWeight: 600, cursor: "pointer",
              fontFamily: "var(--font-body)",
            }}>
              View full clinical detail →
            </button>
          )}
        </SectionCard>
      )}

      {/* Concerns the patient flagged during intake */}
      {(concerns || []).length > 0 && (
        <SectionCard title={`Patient Concerns (${concerns.length})`}>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
            {concerns.map((c, i) => (
              <span key={i} style={{
                padding: "5px 12px", borderRadius: 6, fontSize: 13, fontWeight: 500,
                background: "var(--teal-subtle)", color: "var(--teal)",
                border: "1px solid var(--teal)",
              }}>{c.label || c.name || c.concern_label || c.key}</span>
            ))}
          </div>
        </SectionCard>
      )}

      {/* Goals */}
      {(session?.goals_text || session?.biggest_concern) && (
        <SectionCard title="Patient Goals">
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {session.biggest_concern && (
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: "var(--text-muted)", marginBottom: 4 }}>Biggest Concern</div>
                <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>{session.biggest_concern}</div>
              </div>
            )}
            {session.goals_text && (
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: "var(--text-muted)", marginBottom: 4 }}>Goals</div>
                <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>{session.goals_text}</div>
              </div>
            )}
            {session.timeline_type && (
              <div style={{ display: "flex", gap: 8 }}>
                <span style={{ padding: "4px 10px", borderRadius: 5, fontSize: 12, fontWeight: 500, background: "var(--teal-subtle)", color: "var(--teal)", border: "1px solid var(--teal)" }}>
                  {session.timeline_type}
                </span>
                {session.budget_range && (
                  <span style={{ padding: "4px 10px", borderRadius: 5, fontSize: 12, fontWeight: 500, background: "var(--bg)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}>
                    Budget: {session.budget_range.replace(/_/g, " ")}
                  </span>
                )}
              </div>
            )}
          </div>
        </SectionCard>
      )}
    </div>
  );
}

// ── Skin Analysis Tab ──
function SkinAnalysisTab({ cv, maskUrls, facemapUrl }) {
  const [activeMask, setActiveMask] = useState(null);

  const masks = CV_METRICS
    .map(m => ({ ...m, url: (maskUrls[m.key] || [])[0] }))
    .filter(m => m.url);

  // Auto-select first mask
  const selectedMask = activeMask || (masks[0]?.key ?? null);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Gemini facemap split-screen image */}
      {facemapUrl && (
        <SectionCard title="AI Facemap">
          <div style={{ borderRadius: 8, overflow: "hidden", border: "1px solid var(--border)" }}>
            <img
              src={facemapUrl}
              alt="AI-generated skin analysis facemap"
              style={{ display: "block", width: "100%", height: "auto" }}
            />
          </div>
          <div style={{ padding: "8px 2px 0", fontSize: 11.5, color: "var(--text-muted)" }}>
            AI-estimated visualization — Gemini's own read of the photo, generated independently of the clinical scores elsewhere on this page.
          </div>
        </SectionCard>
      )}

      {/* Mask overlays */}
      {masks.length > 0 && (
        <SectionCard title="Zone Analysis Overlays">
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            {masks.map(m => {
              const val = cvValue(cv[m.key]);
              const isActive = selectedMask === m.key;
              const color = val == null ? "var(--text-muted)" : val >= 80 ? "var(--green)" : val >= 55 ? "var(--amber)" : "var(--red)";
              return (
                <button key={m.key} onClick={() => setActiveMask(m.key)} style={{
                  flex: 1, padding: "8px 6px", borderRadius: 7, cursor: "pointer",
                  border: `2px solid ${isActive ? color : "var(--border)"}`,
                  background: isActive ? `${color}12` : "var(--bg)",
                  fontFamily: "var(--font-body)", transition: "all 0.12s",
                }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: isActive ? color : "var(--text-muted)", marginBottom: 2 }}>{m.label}</div>
                  <div style={{ fontSize: 15, fontWeight: 800, color }}>{val != null ? Math.round(val) : "—"}</div>
                </button>
              );
            })}
          </div>
          {masks.map(m => m.key === selectedMask && (
            <div key={m.key} style={{ borderRadius: 8, overflow: "hidden", border: "1px solid var(--border)" }}>
              <div style={{
                background: "var(--surface)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                maxHeight: 420,
                padding: "0 16px",
              }}>
                <img
                  src={m.url}
                  alt={m.label + " overlay"}
                  style={{
                    maxHeight: 420,
                    width: "auto",
                    maxWidth: "100%",
                    display: "block",
                    objectFit: "contain",
                    borderRadius: 6,
                  }}
                />
              </div>
              <div style={{ padding: "8px 12px", background: "var(--bg)", fontSize: 11.5, color: "var(--text-muted)" }}>
                {m.desc} · MakeupAR HD overlay
              </div>
            </div>
          ))}
        </SectionCard>
      )}

      {masks.length === 0 && !facemapUrl && (
        <EmptyState message="No skin analysis data for this session." />
      )}
    </div>
  );
}

// ── Clinical Intel Tab ──
const CATEGORY_LABELS = {
  redness: "Redness",
  texture: "Texture",
  wrinkles: "Wrinkles",
  volume_loss: "Volume Loss",
  pigmentation: "Pigmentation",
  skin_laxity: "Skin Laxity",
  tone_evenness: "Tone & Evenness",
  hydration: "Hydration",
  redness_vascular: "Redness / Vascular",
  firmness: "Firmness",
  radiance: "Radiance",
  dark_circles: "Dark Circles",
  eye_bags: "Eye Bags",
  skin_quality: "Overall Skin Quality",
};

// The backend has been observed returning analysis.clinical as either an array of
// {category, explanation, severity} objects, or as an object keyed by category
// (e.g. {texture: {explanation, severity}}) — normalize both shapes to the array form.
function normalizeClinical(clinical) {
  if (Array.isArray(clinical)) return clinical;
  if (clinical && typeof clinical === "object") {
    return Object.entries(clinical).map(([category, data]) => ({ category, ...(data || {}) }));
  }
  return [];
}

// analysis.categories → per-category numeric score + short descriptive label, matching the
// intake app's ScoreRevealScreen.jsx CategoryBar convention (same 80/60 color thresholds and
// weakest-first sort order).
function categoryScoreColor(score) {
  return score >= 80 ? "var(--green)" : score >= 60 ? "var(--amber)" : "var(--red)";
}

function CategoryScoreBar({ label, score, scoreLabel }) {
  const color = categoryScoreColor(score);
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", flexShrink: 0 }}>{label}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
          {scoreLabel && (
            <span style={{
              fontSize: 10.5, fontWeight: 600, color,
              background: `${color}15`, padding: "2px 8px", borderRadius: 20,
              whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
            }}>{scoreLabel}</span>
          )}
          <span style={{ fontSize: 15, fontWeight: 700, color, minWidth: 22, textAlign: "right" }}>{score}</span>
        </div>
      </div>
      <div style={{ height: 8, borderRadius: 5, background: "var(--border)", overflow: "hidden" }}>
        <div style={{ width: `${Math.max(0, Math.min(100, score))}%`, height: "100%", borderRadius: 5, background: color }} />
      </div>
    </div>
  );
}

function CategoryScoreBars({ categories }) {
  const entries = categories && typeof categories === "object" ? Object.entries(categories) : [];
  const rows = entries
    .map(([key, val]) => ({
      key,
      label: CATEGORY_LABELS[key] || key.replace(/_/g, " "),
      score: typeof val?.score === "number" ? val.score : (typeof val === "number" ? val : null),
      scoreLabel: val?.label || null,
    }))
    .filter(c => c.score != null)
    .sort((a, b) => a.score - b.score); // weakest area first, matching the intake app

  if (rows.length === 0) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {rows.map(c => <CategoryScoreBar key={c.key} label={c.label} score={c.score} scoreLabel={c.scoreLabel} />)}
    </div>
  );
}

// Full-detail list for the Clinical Intel tab — always-expanded explanation, sorted worst-first.
function ClinicalObservationsList({ clinical }) {
  const items = Array.isArray(clinical) ? clinical : [];
  if (items.length === 0) return null;
  const sorted = [...items].sort((a, b) => severityRank(b.severity) - severityRank(a.severity));

  return (
    <SectionCard title="Clinical Observations">
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {sorted.map((obs, i) => {
          const label = CATEGORY_LABELS[obs.category] || (obs.category || "Observation").replace(/_/g, " ");
          const config = getSeverityConfig(obs.severity);
          return (
            <div key={i} style={{
              background: "var(--bg)", border: "1px solid var(--border)",
              borderLeft: `4px solid ${config?.color || "var(--border)"}`,
              borderRadius: 8, padding: "12px 14px",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: obs.explanation ? 6 : 0 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", textTransform: "capitalize", flex: 1 }}>{label}</span>
                <SeverityBadge severity={obs.severity} />
              </div>
              {obs.explanation && (
                <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.7, margin: 0 }}>
                  {obs.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}

function CrossViewObservations({ observations }) {
  const items = Array.isArray(observations) ? observations : [];
  if (items.length === 0) return null;
  return (
    <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderLeft: "4px solid var(--text-muted)", borderRadius: 10, padding: "12px 16px" }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
        Cross-View Findings
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        {items.map((s, i) => (
          <div key={i} style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>
            {typeof s === "string" ? `• ${s}` : `• ${s.observation || s.note || JSON.stringify(s)}`}
          </div>
        ))}
      </div>
    </div>
  );
}

// Full detail — each contraindication as its own row (not comma-joined), for the Clinical Intel tab.
function ContraindicationsDetail({ contraindications }) {
  const items = Array.isArray(contraindications) ? contraindications : [];
  if (items.length === 0) return null;
  return (
    <SectionCard title="Contraindications — Detail">
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {items.map((c, i) => {
          const text = typeof c === "string" ? c : c.name || c.flag || c.reason || c.message || JSON.stringify(c);
          return (
            <div key={i} style={{
              display: "flex", alignItems: "flex-start", gap: 8,
              padding: "10px 12px", background: "var(--red-subtle)",
              border: "1px solid var(--red)", borderRadius: 8,
            }}>
              <span style={{ fontSize: 14, color: "var(--red)", flexShrink: 0, lineHeight: 1.4 }}>⚠</span>
              <span style={{ fontSize: 13, color: "var(--red)", lineHeight: 1.6 }}>{text}</span>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}

function ClinicalTab({ analysis, onNavigateToIntake }) {
  const observations = normalizeClinical(analysis.clinical);
  const contraindications = Array.isArray(analysis.contraindications) ? analysis.contraindications : [];
  const strengths = Array.isArray(analysis.strengths) ? analysis.strengths : [];
  const improvements = Array.isArray(analysis.improvements) ? analysis.improvements : [];
  const crossView = Array.isArray(analysis.cross_view_observations) ? analysis.cross_view_observations : [];

  const hasContent = observations.length > 0 || contraindications.length > 0 || strengths.length > 0 || improvements.length > 0 || crossView.length > 0;
  if (!hasContent) {
    return <EmptyState message="No clinical observations recorded for this session." />;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

      <ClinicalObservationsList clinical={observations} />

      {onNavigateToIntake && (
        <button type="button" onClick={onNavigateToIntake} style={{
          alignSelf: "flex-start", background: "none", border: "none", padding: 0,
          color: "var(--teal)", fontSize: 12, fontWeight: 600, cursor: "pointer",
          fontFamily: "var(--font-body)",
        }}>
          View medical conditions & medication flags in Intake Data →
        </button>
      )}

      {/* ── Strengths ── */}
      {strengths.length > 0 && (
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "12px 16px" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "var(--green)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
            Skin Strengths
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            {strengths.map((s, i) => (
              <div key={i} style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>✓ {s}</div>
            ))}
          </div>
        </div>
      )}

      {/* ── Areas for improvement ── */}
      {improvements.length > 0 && (
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "12px 16px" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "var(--amber)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
            Areas for Improvement
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            {improvements.map((s, i) => (
              <div key={i} style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>→ {s}</div>
            ))}
          </div>
        </div>
      )}

      <CrossViewObservations observations={crossView} />

      <ContraindicationsDetail contraindications={contraindications} />

    </div>
  );
}


// ── Treatment Plan Tab ──

// TODO: analysis.in_clinic_recommendations / homecare_recommendations were consistently empty
// in real sessions as of 2026-07 — confirm with backend whether they'll be populated going
// forward. Until then, fall back to splitting the flat treatment_recommendations list using this
// category-keyword heuristic. Revisit with a real "setting" field from the backend if it's wrong.
const HOMECARE_CATEGORY_HINTS = ["homecare", "home_care", "home care", "skincare", "topical", "otc", "at_home", "at-home", "at home"];
function isHomecareCategory(category) {
  if (!category) return false;
  const c = String(category).toLowerCase();
  return HOMECARE_CATEGORY_HINTS.some(h => c.includes(h));
}

// TODO: naive substring match of treatment category against contraindication text — start simple,
// revisit with a proper category/keyword taxonomy from backend if this proves too fuzzy.
function hasContraindicationOverlap(category, contraindications) {
  if (!category) return false;
  const cat = String(category).toLowerCase();
  return contraindications.some(c => {
    const text = typeof c === "string" ? c : (c?.name || c?.flag || c?.reason || c?.message || "");
    return text && String(text).toLowerCase().includes(cat);
  });
}

function TreatmentCard({ rank, title, category, description, addresses_concern, notes, contraindicationFlag }) {
  return (
    <div style={{
      padding: "14px 16px", borderRadius: 10,
      background: "var(--surface)", border: "1px solid var(--border)",
      display: "flex", flexDirection: "column", gap: 8,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{
          width: 26, height: 26, borderRadius: "50%", flexShrink: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "var(--teal-subtle)", color: "var(--teal)",
          fontSize: 12, fontWeight: 800, fontFamily: "var(--font-mono)",
        }}>{rank ?? "–"}</span>
        <span style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)", flex: 1 }}>{title}</span>
        {contraindicationFlag && (
          <span title="Possible contraindication on file for this category" style={{ fontSize: 15, color: "var(--red)", flexShrink: 0 }}>⚠</span>
        )}
      </div>
      {(category || addresses_concern) && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {category && (
            <span style={{ padding: "3px 9px", borderRadius: 4, fontSize: 11.5, background: "var(--teal-subtle)", color: "var(--teal)", border: "1px solid var(--teal)" }}>{category}</span>
          )}
          {addresses_concern && (
            <span style={{ padding: "3px 9px", borderRadius: 4, fontSize: 11.5, background: "var(--bg)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}>
              {typeof addresses_concern === "string" ? `Addresses: ${addresses_concern}` : "Addresses your concern"}
            </span>
          )}
        </div>
      )}
      {description && (
        <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, margin: 0 }}>{description}</p>
      )}
      {notes && (
        <div style={{ fontSize: 12, color: "var(--text-muted)", fontStyle: "italic", lineHeight: 1.5 }}>{notes}</div>
      )}
    </div>
  );
}

function TreatmentSection({ title, items, contraindications }) {
  if (items.length === 0) return null;
  return (
    <SectionCard title={title}>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {items.map((r, i) => (
          <TreatmentCard
            key={i}
            rank={r.rank ?? i + 1}
            title={r.title}
            category={r.category}
            description={r.description}
            addresses_concern={r.addresses_concern}
            notes={r.notes}
            contraindicationFlag={hasContraindicationOverlap(r.category, contraindications)}
          />
        ))}
      </div>
    </SectionCard>
  );
}

function TreatmentTab({ analysis, onNavigateToClinical }) {
  const contras = Array.isArray(analysis.contraindications) ? analysis.contraindications : [];
  const rawInClinic = Array.isArray(analysis.in_clinic_recommendations) ? analysis.in_clinic_recommendations : [];
  const rawHomecare = Array.isArray(analysis.homecare_recommendations) ? analysis.homecare_recommendations : [];
  const fallbackRecs = Array.isArray(analysis.treatment_recommendations) ? analysis.treatment_recommendations : [];

  const inClinic = (rawInClinic.length > 0 ? rawInClinic : fallbackRecs.filter(r => !isHomecareCategory(r.category)))
    .slice().sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99));
  const homecare = (rawHomecare.length > 0 ? rawHomecare : fallbackRecs.filter(r => isHomecareCategory(r.category)))
    .slice().sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99));

  if (!inClinic.length && !homecare.length && !contras.length) {
    return <EmptyState message="No treatment recommendations available." />;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <TreatmentSection title="In-Clinic Recommendations" items={inClinic} contraindications={contras} />
      <TreatmentSection title="Homecare Recommendations" items={homecare} contraindications={contras} />

      {contras.length > 0 && onNavigateToClinical && (
        <button type="button" onClick={onNavigateToClinical} style={{
          alignSelf: "flex-start", background: "none", border: "none", padding: 0,
          color: "var(--teal)", fontSize: 12, fontWeight: 600, cursor: "pointer",
          fontFamily: "var(--font-body)",
        }}>
          ⚠ View full contraindication details in Clinical Intel →
        </button>
      )}

    </div>
  );
}

// ── Intake Data Tab ──
function IntakeTab({ patient, session }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Medical history */}
      {session?.medical_history && (
        <>
          {Object.keys(session.medical_history.conditions || {}).some(k => session.medical_history.conditions[k]) && (
            <SectionCard title="Medical Conditions">
              <FlagGrid data={session.medical_history.conditions} />
            </SectionCard>
          )}
          {Object.keys(session.medical_history.medication_flags || {}).some(k => session.medical_history.medication_flags[k]) && (
            <SectionCard title="Medication Flags">
              <FlagGrid data={session.medical_history.medication_flags} />
            </SectionCard>
          )}
        </>
      )}

      {/* Allergies & lifestyle */}
      {session?.allergies_lifestyle && (
        <>
          {Object.keys(session.allergies_lifestyle.known_allergies || {}).some(k => session.allergies_lifestyle.known_allergies[k]) && (
            <SectionCard title="Known Allergies">
              <FlagGrid data={session.allergies_lifestyle.known_allergies} />
            </SectionCard>
          )}
          {(session.allergies_lifestyle.lifestyle_factors || []).length > 0 && (
            <SectionCard title="Lifestyle Factors">
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {session.allergies_lifestyle.lifestyle_factors.map((f, i) => (
                  <span key={i} style={{ padding: "4px 10px", borderRadius: 5, fontSize: 12, fontWeight: 500, background: "var(--bg)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}>
                    {f.replace(/_/g, " ")}
                  </span>
                ))}
              </div>
            </SectionCard>
          )}
          {session.allergies_lifestyle.other_allergies && (
            <SectionCard title="Other Allergies">
              <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>{session.allergies_lifestyle.other_allergies}</p>
            </SectionCard>
          )}
        </>
      )}

      {/* Skin profile */}
      {session?.skin_profile && (
        <SectionCard title="Skin Profile">
          <DataGrid data={{
            "Skin Type": session.skin_profile.skin_type,
            "SPF Usage": session.skin_profile.spf_usage,
            "Skincare Routine": session.skin_profile.skincare_routine || null,
            "Previous Treatments": (session.skin_profile.previous_treatments || []).join(", ") || null,
          }} />
        </SectionCard>
      )}

      {/* Consent */}
      {session?.consent && (
        <SectionCard title="Consent">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
            {[
              ["Photo Consent", session.consent.photo],
              ["HIPAA", session.consent.hipaa],
              ["Side Effects", session.consent.side_effects],
              ["Communications", session.consent.comms],
              ["Marketing", session.consent.marketing],
            ].map(([label, val]) => (
              <div key={label} style={{ padding: "8px 10px", borderRadius: 6, background: val ? "var(--green-subtle)" : "var(--bg)", border: `1px solid ${val ? "var(--green)" : "var(--border)"}`, display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ color: val ? "var(--green)" : "var(--text-muted)", fontSize: 13 }}>{val ? "✓" : "—"}</span>
                <span style={{ fontSize: 12, color: val ? "var(--green)" : "var(--text-muted)", fontWeight: val ? 600 : 400 }}>{label}</span>
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </div>
  );
}

// ── Reusable bits ──

function SectionCard({ title, children }) {
  return (
    <div style={{
      background: "var(--surface)", border: "1px solid var(--border)",
      borderRadius: 10, overflow: "hidden",
    }}>
      <div style={{
        padding: "12px 16px", borderBottom: "1px solid var(--border)",
        fontSize: 11.5, fontWeight: 700, textTransform: "uppercase",
        letterSpacing: "0.07em", color: "var(--text-secondary)",
        background: "var(--bg)",
      }}>{title}</div>
      <div style={{ padding: "14px 16px" }}>{children}</div>
    </div>
  );
}

function ScoreBadge({ score }) {
  const color = score >= 7.5 ? "var(--green)" : score >= 5.5 ? "var(--teal)" : score >= 4 ? "var(--amber)" : "var(--red)";
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{
        width: 72, height: 72, borderRadius: "50%",
        border: `3px solid ${color}`,
        background: `${color}12`,
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
      }}>
        <div style={{ fontSize: 22, fontWeight: 800, color, fontFamily: "var(--font-display)", lineHeight: 1 }}>{score.toFixed(1)}</div>
        <div style={{ fontSize: 9.5, color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Score</div>
      </div>
    </div>
  );
}


function cvValue(v) {
  if (v == null) return null;
  if (typeof v === "number") return v;
  if (typeof v === "object") {
    // MakeupAR returns {ui_score, raw_score} — ui_score is 0-100 display value
    return v.ui_score ?? v.raw_score ?? null;
  }
  return null;
}
function CVBar({ label, value, desc }) {
  const pct = Math.min(100, cvValue(value) ?? 0);
  const value_display = cvValue(value);
  // MakeupAR ui_score: higher = healthier skin, so green at top, red at bottom
  const color = pct >= 80 ? "var(--green)" : pct >= 55 ? "var(--amber)" : "var(--red)";
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>{label}</span>
        <span style={{ fontSize: 13, fontWeight: 700, color, fontFamily: "var(--font-mono)" }}>{value_display != null ? Math.round(value_display) : "—"}</span>
      </div>
      <div style={{ height: 6, background: "var(--border)", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 3, transition: "width 0.5s" }} />
      </div>
      {desc && <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 3 }}>{desc}</div>}
    </div>
  );
}

function CVMetricRow({ label, value, max }) {
  const num = cvValue(value);
  const pct = num != null ? (num / (max || 100)) * 100 : 0;
  // MakeupAR ui_score: higher = healthier
  const color = pct >= 80 ? "var(--green)" : pct >= 55 ? "var(--amber)" : "var(--red)";
  return (
    <div style={{
      padding: "10px 12px", background: "var(--bg)", borderRadius: 7, border: "1px solid var(--border)",
    }}>
      <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 18, fontWeight: 700, color, fontFamily: "var(--font-display)" }}>{num != null ? Math.round(num) : "—"}</div>
    </div>
  );
}

function ClassRow({ label, value, desc }) {
  return (
    <div style={{ padding: "10px 12px", background: "var(--bg)", borderRadius: 7, border: "1px solid var(--border)" }}>
      <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-muted)", marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{value}</div>
      {desc && <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2, lineHeight: 1.4 }}>{desc}</div>}
    </div>
  );
}

function ConcernCard({ concern: c }) {
  const [open, setOpen] = useState(false);
  const sev = c.severity || "mild";
  const sevC = { notable: "var(--red)", moderate: "var(--amber)", mild: "var(--green)", severe: "var(--red)" }[sev] || "var(--teal)";
  return (
    <div style={{
      border: "1px solid var(--border)", borderRadius: 8,
      overflow: "hidden",
    }}>
      <div
        onClick={() => setOpen(o => !o)}
        style={{
          padding: "12px 14px", cursor: "pointer",
          display: "flex", alignItems: "center", gap: 10,
          background: open ? "var(--bg)" : "var(--surface)",
        }}
      >
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: sevC, flexShrink: 0 }} />
        <span style={{ flex: 1, fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{c.name || c.concern}</span>
        {c.zone && <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{c.zone}</span>}
        <span style={{
          padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600,
          background: `${sevC}18`, color: sevC,
          textTransform: "capitalize",
        }}>{sev}</span>
        <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="var(--text-muted)" strokeWidth="2" style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform 0.15s" }}>
          <path d="M2 4l3.5 3.5L9 4"/>
        </svg>
      </div>
      {open && (
        <div style={{ padding: "12px 14px", borderTop: "1px solid var(--border)", background: "var(--bg)" }}>
          {c.description && <p style={{ fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.7, marginBottom: c.confidence != null ? 10 : 0 }}>{c.description}</p>}
          {c.confidence != null && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, color: "var(--text-muted)", marginBottom: 4 }}>
                <span>AI Confidence</span><span>{c.confidence}%</span>
              </div>
              <div style={{ height: 4, background: "var(--border)", borderRadius: 2 }}>
                <div style={{ width: `${c.confidence}%`, height: "100%", background: "var(--teal)", borderRadius: 2 }} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function FlagGrid({ data }) {
  if (!data) return null;
  const active = Object.entries(data).filter(([_, v]) => v);
  if (!active.length) return <div style={{ fontSize: 12, color: "var(--text-muted)" }}>None reported</div>;
  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
      {active.map(([k]) => (
        <span key={k} style={{ padding: "4px 10px", borderRadius: 5, fontSize: 12, fontWeight: 500, background: "var(--amber-subtle)", color: "var(--amber)", border: "1px solid var(--amber)" }}>
          {k.replace(/_/g, " ")}
        </span>
      ))}
    </div>
  );
}

function safeDisplay(v) {
  if (v == null) return null;
  if (typeof v === "boolean") return v ? "Yes" : null;
  if (typeof v === "string") return v || null;
  if (typeof v === "number") return String(v);
  if (Array.isArray(v)) {
    if (v.length === 0) return null;
    // Array of primitives → join; array of objects → JSON
    return v.every(i => typeof i !== "object") ? v.join(", ") : JSON.stringify(v);
  }
  if (typeof v === "object") {
    // Nested object — render as indented sub-keys
    const entries = Object.entries(v).filter(([, val]) => val != null && val !== false && val !== "");
    if (!entries.length) return null;
    return entries.map(([k, val]) => `${k.replace(/_/g, " ")}: ${safeDisplay(val)}`).join(" · ");
  }
  return String(v);
}

function DataGrid({ data }) {
  if (!data || typeof data !== "object") return null;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8 }}>
      {Object.entries(data).map(([k, v]) => {
        const displayV = safeDisplay(v);
        if (displayV == null) return null;
        return (
          <div key={k} style={{ padding: "8px 10px", background: "var(--bg)", borderRadius: 6, border: "1px solid var(--border)" }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-muted)", marginBottom: 2 }}>
              {k.replace(/_/g, " ")}
            </div>
            <div style={{ fontSize: 13, color: "var(--text-primary)" }}>{displayV}</div>
          </div>
        );
      })}
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div style={{
      background: "var(--surface)", border: "1px solid var(--border)",
      borderRadius: 10, padding: "48px 24px", textAlign: "center",
    }}>
      <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{message}</div>
    </div>
  );
}

// ── Constants ──
const CV_METRICS = [
  { key: "hd_wrinkle", label: "Wrinkles", max: 100, desc: "Surface wrinkle density (MakeupAR CV)" },
  { key: "hd_pore", label: "Pore Visibility", max: 100, desc: "Enlarged pore detection" },
  { key: "hd_acne", label: "Acne / Blemishes", max: 100, desc: "Active blemish severity" },
  { key: "hd_age_spot", label: "Age Spots", max: 100, desc: "Hyperpigmentation / age spot coverage" },
];


const FITZPATRICK_ROMAN = { 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI" };
function toRoman(v) {
  if (!v && v !== 0) return null;
  return FITZPATRICK_ROMAN[parseInt(v)] || String(v);
}
const FITZPATRICK_DESC = {
  "I": "Always burns, never tans",
  "II": "Usually burns, tans minimally",
  "III": "Sometimes burns, tans uniformly",
  "IV": "Burns minimally, always tans",
  "V": "Rarely burns, tans profusely",
  "VI": "Never burns, deeply pigmented",
};

const GLOGAU_DESC = {
  "I": "No wrinkles — mild photoaging",
  "II": "Wrinkles in motion — moderate",
  "III": "Wrinkles at rest — advanced",
  "IV": "Only wrinkles — severe",
};

// analysis.fitzpatrick_type / glogau_class are the source of truth; patient.fitzpatrick /
// patient.glogau are used only when the analysis hasn't populated its own classification yet.
function getFitzpatrick(analysis, patient) {
  const type = analysis.fitzpatrick_type ?? patient.fitzpatrick ?? null;
  const roman = toRoman(type);
  return { type, description: analysis.fitzpatrick_description || FITZPATRICK_DESC[roman] || "" };
}
function getGlogau(analysis, patient) {
  const cls = analysis.glogau_class ?? patient.glogau ?? null;
  return { class: cls, description: analysis.glogau_description || GLOGAU_DESC[cls] || "" };
}

function formatDateTime(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
}
