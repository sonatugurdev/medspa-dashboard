import { useState } from "react";
import { useAuth } from "../lib/auth";

const TABS = [
  "Deployment Guide",
  "Paid Ads",
  "Digital Assets",
  "Copy",
  "Texts",
  "Scripts",
  "Website Deployment",
  "Videos",
];

const DEPLOYMENT_STEPS = [
  { id: "homepage", title: "Add your Glowa link to your homepage", detail: "Place it above the fold and/or in your navigation bar so it's the first thing new visitors see.", tab: "Website Deployment" },
  { id: "treatment-pages", title: "Add Glowa CTAs to your treatment pages", detail: "Let patients try Glowa AI on the specific treatment page they're already researching — Botox, filler, peptides, and more.", tab: "Website Deployment" },
  { id: "ig-bio", title: "Add your Glowa link to your Instagram bio", detail: "Use a link-in-bio tool if you promote more than one link, and pin your Glowa link to the top.", tab: null },
  { id: "google-business", title: "Add Glowa to your services on Google Business Profile", detail: "List it as a bookable service or add it to your profile description with the link.", tab: null },
  { id: "email-sig", title: "Update email signatures for all patient-facing staff", detail: "A one-line CTA in every outbound email adds a steady trickle of new intake starts.", tab: null },
  { id: "linktree", title: "Add your Glowa link to your Linktree / link-in-bio", detail: "Keep it above older links — most clicks happen on whatever sits at the top.", tab: null },
  { id: "pinned-post", title: "Pin a post about Glowa to Instagram and Facebook", detail: "Show a before/after style preview and drive followers straight to your link.", tab: "Copy" },
  { id: "qr-table-tent", title: "Print a QR code table-tent for your front desk and treatment rooms", detail: "Waiting patients are a captive, high-intent audience.", tab: "Digital Assets" },
  { id: "front-desk-pitch", title: "Train front-desk staff on the 15-second Glowa pitch", detail: "A short script goes a long way — see the Scripts tab.", tab: "Scripts" },
  { id: "reminder-texts", title: "Add your Glowa link to appointment reminder texts", detail: "Patients already expect a text from you — this one converts.", tab: "Texts" },
  { id: "followup-texts", title: "Add your Glowa link to post-treatment follow-up messages", detail: "Happy patients are your best source of referrals — give them something to share.", tab: "Texts" },
  { id: "welcome-packet", title: "Include your Glowa link in new-patient welcome paperwork", detail: "Catch patients before their first visit, while they're already in a research mindset.", tab: null },
];

const PAID_ADS = [
  { id: "botox-30s", headline: "Upload a Photo. See Your Botox Results in 30 Seconds.", tag: "Botox / Neuromodulator", accent: "#c9a15a" },
  { id: "stop-guessing", headline: "Stop Guessing With Your Face.", tag: "General / Retargeting", accent: "#8a8f9c" },
  { id: "peptide-30s", headline: "See Your Peptide Results in 30 Seconds.", tag: "Peptide Therapy", accent: "#7a8f7a" },
  { id: "not-a-filter", headline: "This Isn't a Beauty Filter. It's Clinically-Backed AI.", tag: "Brand / Trust", accent: "#5a6b8c" },
  { id: "filler-before-book", headline: "See Your Filler Results Before You Book.", tag: "Filler", accent: "#a8788f" },
  { id: "weight-loss", headline: "Curious What Weight Loss Will Look Like On You?", tag: "Weight Loss / GLP-1", accent: "#6b8f8a" },
  { id: "20-years", headline: "See What You'll Look Like in 20 Years.", tag: "Prevention / Retinoid", accent: "#8f7a5a" },
  { id: "old-inevitable", headline: "Old Is Inevitable. Looking It Is Optional.", tag: "Brand / Awareness", accent: "#5a5a6b" },
];

