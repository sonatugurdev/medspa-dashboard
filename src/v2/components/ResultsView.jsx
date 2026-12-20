import Avatar from "./Avatar";

export default function ResultsView({
  clinicName,
  period,
  onPeriod,
  results,
  deltas,
  wins,
  peopleById,
  onOpenProfile,
  demo,
}) {
  const r = results || {};
  const n = (x) => (x == null ? "—" : Number(x).toLocaleString("en-US"));
  const maxStep = r.scans || 1;

  return (
    <div className="page">
      <div className="res-head">
        <div>
          <h1 className="greet">Glowa Results <span className="dotsep">·</span> <em>{clinicName}</em></h1>
          <p className="subgreet">How Glowa is growing {clinicName}</p>
        </div>
        <div className="pills">
          {[
            ["month", "This month (Dec)"],
            ["d30", "Last 30 days"],
            ["d90", "Last 90 days"],
          ].map(([key, label]) => (
            <button key={key} className={`pill${period === key ? " on" : ""}`} onClick={() => onPeriod(key)}>{label}</button>
          ))}
        </div>
      </div>

      <div className="kpi-row">
        <Kpi label="Estimated revenue influenced" value={r.rev || "—"} sub={r.revSub || "Available once bookings sync"} delta={deltas?.[0]} />
        <Kpi label="Consults booked" value={n(r.consults)} sub={`${n(r.chat)} via chat · ${n(r.voice)} via Glowa Voice`} delta={deltas?.[1]} />
        <Kpi label="Missed calls saved" value={n(r.missed)} sub="Answered overflow and after-hours" delta={deltas?.[2]} />
        <Kpi label="Reviews & referrals" value={<>{n(r.reviews)} <small>5★ reviews</small></>} sub={`${n(r.gifted)} scans gifted · ${n(r.friendsBooked)} friends booked`} delta={deltas?.[3]} />
      </div>

      <div className="pillar-grid">
        <div className="pillar">
          <div className="pl-k">Skin scan & chat</div>
          <div className="funnel">
            <Step label="Skin scans" value={r.scans} max={maxStep} />
            <Step label="Warm chats" value={r.chats} max={maxStep} />
            <Step label="Consults booked" value={r.scanBooked} max={maxStep} />
          </div>
          <div className="pl-foot"><b>{r.rate || "—"}</b> scan-to-book</div>
        </div>
        <div className="pillar">
          <div className="pl-k">AI voice agent</div>
          <div className="ps-grid">
            <Stat value={n(r.missed)} label="missed & overflow calls answered" />
            <Stat value={n(r.outbound)} label="warm outbound follow-ups" />
            <Stat value={n(r.voice)} label="consults booked by voice" />
            <Stat value={r.pickup || "—"} label="average pickup" />
          </div>
        </div>
        <div className="pillar">
          <div className="pl-k">Retention & rebooking</div>
          <div className="ps-grid">
            <Stat value={n(r.rebook)} label="treatment-timed rebookings" />
            <Stat value={r.replyRate || "—"} label="post-visit check-in reply rate" />
            <Stat value={n(r.winbacks)} label="lapsed win-backs (90–180d)" />
            <Stat value={n(r.routines)} label="active AM/PM routines" />
          </div>
        </div>
        <div className="pillar">
          <div className="pl-k">Referrals & reviews</div>
          <div className="ps-grid">
            <Stat value={n(r.reviews)} label="happiness-timed 5★ Google reviews" />
            <Stat value={n(r.gifted)} label="“Gift a Scan” links shared" />
            <Stat value={n(r.friendScans)} label="friend scans completed" />
            <Stat value={n(r.referred)} label="referred consults booked" />
          </div>
        </div>
      </div>

      <div className="wins">
        <div className="wins-h">
          <h2>Recent Glowa Wins</h2>
          <span>Click a moment to open the patient profile</span>
        </div>
        {(wins || []).length ? wins.map((w) => {
          const person = peopleById[w.id];
          if (!person) return null;
          return (
            <div className="win" key={`${w.id}-${w.text}`} onClick={() => onOpenProfile(person.id)} tabIndex={0}>
              <Avatar person={person} size={28} />
              <div className="win-t"><b>{person.name}</b> · {w.text}</div>
              <span className="win-w">{w.when}</span>
              <span className="win-go">→</span>
            </div>
          );
        }) : <div className="empty">Wins will appear here as Glowa books consults, saves calls, and follows up.</div>}
      </div>
      <p className="res-foot">{demo ? `Demo data · ${clinicName} · Attribution synced read-only from Mindbody` : `Live data · ${clinicName}`}</p>
    </div>
  );
}

function Kpi({ label, value, sub, delta }) {
  return (
    <div className="kpi">
      <div className="kpi-l">{label}</div>
      <div className="kpi-v">{value}</div>
      <div className="kpi-s">{sub}</div>
      {delta && <div className="kpi-delta"><span>{delta}</span></div>}
    </div>
  );
}

function Step({ label, value, max }) {
  const width = value == null ? 0 : Math.max(4, (value / max) * 100);
  return (
    <div className="fstep">
      <div className="fstep-top"><span>{label}</span><b>{value == null ? "—" : value.toLocaleString("en-US")}</b></div>
      <div className="fbar"><i style={{ width: `${width}%` }} /></div>
    </div>
  );
}

function Stat({ value, label }) {
  return (
    <div className="ps">
      <div className="ps-v">{value}</div>
      <div className="ps-l">{label}</div>
    </div>
  );
}
