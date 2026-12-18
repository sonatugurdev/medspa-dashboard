import { useMemo } from "react";

const CONSULT_STAGES = ["consult_requested", "consult_booked", "converted"];
const AGE_BUCKETS = [[18, 24], [25, 34], [35, 44], [45, 54], [55, 200]];

export default function OverviewPanel({ patients, contacts, loading, onSelectPatient, onMessagePatient, onViewAllPatients, search }) {
  const data = useMemo(() => {
    const total = patients.length;
    const analyzed = patients.filter(p => p.latest_score != null).length;
    const highPriority = patients.filter(p => p.latest_score != null && p.latest_score < 4.5).length;
    const unanalyzed = total - analyzed;

    // Potential pipeline: assessed count × avg estimated value × assumed conversion rate
    const valued = patients.filter(p => p.potential_value != null);
    const avgValue = valued.length ? Math.round(valued.reduce((s, p) => s + p.potential_value, 0) / valued.length) : 0;
    const conversionRate = 0.2;
    const pipeline = Math.round(analyzed * avgValue * conversionRate);

    // Consult requests are two independent signals for the same real-world event:
    // (1) IntakeSession.consult_requested_at — set automatically when a patient clicks
    //     "Book My Consultation" at the end of the AI intake flow. This is the primary,
    //     reliable signal for anyone who's gone through intake.
    // (2) Contact.stage manually progressed by staff into the CRM pipeline — covers
    //     leads who ask to book without ever completing intake, so have no
    //     consult_requested_at (or patient record) at all.
    // A patient who triggers (1) is excluded from (2) so they only show up once.
    const patientsById = new Map(patients.map(p => [p.id, p]));

    const fromIntake = patients
      .filter(p => p.consult_requested_at != null)
      .map(p => ({
        key: `patient-${p.id}`,
        id: p.id,
        name: p.name,
        email: p.email,
        top_concern: p.top_concern,
        potential_value: p.potential_value,
        last_session_at: p.last_session_at,
        contact_stage: p.contact_stage,
        requested_at: p.consult_requested_at,
      }));
    const intakePatientIds = new Set(fromIntake.map(p => p.id));

    const fromCrmStage = (contacts || [])
      .filter(c => CONSULT_STAGES.includes(c.stage))
      .filter(c => !(c.patient_id && intakePatientIds.has(c.patient_id)))
      .map(c => {
        const matched = c.patient_id ? patientsById.get(c.patient_id) : null;
        return {
          key: `contact-${c.id}`,
          id: matched?.id || null,
          name: `${c.first_name || ""} ${c.last_name || ""}`.trim() || "Unknown",
          email: c.email,
          top_concern: matched?.top_concern || null,
          potential_value: matched?.potential_value ?? null,
          last_session_at: matched?.last_session_at || null,
          contact_stage: c.stage,
          requested_at: matched?.consult_requested_at || c.created_at || null,
        };
      });

    const consultRequests = [...fromIntake, ...fromCrmStage]
      .sort((a, b) => new Date(b.requested_at || 0) - new Date(a.requested_at || 0));
    const consultValueRealized = consultRequests.reduce((s, p) => s + (p.potential_value || 0), 0);

    // High-value leads: not yet in the consult pipeline by either signal, ranked by
    // estimated value. Scoped to intake patients since a value estimate requires a
    // plan or budget_range.
    const highValueLeads = patients
      .filter(p => p.consult_requested_at == null && !CONSULT_STAGES.includes(p.contact_stage) && p.potential_value != null)
      .sort((a, b) => b.potential_value - a.potential_value);

    // Top concerns frequency ("what patients want most")
    const concernMap = {};
    patients.forEach(p => { if (p.top_concern) concernMap[p.top_concern] = (concernMap[p.top_concern] || 0) + 1; });
    const topConcerns = Object.entries(concernMap).sort((a, b) => b[1] - a[1]).slice(0, 5);

    // Age distribution
    const ageDistribution = AGE_BUCKETS.map(([lo, hi]) => ({
      label: hi >= 200 ? `${lo}+` : `${lo}–${hi}`,
      count: patients.filter(p => p.age != null && p.age >= lo && p.age <= hi).length,
    }));

    // Lead source quality (avg score by source, for insight copy)
    const sourceMap = {};
    patients.forEach(p => {
      if (!p.source) return;
      if (!sourceMap[p.source]) sourceMap[p.source] = { count: 0, scoreSum: 0, scored: 0 };
      sourceMap[p.source].count += 1;
      if (p.latest_score != null) { sourceMap[p.source].scoreSum += p.latest_score; sourceMap[p.source].scored += 1; }
    });
    const bestSource = Object.entries(sourceMap)
      .filter(([, v]) => v.scored > 0)
      .map(([source, v]) => ({ source, count: v.count, avgScore: v.scoreSum / v.scored }))
      .sort((a, b) => b.avgScore - a.avgScore)[0] || null;

    // Recent momentum (last 30 days vs the 30 days before that)
    const now = Date.now();
    const recent30 = patients.filter(p => p.last_session_at && (now - new Date(p.last_session_at)) <= 30 * 86400000).length;
    const prior30 = patients.filter(p => {
      if (!p.last_session_at) return false;
      const age = now - new Date(p.last_session_at);
      return age > 30 * 86400000 && age <= 60 * 86400000;
    }).length;

    // Priority patients: lowest scores, most in need of follow-up
    const priority = [...patients]
      .filter(p => p.latest_score != null)
      .sort((a, b) => a.latest_score - b.latest_score)
      .slice(0, 5);

    const scored = patients.filter(p => p.latest_score != null);
    const avgScore = scored.length ? (scored.reduce((s, p) => s + p.latest_score, 0) / scored.length).toFixed(1) : null;

    const scoreBuckets = { "Excellent (8–10)": 0, "Good (6–8)": 0, "Fair (4–6)": 0, "Needs Attention (<4)": 0 };
    patients.forEach(p => {
      if (p.latest_score == null) return;
      if (p.latest_score >= 8) scoreBuckets["Excellent (8–10)"]++;
      else if (p.latest_score >= 6) scoreBuckets["Good (6–8)"]++;
      else if (p.latest_score >= 4) scoreBuckets["Fair (4–6)"]++;
      else scoreBuckets["Needs Attention (<4)"]++;
    });

    return {
      total, analyzed, highPriority, unanalyzed, pipeline, avgValue, conversionRate,
      consultRequests, consultValueRealized, highValueLeads, topConcerns, ageDistribution,
      bestSource, recent30, prior30, priority, avgScore, scoreBuckets,
    };
  }, [patients, contacts]);

  const insights = useMemo(() => {
    const list = [];
    if (data.recent30 > 0) {
      const pct = data.prior30 > 0 ? Math.round(((data.recent30 - data.prior30) / data.prior30) * 100) : null;
      list.push({
        type: "teal",
        title: `${data.recent30} assessment${data.recent30 > 1 ? "s" : ""} completed in the last 30 days`,
        desc: pct != null
          ? `${pct >= 0 ? "Up" : "Down"} ${Math.abs(pct)}% from the previous 30-day period.`
          : `Your practice's newest activity window — keep the momentum going.`,
      });
    }
    if (data.bestSource) {
      list.push({
        type: "info",
        title: `"${data.bestSource.source}" is bringing in your highest-quality leads`,
        desc: `Average skin score of ${data.bestSource.avgScore.toFixed(1)} across ${data.bestSource.count} patient${data.bestSource.count > 1 ? "s" : ""} from this source.`,
      });
    }
    const topAge = [...data.ageDistribution].sort((a, b) => b.count - a.count)[0];
    if (topAge && topAge.count > 0) {
      list.push({
        type: "teal",
        title: `Patients aged ${topAge.label} drive the most volume`,
        desc: `${topAge.count} of ${data.total} patients fall in this age range — your largest segment.`,
      });
    }
    if (data.highPriority > 0) {
      list.push({
        type: "warn",
        title: `${data.highPriority} patient${data.highPriority > 1 ? "s" : ""} need immediate attention`,
        desc: `Skin scores below 4.5 — recommend scheduling follow-up consultations.`,
      });
    }
    if (data.unanalyzed > 0) {
      list.push({
        type: "info",
        title: `${data.unanalyzed} patient${data.unanalyzed > 1 ? "s" : ""} haven't been analyzed yet`,
        desc: `Completing AI skin analysis could reveal treatment opportunities.`,
      });
    }
    if (data.topConcerns[0]) {
      list.push({
        type: "teal",
        title: `"${data.topConcerns[0][0]}" is your most common patient concern`,
        desc: `${data.topConcerns[0][1]} patient${data.topConcerns[0][1] > 1 ? "s" : ""} share this as their top skin concern.`,
      });
    }
    while (list.length < 3) {
      list.push({
        type: "teal",
        title: `Average skin score across practice: ${data.avgScore || "—"}`,
        desc: `Based on ${data.analyzed} analyzed patients. Track this over time to measure treatment effectiveness.`,
      });
    }
    return list.slice(0, 3);
  }, [data]);

  return (
    <div style={{ maxWidth: 1200 }}>
      {/* Page header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 400, color: "var(--text-primary)", letterSpacing: "-0.02em", marginBottom: 4 }}>
          Home
        </h1>
        <p style={{ fontSize: 13.5, color: "var(--text-muted)" }}>
          Patient intelligence across your full practice
          {search && ` · Filtering for "${search}"`}
        </p>
      </div>

      {/* KPI tiles */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 24 }}>
        <KPITile
          label="Potential Pipeline"
          value={loading ? "—" : formatMoney(data.pipeline)}
          sub={loading ? "" : `${data.analyzed} assessed × ${formatMoney(data.avgValue)} avg value × ${Math.round(data.conversionRate * 100)}% expected conversion`}
          accent
        />
        <KPITile label="Assessed" value={loading ? "—" : data.analyzed} sub="Patients assessed" />
        <KPITile
          label="Consults Requested"
          value={loading ? "—" : data.consultRequests.length}
          sub={loading ? "" : `${formatMoney(data.consultValueRealized)} of potential value in motion`}
        />
      </div>

      {/* Insights row */}
      {!loading && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 24 }}>
          {insights.map((ins, i) => <InsightCard key={i} insight={ins} />)}
        </div>
      )}

      {/* Patients who requested a consult */}
      <div style={{ ...card, marginBottom: 20 }}>
        <div style={cardHead}>
          <div>
            <div style={cardTitle}>Patients who requested a consult ({data.consultRequests.length})</div>
            <div style={cardSub}>Contacts in your pipeline ready to be followed up on.</div>
          </div>
          <button onClick={onViewAllPatients} style={linkBtn}>View all →</button>
        </div>
        {loading ? (
          <div style={{ padding: "40px 20px", textAlign: "center", color: "var(--text-muted)", fontSize: 13 }}>Loading…</div>
        ) : data.consultRequests.length === 0 ? (
          <div style={{ padding: "40px 20px", textAlign: "center", color: "var(--text-muted)", fontSize: 13 }}>No consult requests yet.</div>
        ) : data.consultRequests.slice(0, 5).map((p, i, arr) => (
          <LeadRow
            key={p.key}
            patient={p}
            isLast={i === arr.length - 1}
            onClick={() => onSelectPatient(patients.find(pt => pt.id === p.id) || {
              id: p.id,
              name: p.name,
              email: p.email,
              top_concern: p.top_concern,
              contact_stage: p.contact_stage,
              consult_requested_at: p.requested_at,
              last_session_at: p.last_session_at,
            })}
            onMessage={() => onMessagePatient({ id: p.id, name: p.name, email: p.email })}
          />
        ))}
      </div>

      {/* High-value leads */}
      <div style={{ ...card, marginBottom: 20 }}>
        <div style={cardHead}>
          <div>
            <div style={cardTitle}>High-value leads ({data.highValueLeads.length})</div>
            <div style={cardSub}>Not booked yet — worth a follow-up, ranked by estimated value.</div>
          </div>
          <button onClick={onViewAllPatients} style={linkBtn}>View all →</button>
        </div>
        {loading ? (
          <div style={{ padding: "40px 20px", textAlign: "center", color: "var(--text-muted)", fontSize: 13 }}>Loading…</div>
        ) : data.highValueLeads.length === 0 ? (
          <div style={{ padding: "40px 20px", textAlign: "center", color: "var(--text-muted)", fontSize: 13 }}>Nothing to show yet.</div>
        ) : data.highValueLeads.slice(0, 5).map((p, i, arr) => (
          <LeadRow key={p.id} patient={p} isLast={i === arr.length - 1} onClick={() => onSelectPatient(p)} onMessage={() => onMessagePatient(p)} />
        ))}
      </div>

      {/* Two-column: what patients want + age distribution */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
        <div style={card}>
          <div style={cardHead}>
            <div style={cardTitle}>What your patients want most</div>
            <div style={cardSub}>Top treatments by patient interest.</div>
          </div>
          <div style={{ padding: "14px 18px" }}>
            {data.topConcerns.length === 0 ? (
              <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>No data yet.</div>
            ) : data.topConcerns.map(([concern, count], i) => {
              const max = data.topConcerns[0][1];
              return (
                <BarRow key={concern} label={concern} count={count} max={max} color="var(--teal)" last={i === data.topConcerns.length - 1} />
              );
            })}
          </div>
        </div>

        <div style={card}>
          <div style={cardHead}>
            <div style={cardTitle}>Age distribution</div>
            <div style={cardSub}>Age bands of assessed patients.</div>
          </div>
          <div style={{ padding: "14px 18px" }}>
            {data.ageDistribution.every(b => b.count === 0) ? (
              <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>No data yet.</div>
            ) : data.ageDistribution.map((b, i) => {
              const max = Math.max(...data.ageDistribution.map(x => x.count), 1);
              return (
                <BarRow key={b.label} label={b.label} count={b.count} max={max} color="var(--teal)" last={i === data.ageDistribution.length - 1} />
              );
            })}
          </div>
        </div>
      </div>

      {/* Two-column: priority patients + score distribution */}
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 20 }}>
        <div style={card}>
          <div style={cardHead}>
            <div>
              <div style={cardTitle}>Patients needing attention</div>
              <div style={cardSub}>Lowest skin scores — prioritized for follow-up.</div>
            </div>
            <button onClick={onViewAllPatients} style={linkBtn}>View all patients →</button>
          </div>

          {loading ? (
            <div style={{ padding: "40px 20px", textAlign: "center", color: "var(--text-muted)", fontSize: 13 }}>Loading…</div>
          ) : data.priority.length === 0 ? (
            <div style={{ padding: "40px 20px", textAlign: "center", color: "var(--text-muted)", fontSize: 13 }}>No analyzed patients yet.</div>
          ) : data.priority.map((p, i) => (
            <div key={p.id} onClick={() => onSelectPatient(p)} style={{
              display: "grid", gridTemplateColumns: "36px 1fr auto auto",
              alignItems: "center", gap: 12,
              padding: "12px 18px",
              borderBottom: i < data.priority.length - 1 ? "1px solid var(--border)" : "none",
              cursor: "pointer",
            }}
              onMouseEnter={e => e.currentTarget.style.background = "var(--bg)"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              <Avatar name={p.name} size={36} />
              <div>
                <div style={{ fontWeight: 600, fontSize: 13.5, color: "var(--text-primary)" }}>{p.name}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 1 }}>
                  {p.top_concern || "No concern noted"}
                  {p.last_session_at && ` · ${timeAgo(p.last_session_at)}`}
                </div>
              </div>
              <UrgencyPill score={p.latest_score} />
              <ScoreBadge score={p.latest_score} />
            </div>
          ))}
        </div>

        <div style={card}>
          <div style={cardHead}>
            <div style={cardTitle}>Score distribution</div>
          </div>
          <div style={{ padding: "14px 18px" }}>
            {Object.entries(data.scoreBuckets).map(([label, count], i, arr) => {
              const colors = ["var(--green)", "var(--teal)", "var(--amber)", "var(--red)"];
              const max = Math.max(...Object.values(data.scoreBuckets), 1);
              return (
                <BarRow key={label} label={label} count={count} max={max} color={colors[i]} last={i === arr.length - 1} />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function LeadRow({ patient: p, isLast, onClick, onMessage }) {
  return (
    <div
      onClick={onClick}
      style={{
        display: "grid", gridTemplateColumns: "36px 1fr auto auto",
        alignItems: "center", gap: 12,
        padding: "12px 18px",
        borderBottom: isLast ? "none" : "1px solid var(--border)",
        cursor: onClick ? "pointer" : "default",
      }}
      onMouseEnter={e => { if (onClick) e.currentTarget.style.background = "var(--bg)"; }}
      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
    >
      <Avatar name={p.name} size={36} />
      <div>
        <div style={{ fontWeight: 600, fontSize: 13.5, color: "var(--text-primary)" }}>{p.name}</div>
        <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 1 }}>
          {p.top_concern || (p.contact_stage ? stageLabel(p.contact_stage) : "No concern noted")}
          {p.last_session_at && ` · ${timeAgo(p.last_session_at)}`}
        </div>
      </div>
      <div style={{ fontSize: 13, fontWeight: 700, color: p.potential_value != null ? "var(--teal)" : "var(--text-muted)", fontFamily: "var(--font-mono)", minWidth: 60, textAlign: "right" }}>
        {p.potential_value != null ? formatMoney(p.potential_value) : "—"}
      </div>
      <button onClick={e => { e.stopPropagation(); onMessage(); }} style={{
        padding: "5px 10px", borderRadius: 6, fontSize: 11.5, fontWeight: 600,
        border: "1px solid var(--border)", background: "var(--surface)",
        color: "var(--text-secondary)", cursor: "pointer", fontFamily: "var(--font-body)",
      }}>Message</button>
    </div>
  );
}

function BarRow({ label, count, max, color, last }) {
  return (
    <div style={{ marginBottom: last ? 0 : 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 12.5 }}>
        <span style={{ color: "var(--text-secondary)", fontWeight: 500 }}>{label}</span>
        <span style={{ color: "var(--text-muted)" }}>{count}</span>
      </div>
      <div style={{ background: "var(--bg)", height: 6, borderRadius: 3, overflow: "hidden" }}>
        <div style={{ width: `${max ? (count / max) * 100 : 0}%`, height: "100%", background: color, borderRadius: 3 }} />
      </div>
    </div>
  );
}

function Avatar({ name, size }) {
  const hue = (name.charCodeAt(0) * 7) % 360;
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", flexShrink: 0,
      background: `hsl(${hue}, 40%, 88%)`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.32, fontWeight: 700,
      color: `hsl(${hue}, 50%, 30%)`,
    }}>
      {name.split(" ").map(n => n[0]).join("").slice(0, 2)}
    </div>
  );
}