const DIGITAL_ASSETS = [
  { id: "story-template", name: "Instagram Story Template", desc: "Swipe-up ready story frame with your Glowa link CTA." },
  { id: "profile-frame", name: "Profile Photo Frame", desc: "Temporary IG/FB profile ring announcing your Glowa launch." },
  { id: "qr-table-tent", name: "QR Code Table Tent", desc: "Print-ready card for your front desk and treatment rooms." },
  { id: "waiting-room-poster", name: "Waiting Room Poster", desc: "11x17 poster introducing Glowa AI to seated patients." },
  { id: "email-banner", name: "Email Signature Banner", desc: "Drop-in banner image for staff email signatures." },
  { id: "before-after-carousel", name: "Before/After Carousel Template", desc: "Multi-slide Instagram carousel template for real patient results." },
];

export default function GlowaMarketingPage() {
  const { practiceSlug } = useAuth();
  const [tab, setTab] = useState("Deployment Guide");
  const link = practiceSlug ? `https://intake.glowaai.com/${practiceSlug}` : "";

  return (
    <div style={{ maxWidth: 1200 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 400, color: "var(--text-primary)", letterSpacing: "-0.02em", marginBottom: 4 }}>
          Glowa Marketing
        </h1>
        <p style={{ fontSize: 13.5, color: "var(--text-muted)", maxWidth: 560 }}>
          Your complete marketing command center. Share your Glowa link, download creative, and deploy it across every channel.
        </p>
      </div>

      <div style={{ marginBottom: 20 }}>
        <GlowaLinkCard link={link} />
      </div>

      <StarterKit link={link} tab={tab} setTab={setTab} />
    </div>
  );
}

// ── Glowa link ───────────────────────────────────────────────────

function GlowaLinkCard({ link }) {
  return (
    <div style={card}>
      <div style={cardHead}>
        <div>
          <div style={cardTitle}>Your Glowa link</div>
          <div style={cardSub}>Share it everywhere: your website, Instagram bio, email signatures, ads, and texts.</div>
        </div>
      </div>
      <div style={{ padding: "16px 18px", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          flex: 1, display: "flex", alignItems: "center",
          background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 8, padding: "10px 14px",
        }}>
          <code style={{ fontSize: 13, fontFamily: "monospace", color: "var(--text-primary)", wordBreak: "break-all" }}>
            {link || "Loading your link…"}
          </code>
        </div>
        <CopyButton value={link} />
        <a
          href={link || undefined}
          target="_blank"
          rel="noreferrer"
          style={{
            ...ghostBtn,
            textDecoration: "none",
            pointerEvents: link ? "auto" : "none",
            opacity: link ? 1 : 0.5,
          }}
        >
          View live <ExternalLinkIcon />
        </a>
      </div>
    </div>
  );
}

// ── Marketing Starter Kit shell ─────────────────────────────────

function StarterKit({ link, tab, setTab }) {
  return (
    <div style={card}>
      <div style={{ padding: "15px 18px 0" }}>
        <div style={cardTitle}>Marketing Starter Kit</div>
        <div style={{ ...cardSub, marginBottom: 14 }}>
          Download creative, copy scripts, and deploy your Glowa link everywhere patients look.
        </div>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", borderBottom: "1px solid var(--border)" }}>
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} style={tabBtnStyle(tab === t)}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <div style={{ padding: "22px 18px" }}>
        {tab === "Deployment Guide" && <DeploymentGuidePanel setTab={setTab} />}
        {tab === "Paid Ads" && <PaidAdsPanel link={link} />}
        {tab === "Digital Assets" && <DigitalAssetsPanel />}
        {tab === "Copy" && <CopyPanel link={link} />}
        {tab === "Texts" && <TextsPanel link={link} />}
        {tab === "Scripts" && <ScriptsPanel />}
        {tab === "Website Deployment" && <WebsiteDeploymentPanel link={link} />}
        {tab === "Videos" && <VideosPanel />}
      </div>
    </div>
  );
}

// ── Deployment Guide ─────────────────────────────────────────────

