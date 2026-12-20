import { scoreColor } from "../lib/scores";

export function MiniScoreRing({ score }) {
  if (score == null) return null;
  const size = 36;
  const r = 16;
  const c = 2 * Math.PI * r;
  const color = scoreColor(score);
  return (
    <div className="mini-ring v6" title={`Skin score ${score}`}>
      <svg width={size} height={size} viewBox="0 0 36 36">
        <circle cx="18" cy="18" r={r} stroke="#EEEAE4" strokeWidth="2.75" fill="none" />
        <circle
          cx="18"
          cy="18"
          r={r}
          stroke={color}
          strokeWidth="2.75"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - score / 100)}
          transform="rotate(-90 18 18)"
        />
      </svg>
      <span>{score}</span>
    </div>
  );
}

export function ScoreRing({ score, large = false }) {
  const size = large ? 112 : 62;
  const r = large ? 50 : 26;
  const stroke = large ? 9 : 6;
  if (score == null) {
    return (
      <div className={`ring noscan${large ? " lg" : ""}`}>
        <svg width={size} height={size}>
          <circle cx={size / 2} cy={size / 2} r={r} stroke="#E2E5EB" strokeWidth={stroke} fill="none" strokeDasharray="4 6" />
        </svg>
        <div className="val" style={{ color: "#9AA1AD" }}>–</div>
      </div>
    );
  }
  const c = 2 * Math.PI * r;
  return (
    <div className={`ring${large ? " lg" : ""}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#EEEAE4" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={scoreColor(score)}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - score / 100)}
        />
      </svg>
      <div className="val">{score}</div>
      {large && <div className="lbl">skin score</div>}
    </div>
  );
}