function InsightCard({ insight }) {
  const colors = {
    warn: { bg: "var(--amber-subtle)", border: "#f5d9a0", dot: "var(--amber)", text: "var(--amber)" },
    info: { bg: "var(--sage-subtle)", border: "#c9d9cf", dot: "var(--sage)", text: "var(--sage)" },
    teal: { bg: "var(--accent-subtle)", border: "var(--champagne)", dot: "var(--accent)", text: "var(--accent)" },
  };
  const c = colors[insight.type];
  return (
    <div style={{ background: c.bg, border: `1px solid ${c.border}`, borderRadius: 12, padding: "16px 18px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: c.dot, flexShrink: 0 }} />
        <div style={{ fontWeight: 600, fontSize: 13.5, color: "var(--text-primary)", lineHeight: 1.35 }}>{insight.title}</div>
      </div>
      <div style={{ fontSize: 12.5, color: "var(--text-muted)", lineHeight: 1.5, paddingLeft: 16 }}>{insight.desc}</div>
    </div>
  );
}

function KPITile({ label, value, sub, accent, warn }) {
  return (
    <div style={{
      background: "var(--surface-raised)", borderRadius: 16, padding: "16px 18px",
      border: warn ? "1px solid #ead7b4" : "1px solid var(--border)",
      borderLeft: warn ? "4px solid var(--amber)" : accent ? "4px solid var(--accent)" : "1px solid var(--border)",
      boxShadow: "var(--shadow-soft)",
    }}>
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 8 }}>{label}</div>
      <div style={{
        fontFamily: "var(--font-display)", fontSize: 30, lineHeight: 1,
        color: warn ? "var(--amber)" : accent ? "var(--teal)" : "var(--text-primary)",
      }}>{value}</div>
      <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 7, minHeight: 15 }}>{sub}</div>
    </div>
  );
}