function DeploymentGuidePanel({ setTab }) {
  const [done, setDone] = useState(() => {
    try {
      const raw = localStorage.getItem("glowa-deployment-steps");
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [open, setOpen] = useState(null);

  const toggleDone = (id) => {
    setDone((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      localStorage.setItem("glowa-deployment-steps", JSON.stringify(next));
      return next;
    });
  };

  const completedCount = DEPLOYMENT_STEPS.filter((s) => done[s.id]).length;
  const pct = Math.round((completedCount / DEPLOYMENT_STEPS.length) * 100);

  return (
    <div>
      <div style={{ textAlign: "center", marginBottom: 22 }}>
        <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          {completedCount} of {DEPLOYMENT_STEPS.length} steps complete
        </div>
        <div style={{ background: "var(--bg)", height: 6, borderRadius: 3, marginTop: 9, overflow: "hidden", maxWidth: 360, margin: "9px auto 0" }}>
          <div style={{ width: `${pct}%`, height: "100%", background: "var(--teal)", borderRadius: 3, transition: "width 0.3s ease" }} />
        </div>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 17, color: "var(--text-primary)", marginTop: 16 }}>
          Get your link live
        </div>
      </div>

      {DEPLOYMENT_STEPS.map((s, i) => {
        const isOpen = open === s.id;
        const isDone = !!done[s.id];
        return (
          <div key={s.id} style={{ borderBottom: i < DEPLOYMENT_STEPS.length - 1 ? "1px solid var(--border)" : "none" }}>
            <div
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 4px", cursor: "pointer" }}
              onClick={() => setOpen(isOpen ? null : s.id)}
            >
              <button
                onClick={(e) => { e.stopPropagation(); toggleDone(s.id); }}
                style={checkboxStyle(isDone)}
                aria-label={isDone ? "Mark incomplete" : "Mark complete"}
              >
                {isDone && <CheckIcon />}
              </button>
              <div style={{
                flex: 1, fontSize: 13.5, fontWeight: 600,
                color: isDone ? "var(--text-muted)" : "var(--text-primary)",
                textDecoration: isDone ? "line-through" : "none",
              }}>
                {s.title}
              </div>
              <ChevronDownIcon rotated={isOpen} />
            </div>
            {isOpen && (
              <div style={{ padding: "0 4px 16px 44px", fontSize: 12.5, color: "var(--text-muted)", lineHeight: 1.55 }}>
                {s.detail}
                {s.tab && (
                  <button
                    onClick={(e) => { e.stopPropagation(); setTab(s.tab); }}
                    style={{ ...linkBtn, display: "block", marginTop: 8 }}
                  >
                    Open {s.tab} →
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Paid Ads ─────────────────────────────────────────────────────

function PaidAdsPanel({ link }) {
  return (
    <div>
      <div style={{ background: "var(--teal-subtle)", border: "1px solid var(--teal)", borderRadius: 10, padding: "14px 16px", marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--teal)", marginBottom: 6 }}>Set your destination URL</div>
        <div style={{ fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.5, marginBottom: 10 }}>
          Point every ad below at your Glowa link, so clicks land directly in your medspa's own intake flow — not a generic landing page.
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: "var(--bg)", borderRadius: 6, padding: "9px 12px", border: "1px solid var(--border)" }}>
          <code style={{ flex: 1, fontSize: 12, fontFamily: "monospace", color: "var(--text-primary)", wordBreak: "break-all" }}>
            {link || "Loading your link…"}
          </code>
          <CopyButton value={link} />
        </div>
      </div>

      <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginBottom: 16, lineHeight: 1.5 }}>
        <strong style={{ color: "var(--text-secondary)" }}>Creative library — in production.</strong> These are the ad concepts we're finalizing artwork for, sized for Meta (Facebook & Instagram) feed and story placements. Each card will become a one-click download.
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        {PAID_ADS.map((ad) => (
          <AdCreativeCard key={ad.id} ad={ad} />
        ))}
      </div>
    </div>
  );
}

function AdCreativeCard({ ad }) {
  const [note, setNote] = useState(false);
  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: 10, overflow: "hidden", background: "var(--surface)" }}>
      <div style={{
        aspectRatio: "1 / 1",
        background: `linear-gradient(155deg, ${ad.accent}33, ${ad.accent}0d)`,
        display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 14,
      }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: ad.accent }}>
          Glowa AI
        </div>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 14.5, lineHeight: 1.3, color: "var(--text-primary)" }}>
          {ad.headline}
        </div>
      </div>
      <div style={{ padding: "10px 12px" }}>
        <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 8 }}>{ad.tag}</div>
        <button
          onClick={() => { setNote(true); setTimeout(() => setNote(false), 2000); }}
          style={{ ...ghostBtn, width: "100%", justifyContent: "center", fontSize: 12, padding: "6px 10px" }}
        >
          <DownloadIcon /> {note ? "Creative coming soon" : "Download"}
        </button>
      </div>
    </div>
  );
}

