import { useEffect, useRef, useState } from "react";
import { formatDuration } from "../lib/format";
import { VoiceIcon } from "./Icons";

export default function VoiceCard({ message }) {
  const dur = message.dur || 0;
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [open, setOpen] = useState(false);
  const audioRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => () => {
    clearInterval(timerRef.current);
    audioRef.current?.pause();
  }, []);

  const toggle = () => {
    if (message.audioUrl) {
      if (!audioRef.current) {
        audioRef.current = new Audio(message.audioUrl);
        audioRef.current.addEventListener("timeupdate", () => setT(audioRef.current.currentTime));
        audioRef.current.addEventListener("ended", () => setPlaying(false));
      }
      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        audioRef.current.play().catch(() => {});
        setPlaying(true);
      }
      return;
    }
    if (playing) {
      clearInterval(timerRef.current);
      setPlaying(false);
      return;
    }
    setPlaying(true);
    timerRef.current = setInterval(() => {
      setT((prev) => {
        const next = prev + Math.max(dur / 80, 0.1);
        if (next >= dur) {
          clearInterval(timerRef.current);
          setPlaying(false);
          return dur;
        }
        return next;
      });
    }, 100);
  };

  const width = dur ? Math.min(100, (t / dur) * 100) : 0;

  return (
    <div className={`voice-card${playing ? " playing" : ""}`}>
      <div className="vc-top">
        <span className="vc-ico"><VoiceIcon /></span>
        <span className="vc-dir">{message.dir || "Glowa Voice"}</span>
        <span className="vc-time">{message.time}</span>
      </div>
      <div className="vc-player">
        <button className="vc-play" type="button" aria-label={playing ? "Pause call recording" : "Play call recording"} onClick={toggle}>
          {playing ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4.5" width="4" height="15" rx="1" /><rect x="14" y="4.5" width="4" height="15" rx="1" /></svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z" /></svg>
          )}
        </button>
        <div
          className="vc-bar"
          role="slider"
          aria-label="Call playback position"
          aria-valuemin={0}
          aria-valuemax={dur}
          aria-valuenow={Math.round(t)}
          onClick={(e) => {
            if (!dur) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
            const next = ratio * dur;
            setT(next);
            if (audioRef.current) audioRef.current.currentTime = next;
          }}
        >
          <i style={{ width: `${width}%` }} />
        </div>
        <span className="vc-timer">{formatDuration(t)} / {formatDuration(dur)}</span>
      </div>
      <p className="vc-sum">{message.summary}</p>
      {(message.transcript || []).length > 0 && (
        <>
          <button className="vc-toggle" type="button" onClick={() => setOpen((v) => !v)}>
            {open ? "Hide transcript" : "View transcript"}
          </button>
          {open && (
            <div className="vc-transcript">
              {message.transcript.map((line, i) => {
                const who = Array.isArray(line) ? line[0] : line.who;
                const text = Array.isArray(line) ? line[1] : line.text;
                return (
                  <div key={i} className={`vt-line${who === "Glowa Voice" ? " gv" : ""}`}>
                    <span className="vt-who">{who}</span>
                    <span>{text}</span>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