function UrgencyPill({ score }) {
  if (score == null) return <span style={{ fontSize: 11.5, fontWeight: 600, padding: "3px 8px", borderRadius: 999, background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text-muted)" }}>No scan</span>;
  if (score < 4) return <span style={{ fontSize: 11.5, fontWeight: 600, padding: "3px 8px", borderRadius: 999, background: "var(--red-subtle)", border: "1px solid #f5c6c6", color: "var(--red)" }}>High priority</span>;
  if (score < 5.5) return <span style={{ fontSize: 11.5, fontWeight: 600, padding: "3px 8px", borderRadius: 999, background: "var(--amber-subtle)", border: "1px solid #f5d9a0", color: "var(--amber)" }}>Follow-up</span>;
  return <span style={{ fontSize: 11.5, fontWeight: 600, padding: "3px 8px", borderRadius: 999, background: "var(--green-subtle)", border: "1px solid #bbddd0", color: "var(--green)" }}>On track</span>;
}

function ScoreBadge({ score }) {
  if (score == null) return <span style={{ fontSize: 12, color: "var(--text-muted)", fontFamily: "var(--font-mono)", minWidth: 32, textAlign: "right" }}>—</span>;
  const color = score >= 7.5 ? "var(--green)" : score >= 5.5 ? "var(--teal)" : score >= 4 ? "var(--amber)" : "var(--red)";
  return (
    <div style={{
      width: 34, height: 34, borderRadius: "50%",
      border: `2px solid ${color}`, background: `${color}15`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: 11, fontWeight: 700, color, fontFamily: "var(--font-mono)",
    }}>
      {score.toFixed(1)}
    </div>
  );
}

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso);
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

function stageLabel(stage) {
  return stage.split("_").map(w => w[0].toUpperCase() + w.slice(1)).join(" ");
}

function formatMoney(n) {
  if (n == null) return "—";
  return `$${Math.round(n).toLocaleString()}`;
}

// Shared styles
const card = { background: "var(--surface-raised)", border: "1px solid var(--border)", borderRadius: 16, overflow: "hidden", boxShadow: "var(--shadow-card)" };
const cardHead = { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 18px", borderBottom: "1px solid var(--border)" };
const cardTitle = { fontFamily: "var(--font-display)", fontSize: 16, color: "var(--text-primary)", fontWeight: 400 };
const cardSub = { fontSize: 12, color: "var(--text-muted)", marginTop: 1 };
const linkBtn = { background: "none", border: "none", cursor: "pointer", color: "var(--teal)", fontSize: 12.5, fontWeight: 600, fontFamily: "var(--font-body)", padding: 0, whiteSpace: "nowrap" };