// ── Digital Assets ───────────────────────────────────────────────

function DigitalAssetsPanel() {
  return (
    <div>
      <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginBottom: 16, lineHeight: 1.5 }}>
        Branded assets for print, profile, and in-office use. Final artwork is in production — this is what's shipping next.
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
        {DIGITAL_ASSETS.map((a) => (
          <DigitalAssetCard key={a.id} asset={a} />
        ))}
      </div>
    </div>
  );
}

function DigitalAssetCard({ asset }) {
  const [note, setNote] = useState(false);
  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: 10, padding: 16, background: "var(--surface)" }}>
      <div style={{ width: 36, height: 36, borderRadius: 9, background: "var(--teal-subtle)", color: "var(--teal)", display: "grid", placeItems: "center", marginBottom: 12 }}>
        <ImageIcon />
      </div>
      <div style={{ fontFamily: "var(--font-display)", fontSize: 15, color: "var(--text-primary)", marginBottom: 5 }}>{asset.name}</div>
      <div style={{ fontSize: 12.5, color: "var(--text-muted)", lineHeight: 1.5, marginBottom: 12, minHeight: 38 }}>{asset.desc}</div>
      <button
        onClick={() => { setNote(true); setTimeout(() => setNote(false), 2000); }}
        style={{ ...ghostBtn, fontSize: 12, padding: "6px 10px" }}
      >
        <DownloadIcon /> {note ? "Coming soon" : "Download"}
      </button>
    </div>
  );
}

// ── Copy ─────────────────────────────────────────────────────────

function CopyPanel({ link }) {
  const groups = [
    {
      title: "Headlines",
      items: [
        "Upload a photo. See your results in 30 seconds.",
        "Stop guessing with your face.",
        "See it before you book it.",
        "Old is inevitable. Looking it is optional.",
      ],
    },
    {
      title: "Instagram / Facebook captions",
      items: [
        `Curious what you'd look like after treatment? Upload a photo and see an AI-simulated preview in 30 seconds — no appointment needed. Try it free: ${link || "[your Glowa link]"}`,
        "You don't have to imagine it anymore. See your own face, your own results. Link in bio.",
        `We built this so you never have to wonder "what if" again. Try Glowa AI free: ${link || "[your Glowa link]"}`,
      ],
    },
    {
      title: "Email subject lines",
      items: [
        "See your results before your first visit",
        "A 30-second preview of your treatment",
        "Curious what's possible? Try this first.",
      ],
    },
  ];

  return (
    <div style={{ display: "grid", gap: 22 }}>
      {groups.map((g) => (
        <div key={g.title}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 15, color: "var(--text-primary)", marginBottom: 10 }}>{g.title}</div>
          <div style={{ display: "grid", gap: 8 }}>
            {g.items.map((item, i) => (
              <CopyRow key={i} text={item} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function CopyRow({ text }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 10, background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 8, padding: "10px 12px" }}>
      <div style={{ flex: 1, fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>{text}</div>
      <CopyButton value={text} />
    </div>
  );
}

// ── Texts ────────────────────────────────────────────────────────

function TextsPanel({ link }) {
  const url = link || "[your Glowa link]";
  const templates = [
    { label: "Appointment reminder", body: `Hi {{FirstName}}, see you tomorrow at {{Time}}! While you wait, curious what your results could look like? Try a free preview: ${url}` },
    { label: "Post-treatment follow-up", body: `Hi {{FirstName}}, how are you feeling after your visit? If you're already thinking about what's next, you can preview future treatments here: ${url}` },
    { label: "Win-back / re-engagement", body: `Hi {{FirstName}}, it's been a while! See what's new — upload a photo and get a free AI preview of your next treatment: ${url}` },
    { label: "New patient welcome", body: `Welcome to {{PracticeName}}! Before your first visit, try our free AI preview tool to explore your options: ${url}` },
  ];
  return <TemplateList items={templates} />;
}

// ── Scripts ──────────────────────────────────────────────────────

function ScriptsPanel() {
  const scripts = [
    { label: "Front desk — 15 second pitch", body: `"Before you go, have you tried Glowa? You upload a photo and it shows you an AI preview of your results before you even book — a lot of our patients use it to decide which treatment to start with. Want me to send you the link?"` },
    { label: "In-room — before consult", body: `"While Dr. {{ProviderName}} finishes up, want to try something quick? Upload a photo here and it'll show you a simulated preview of a few different options — it helps a lot of patients narrow down what they actually want to ask about today."` },
    { label: "Checkout — after treatment", body: `"You're all set! One more thing — if you're already curious about what else might be worth trying down the line, we have a free tool that shows you a preview before you commit to anything. I'll text you the link."` },
  ];
  return <TemplateList items={scripts} italic />;
}

function TemplateList({ items, italic }) {
  return (
    <div style={{ display: "grid", gap: 10 }}>
      {items.map((t) => (
        <div key={t.label} style={{ border: "1px solid var(--border)", borderRadius: 10, padding: "12px 14px", background: "var(--surface)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, gap: 10 }}>
            <div style={{ fontWeight: 600, fontSize: 13, color: "var(--text-primary)" }}>{t.label}</div>
            <CopyButton value={t.body} />
          </div>
          <div style={{ fontSize: 12.5, color: "var(--text-muted)", lineHeight: 1.6, fontStyle: italic ? "italic" : "normal" }}>{t.body}</div>
        </div>
      ))}
    </div>
  );
}

// ── Website Deployment ───────────────────────────────────────────

function WebsiteDeploymentPanel({ link }) {
  const url = link || "[your Glowa link]";
  const snippet = `<a href="${url}" target="_blank" rel="noopener" style="display:inline-block;padding:12px 24px;border-radius:8px;background:#111;color:#fff;font-weight:600;text-decoration:none;">Try Glowa AI — See Your Results</a>`;
  const placements = [
    { title: "Homepage", detail: "Above the fold, in your nav bar, or both — it should be visible without scrolling." },
    { title: "Treatment pages", detail: "Add a treatment-specific CTA on every service page (Botox, filler, peptides, etc.) so patients researching that treatment can try it immediately." },
    { title: "Booking confirmation", detail: "Add it to your booking confirmation page so patients try it while they're already excited about their upcoming visit." },
  ];
  return (
    <div>
      <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginBottom: 16, lineHeight: 1.5 }}>
        Copy this button snippet into your site — it links straight to your medspa's Glowa intake flow.
      </div>
      <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 8, padding: "12px 14px", marginBottom: 20, display: "flex", gap: 10, alignItems: "flex-start" }}>
        <code style={{ flex: 1, fontSize: 11.5, fontFamily: "monospace", color: "var(--text-secondary)", wordBreak: "break-all", lineHeight: 1.6 }}>{snippet}</code>
        <CopyButton value={snippet} />
      </div>
      <div>
        {placements.map((p, i) => (
          <div key={p.title} style={{ display: "grid", gridTemplateColumns: "150px 1fr", gap: 14, padding: "12px 0", borderBottom: i < placements.length - 1 ? "1px solid var(--border)" : "none" }}>
            <div style={{ fontWeight: 600, fontSize: 13, color: "var(--text-primary)" }}>{p.title}</div>
            <div style={{ fontSize: 12.5, color: "var(--text-muted)", lineHeight: 1.5 }}>{p.detail}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Videos ───────────────────────────────────────────────────────

function VideosPanel() {
  return (
    <div style={{ textAlign: "center", padding: "48px 20px", color: "var(--text-muted)" }}>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: "var(--teal-subtle)", color: "var(--teal)", display: "grid", placeItems: "center", margin: "0 auto 14px" }}>
        <VideoIcon />
      </div>
      <div style={{ fontFamily: "var(--font-display)", fontSize: 16, color: "var(--text-primary)", marginBottom: 6 }}>Video creative — coming soon</div>
      <div style={{ fontSize: 12.5, maxWidth: 360, margin: "0 auto", lineHeight: 1.5 }}>
        Short-form video ads for Reels, TikTok, and Stories are in production. We'll drop them here as soon as they're ready to deploy.
      </div>
    </div>
  );
}

// ── Shared: copy button ──────────────────────────────────────────

function CopyButton({ value, label = "Copy" }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button
      onClick={handleCopy}
      disabled={!value}
      style={{
        padding: "8px 13px", borderRadius: 7, fontSize: 12.5, fontWeight: 600,
        border: "1px solid var(--border)", fontFamily: "var(--font-body)",
        background: copied ? "var(--green)" : "var(--surface)",
        color: copied ? "#fff" : "var(--text-secondary)",
        cursor: value ? "pointer" : "not-allowed",
        opacity: value ? 1 : 0.6,
        whiteSpace: "nowrap", flexShrink: 0, transition: "all 0.15s",
      }}
    >
      {copied ? "Copied!" : label}
    </button>
  );
}

// ── Shared styles ────────────────────────────────────────────────

const card = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden" };
const cardHead = { display: "flex", alignItems: "center", gap: 14, padding: "15px 18px", borderBottom: "1px solid var(--border)" };
const cardTitle = { fontFamily: "var(--font-display)", fontSize: 17, color: "var(--text-primary)", fontWeight: 400 };
const cardSub = { fontSize: 12.5, color: "var(--text-muted)", marginTop: 1 };
const ghostBtn = { display: "inline-flex", alignItems: "center", gap: 6, borderRadius: 7, fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 13, padding: "8px 13px", cursor: "pointer", border: "1px solid var(--border)", background: "var(--surface)", color: "var(--text-secondary)" };
const linkBtn = { background: "none", border: "none", cursor: "pointer", color: "var(--teal)", fontSize: 12.5, fontWeight: 600, fontFamily: "var(--font-body)", padding: 0 };

const tabBtnStyle = (active) => ({
  padding: "8px 12px",
  fontSize: 13, fontWeight: 600, fontFamily: "var(--font-body)",
  background: "none", border: "none", cursor: "pointer",
  color: active ? "var(--teal)" : "var(--text-muted)",
  borderBottom: active ? "2px solid var(--teal)" : "2px solid transparent",
  marginBottom: -1,
});

const checkboxStyle = (done) => ({
  width: 20, height: 20, borderRadius: 5, flexShrink: 0, padding: 0,
  border: done ? "1px solid var(--teal)" : "1px solid var(--border)",
  background: done ? "var(--teal)" : "var(--surface)",
  color: "#fff", display: "grid", placeItems: "center", cursor: "pointer",
});

// ── Icons ────────────────────────────────────────────────────────

const DownloadIcon = () => <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M6.5 2v7M4 7l2.5 2.5L9 7" /><path d="M2 11h9" /></svg>;
const CheckIcon = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>;
const ExternalLinkIcon = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" /><path d="M15 3h6v6" /><path d="M10 14L21 3" /></svg>;
const ImageIcon = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></svg>;
const VideoIcon = () => <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="15" height="14" rx="2" /><path d="M22 8l-5 4 5 4V8z" /></svg>;
const ChevronDownIcon = ({ rotated }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    style={{ color: "var(--text-muted)", transform: rotated ? "rotate(180deg)" : "none", transition: "transform 0.15s", flexShrink: 0 }}>
    <path d="M6 9l6 6 6-6" />
  </svg>
);
