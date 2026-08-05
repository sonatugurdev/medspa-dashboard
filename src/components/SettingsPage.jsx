import { useState, useEffect, useCallback } from "react";
import { useAuth, apiClient } from "../lib/auth";
import { supabase } from "../lib/supabaseClient";

// ── Shared helpers ─────────────────────────────────────────────

function SectionHeader({ title, subtitle }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font-display)" }}>{title}</div>
      {subtitle && <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 3 }}>{subtitle}</div>}
    </div>
  );
}

function Field({ label, hint, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 20 }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", letterSpacing: "0.01em" }}>{label}</label>
      {children}
      {hint && <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{hint}</div>}
    </div>
  );
}

const inputStyle = {
  padding: "9px 12px",
  borderRadius: 7,
  border: "1px solid var(--border)",
  background: "var(--bg)",
  fontSize: 13,
  color: "var(--text-primary)",
  fontFamily: "var(--font-body)",
  outline: "none",
  width: "100%",
  transition: "border-color 0.15s",
};

function Input({ value, onChange, placeholder, type = "text", disabled }) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      type={type}
      value={value || ""}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        ...inputStyle,
        borderColor: focused ? "var(--teal)" : "var(--border)",
        opacity: disabled ? 0.6 : 1,
      }}
    />
  );
}

function PasswordInput({ value, onChange, placeholder, autoComplete, disabled }) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <input
        type={visible ? "text" : "password"}
        value={value || ""}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        disabled={disabled}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          ...inputStyle,
          borderColor: focused ? "var(--teal)" : "var(--border)",
          opacity: disabled ? 0.6 : 1,
          paddingRight: 40,
        }}
      />
      <button
        type="button"
        onClick={() => setVisible(v => !v)}
        tabIndex={-1}
        style={{
          position: "absolute", right: 4, top: "50%", transform: "translateY(-50%)",
          width: 30, height: 30, borderRadius: 6, border: "none", background: "none",
          color: "var(--text-muted)", cursor: "pointer", fontSize: 11.5, fontWeight: 600,
          fontFamily: "var(--font-body)",
        }}
      >
        {visible ? "Hide" : "Show"}
      </button>
    </div>
  );
}

function Select({ value, onChange, options, disabled }) {
  const [focused, setFocused] = useState(false);
  return (
    <select
      value={value || ""}
      onChange={e => onChange(e.target.value)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      disabled={disabled}
      style={{
        ...inputStyle,
        borderColor: focused ? "var(--teal)" : "var(--border)",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.6 : 1,
        appearance: "none",
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%236B7280' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 12px center",
        paddingRight: 32,
      }}
    >
      {options.map(o => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

function SaveButton({ onClick, saving, saved, label = "Save Changes" }) {
  return (
    <button
      onClick={onClick}
      disabled={saving}
      style={{
        padding: "9px 20px",
        borderRadius: 7,
        border: "none",
        background: saved ? "var(--green)" : "var(--teal)",
        color: "white",
        fontSize: 13,
        fontWeight: 600,
        cursor: saving ? "wait" : "pointer",
        fontFamily: "var(--font-body)",
        transition: "background 0.2s",
        opacity: saving ? 0.7 : 1,
        minWidth: 130,
      }}
    >
      {saving ? "Saving…" : saved ? "✓ Saved" : label}
    </button>
  );
}

function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div style={{
      background: "var(--red-subtle)", border: "1px solid var(--red)",
      borderRadius: 7, padding: "10px 14px", fontSize: 13, color: "var(--red)", marginBottom: 16,
    }}>
      {message}
    </div>
  );
}

function SuccessBanner({ message }) {
  if (!message) return null;
  return (
    <div style={{
      background: "var(--green-subtle)", border: "1px solid var(--green)",
      borderRadius: 7, padding: "10px 14px", fontSize: 13, color: "var(--green)", marginBottom: 16,
    }}>
      {message}
    </div>
  );
}

function Card({ children, style }) {
  return (
    <div style={{
      background: "var(--surface)", border: "1px solid var(--border)",
      borderRadius: 10, padding: "24px 28px",
      ...style,
    }}>
      {children}
    </div>
  );
}

const TIMEZONES = [
  { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
  { value: "America/Denver", label: "Mountain Time (MT)" },
  { value: "America/Chicago", label: "Central Time (CT)" },
  { value: "America/New_York", label: "Eastern Time (ET)" },
  { value: "America/Phoenix", label: "Arizona (MST, no DST)" },
  { value: "America/Anchorage", label: "Alaska Time (AKT)" },
  { value: "Pacific/Honolulu", label: "Hawaii Time (HT)" },
];

// ── Practice Profile Tab ───────────────────────────────────────

function PracticeProfileTab({ settings, onSaved, client, onUnauth }) {
  const { practiceSlug } = useAuth();
  const p = settings?.practice || {};
  const [form, setForm] = useState({
    name: p.name || "",
    email: p.email || "",
    phone: p.phone || "",
    address: p.address || "",
    website: p.website || "",
    timezone: p.timezone || "America/Los_Angeles",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  // Sync if settings load after mount
  useEffect(() => {
    if (settings?.practice) {
      const pr = settings.practice;
      setForm({
        name: pr.name || "",
        email: pr.email || "",
        phone: pr.phone || "",
        address: pr.address || "",
        website: pr.website || "",
        timezone: pr.timezone || "America/Los_Angeles",
      });
    }
  }, [settings]);

  const set = (field) => (val) => {
    setForm(f => ({ ...f, [field]: val }));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const updated = await client.patch(
        `/api/dashboard/settings/${practiceSlug}/profile`,
        form
      );
      onSaved(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      if (e.message === "UNAUTHORIZED") onUnauth();
      else setError("Failed to save. Please try again.");
    }
    setSaving(false);
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <SectionHeader title="Practice Profile" subtitle="Your practice's public-facing details." />
      <ErrorBanner message={error} />
      <Card>
        <Field label="Practice Name">
          <Input value={form.name} onChange={set("name")} placeholder="Glow & Co. MedSpa" />
        </Field>
        <Field label="Email" hint="Used for patient communications and account notifications.">
          <Input value={form.email} onChange={set("email")} type="email" placeholder="hello@yourpractice.com" />
        </Field>
        <Field label="Phone">
          <Input value={form.phone} onChange={set("phone")} type="tel" placeholder="(310) 555-0192" />
        </Field>
        <Field label="Address">
          <Input value={form.address} onChange={set("address")} placeholder="120 Wilshire Blvd, Suite 4, Beverly Hills, CA 90210" />
        </Field>
        <Field label="Website">
          <Input value={form.website} onChange={set("website")} placeholder="yourpractice.com" />
        </Field>
        <Field label="Timezone">
          <Select value={form.timezone} onChange={set("timezone")} options={TIMEZONES} />
        </Field>
        <div style={{ paddingTop: 4 }}>
          <SaveButton onClick={handleSave} saving={saving} saved={saved} />
        </div>
      </Card>
    </div>
  );
}

// ── Practitioners Tab ─────────────────────────────────────────

const CREDENTIALS = [
  { value: "", label: "No credentials" },
  { value: "MD", label: "MD — Medical Doctor" },
  { value: "DO", label: "DO — Doctor of Osteopathy" },
  { value: "NP", label: "NP — Nurse Practitioner" },
  { value: "PA", label: "PA — Physician Assistant" },
  { value: "RN", label: "RN — Registered Nurse" },
  { value: "LE", label: "LE — Licensed Esthetician" },
];

const ROLES = [
  { value: "practitioner", label: "Practitioner" },
  { value: "admin", label: "Admin" },
  { value: "owner", label: "Owner" },
];

function PractitionerRow({ practitioner, onUpdate, client, onUnauth }) {
  const { practiceSlug } = useAuth();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const toggleActive = async () => {
    setSaving(true);
    try {
      const updated = await client.patch(
        `/api/dashboard/settings/${practiceSlug}/practitioners/${practitioner.id}`,
        { is_active: !practitioner.is_active }
      );
      onUpdate(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      if (e.message === "UNAUTHORIZED") onUnauth();
    }
    setSaving(false);
  };

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 16,
      padding: "14px 0",
      borderBottom: "1px solid var(--border)",
      opacity: practitioner.is_active ? 1 : 0.5,
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: "50%",
        background: "var(--teal-subtle)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 13, fontWeight: 700, color: "var(--teal)", flexShrink: 0,
      }}>
        {practitioner.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>
          {practitioner.name}
          {practitioner.credentials && (
            <span style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 400, marginLeft: 6 }}>
              {practitioner.credentials}
            </span>
          )}
        </div>
        <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{practitioner.email}</div>
      </div>
      <span style={{
        fontSize: 11, fontWeight: 600, padding: "3px 9px", borderRadius: 5,
        background: "var(--bg)", border: "1px solid var(--border)",
        color: "var(--text-secondary)", textTransform: "capitalize",
      }}>
        {practitioner.role}
      </span>
      <button
        onClick={toggleActive}
        disabled={saving}
        style={{
          padding: "5px 12px", borderRadius: 6, fontSize: 12, fontWeight: 500,
          border: "1px solid var(--border)", background: "var(--bg)",
          color: practitioner.is_active ? "var(--red)" : "var(--green)",
          cursor: "pointer", fontFamily: "var(--font-body)",
        }}
      >
        {saving ? "…" : practitioner.is_active ? "Deactivate" : "Reactivate"}
      </button>
    </div>
  );
}

function PractitionersTab({ settings, onSettingsUpdate, client, onUnauth }) {
  const { practiceSlug } = useAuth();
  const practitioners = settings?.practitioners || [];
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", credentials: "", role: "practitioner" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const set = (field) => (val) => setForm(f => ({ ...f, [field]: val }));

  const handleAdd = async () => {
    if (!form.name || !form.email) { setError("Name and email are required."); return; }
    setSaving(true);
    setError(null);
    try {
      const newP = await client.post(
        `/api/dashboard/settings/${practiceSlug}/practitioners`,
        form
      );
      onSettingsUpdate(prev => ({
        ...prev,
        practitioners: [...(prev.practitioners || []), newP],
      }));
      setForm({ name: "", email: "", credentials: "", role: "practitioner" });
      setShowAdd(false);
    } catch (e) {
      if (e.message === "UNAUTHORIZED") onUnauth();
      else setError("Failed to add practitioner.");
    }
    setSaving(false);
  };

  const handleUpdate = (updated) => {
    onSettingsUpdate(prev => ({
      ...prev,
      practitioners: prev.practitioners.map(p => p.id === updated.id ? updated : p),
    }));
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <SectionHeader title="Practitioners" subtitle="Manage who has access to this practice's dashboard." />
      <Card style={{ marginBottom: 16 }}>
        {practitioners.length === 0 ? (
          <div style={{ fontSize: 13, color: "var(--text-muted)", padding: "8px 0" }}>
            No practitioners added yet.
          </div>
        ) : (
          <div>
            {practitioners.map(p => (
              <PractitionerRow
                key={p.id}
                practitioner={p}
                onUpdate={handleUpdate}
                client={client}
                onUnauth={onUnauth}
              />
            ))}
          </div>
        )}
      </Card>

      {!showAdd ? (
        <button
          onClick={() => setShowAdd(true)}
          style={{
            padding: "9px 18px", borderRadius: 7, fontSize: 13, fontWeight: 600,
            border: "1px solid var(--teal)", background: "var(--teal-subtle)",
            color: "var(--teal)", cursor: "pointer", fontFamily: "var(--font-body)",
          }}
        >
          + Add Practitioner
        </button>
      ) : (
        <Card>
          <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", marginBottom: 16 }}>
            New Practitioner
          </div>
          <ErrorBanner message={error} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
            <Field label="Full Name">
              <Input value={form.name} onChange={set("name")} placeholder="Dr. Sarah Kim" />
            </Field>
            <Field label="Email">
              <Input value={form.email} onChange={set("email")} type="email" placeholder="sarah@practice.com" />
            </Field>
            <Field label="Credentials">
              <Select value={form.credentials} onChange={set("credentials")} options={CREDENTIALS} />
            </Field>
            <Field label="Role">
              <Select value={form.role} onChange={set("role")} options={ROLES} />
            </Field>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <SaveButton onClick={handleAdd} saving={saving} saved={false} label="Add Practitioner" />
            <button
              onClick={() => { setShowAdd(false); setError(null); }}
              style={{
                padding: "9px 16px", borderRadius: 7, fontSize: 13, fontWeight: 500,
                border: "1px solid var(--border)", background: "var(--bg)",
                color: "var(--text-secondary)", cursor: "pointer", fontFamily: "var(--font-body)",
              }}
            >
              Cancel
            </button>
          </div>
        </Card>
      )}
    </div>
  );
}

// ── Templates Tab ───────────────────────────────────────────────

const TEMPLATE_CATEGORIES = [
  { value: "lead", label: "Lead" },
  { value: "patient", label: "Patient" },
];

const TEMPLATE_CHANNELS = [
  { value: "sms", label: "SMS" },
  { value: "email", label: "Email" },
  { value: "both", label: "SMS + Email" },
];

const LEAD_STAGE_TAGS = [
  { value: "nurturing", label: "Nurturing" },
  { value: "consult_requested", label: "Consult Requested" },
  { value: "consult_booked", label: "Consult Booked" },
  { value: "converted", label: "Converted" },
];
const PATIENT_STAGE_TAGS = [
  { value: "active", label: "Active" },
  { value: "follow_up", label: "Follow-up" },
  { value: "retention", label: "Retention" },
  { value: "dormant", label: "Dormant" },
];

function emptyTemplateForm() {
  return { name: "", category: "lead", stage_tags: [], channel: "sms", body: "", subject: "" };
}

function TemplateForm({ initial, onSave, onCancel, saving }) {
  const isEdit = !!initial;
  const [form, setForm] = useState(initial ? {
    name: initial.name,
    category: initial.category,
    stage_tags: initial.stage_tags || [],
    channel: initial.channel,
    body: initial.body,
    subject: initial.subject || "",
  } : emptyTemplateForm());
  const [error, setError] = useState(null);

  const set = (field) => (val) => setForm(f => ({
    ...f,
    [field]: val,
    // Stage tags are category-specific — clear them if category changes.
    ...(field === "category" ? { stage_tags: [] } : {}),
  }));

  const stageOptions = form.category === "lead" ? LEAD_STAGE_TAGS : PATIENT_STAGE_TAGS;
  const showSubject = form.channel === "email" || form.channel === "both";

  const toggleStage = (value) => {
    setForm(f => ({
      ...f,
      stage_tags: f.stage_tags.includes(value)
        ? f.stage_tags.filter(s => s !== value)
        : [...f.stage_tags, value],
    }));
  };

  const handleSubmit = () => {
    if (!form.name.trim() || !form.body.trim()) {
      setError("Name and message body are required.");
      return;
    }
    setError(null);
    const payload = isEdit
      ? { name: form.name, stage_tags: form.stage_tags, channel: form.channel, body: form.body, subject: form.subject || null }
      : { ...form, subject: form.subject || null };
    onSave(payload);
  };

  return (
    <Card>
      <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", marginBottom: 16 }}>
        {isEdit ? "Edit Template" : "New Template"}
      </div>
      <ErrorBanner message={error} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <Field label="Template Name">
          <Input value={form.name} onChange={set("name")} placeholder="Re-engagement offer" />
        </Field>
        <Field label="Category" hint={isEdit ? "Category can't be changed after creation." : undefined}>
          <Select value={form.category} onChange={set("category")} options={TEMPLATE_CATEGORIES} disabled={isEdit} />
        </Field>
        <Field label="Channel">
          <Select value={form.channel} onChange={set("channel")} options={TEMPLATE_CHANNELS} />
        </Field>
        {showSubject && (
          <Field label="Email Subject">
            <Input value={form.subject} onChange={set("subject")} placeholder="A quick note from our team" />
          </Field>
        )}
      </div>
      <Field label="Stages" hint="Suggested to staff when a contact is in one of these stages.">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {stageOptions.map(s => {
            const active = form.stage_tags.includes(s.value);
            return (
              <button
                key={s.value}
                type="button"
                onClick={() => toggleStage(s.value)}
                style={{
                  padding: "6px 12px", borderRadius: 6, fontSize: 12, fontWeight: 500,
                  border: active ? "1px solid var(--teal)" : "1px solid var(--border)",
                  background: active ? "var(--teal-subtle)" : "var(--bg)",
                  color: active ? "var(--teal)" : "var(--text-secondary)",
                  cursor: "pointer", fontFamily: "var(--font-body)",
                }}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </Field>
      <Field label="Message Body">
        <textarea
          value={form.body}
          onChange={e => set("body")(e.target.value)}
          placeholder="Hi {{first_name}}, ..."
          rows={4}
          style={{ ...inputStyle, resize: "vertical", fontFamily: "var(--font-body)" }}
        />
      </Field>
      <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
        <SaveButton onClick={handleSubmit} saving={saving} saved={false} label={isEdit ? "Save Changes" : "Add Template"} />
        <button
          onClick={onCancel}
          style={{
            padding: "9px 16px", borderRadius: 7, fontSize: 13, fontWeight: 500,
            border: "1px solid var(--border)", background: "var(--bg)",
            color: "var(--text-secondary)", cursor: "pointer", fontFamily: "var(--font-body)",
          }}
        >
          Cancel
        </button>
      </div>
    </Card>
  );
}

function TemplateRow({ template, onEdit, onArchive }) {
  return (
    <div style={{
      display: "flex", alignItems: "flex-start", gap: 16,
      padding: "14px 0", borderBottom: "1px solid var(--border)",
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{template.name}</span>
          <span style={{
            fontSize: 10.5, fontWeight: 600, padding: "2px 7px", borderRadius: 5,
            background: "var(--bg)", border: "1px solid var(--border)",
            color: "var(--text-secondary)", textTransform: "capitalize",
          }}>
            {template.category}
          </span>
          <span style={{
            fontSize: 10.5, fontWeight: 600, padding: "2px 7px", borderRadius: 5,
            background: "var(--bg)", border: "1px solid var(--border)",
            color: "var(--text-secondary)", textTransform: "uppercase",
          }}>
            {template.channel}
          </span>
        </div>
        {template.stage_tags?.length > 0 && (
          <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4 }}>
            {template.stage_tags.map(s => s.replace(/_/g, " ")).join(" · ")}
          </div>
        )}
        <div style={{
          fontSize: 12.5, color: "var(--text-muted)",
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>
          {template.body}
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
        <button
          onClick={() => onEdit(template)}
          style={{
            padding: "5px 12px", borderRadius: 6, fontSize: 12, fontWeight: 500,
            border: "1px solid var(--border)", background: "var(--bg)",
            color: "var(--text-secondary)", cursor: "pointer", fontFamily: "var(--font-body)",
          }}
        >
          Edit
        </button>
        <button
          onClick={() => onArchive(template)}
          style={{
            padding: "5px 12px", borderRadius: 6, fontSize: 12, fontWeight: 500,
            border: "1px solid var(--border)", background: "var(--bg)",
            color: "var(--red)", cursor: "pointer", fontFamily: "var(--font-body)",
          }}
        >
          Archive
        </button>
      </div>
    </div>
  );
}

function TemplatesTab({ client, onUnauth }) {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await client.get(`/api/dashboard/messages/templates`);
      setTemplates(data || []);
      setError(null);
    } catch (e) {
      if (e.message === "UNAUTHORIZED") onUnauth();
      else setError("Failed to load templates.");
    }
    setLoading(false);
  }, [client]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editing) {
        const updated = await client.patch(`/api/dashboard/messages/templates/${editing.id}`, payload);
        setTemplates(prev => prev.map(t => t.id === updated.id ? updated : t));
      } else {
        const created = await client.post(`/api/dashboard/messages/templates`, payload);
        setTemplates(prev => [...prev, created]);
      }
      setShowForm(false);
      setEditing(null);
    } catch (e) {
      if (e.message === "UNAUTHORIZED") onUnauth();
      else setError("Failed to save template.");
    }
    setSaving(false);
  };

  const handleArchive = async (template) => {
    if (!window.confirm(`Archive "${template.name}"? It will no longer be suggested in Messages.`)) return;
    try {
      await client.delete(`/api/dashboard/messages/templates/${template.id}`);
      setTemplates(prev => prev.filter(t => t.id !== template.id));
    } catch (e) {
      if (e.message === "UNAUTHORIZED") onUnauth();
      else setError("Failed to archive template.");
    }
  };

  return (
    <div style={{ maxWidth: 720 }}>
      <SectionHeader title="Templates" subtitle="Canned replies staff can insert from the Messages inbox, filtered by contact stage." />
      <ErrorBanner message={error} />
      <Card style={{ marginBottom: 16 }}>
        {loading ? (
          <div style={{ fontSize: 13, color: "var(--text-muted)", padding: "8px 0" }}>Loading…</div>
        ) : templates.length === 0 ? (
          <div style={{ fontSize: 13, color: "var(--text-muted)", padding: "8px 0" }}>
            No templates yet.
          </div>
        ) : (
          <div>
            {templates.map(t => (
              <TemplateRow
                key={t.id}
                template={t}
                onEdit={(tpl) => { setEditing(tpl); setShowForm(true); }}
                onArchive={handleArchive}
              />
            ))}
          </div>
        )}
      </Card>

      {!showForm ? (
        <button
          onClick={() => { setEditing(null); setShowForm(true); }}
          style={{
            padding: "9px 18px", borderRadius: 7, fontSize: 13, fontWeight: 600,
            border: "1px solid var(--teal)", background: "var(--teal-subtle)",
            color: "var(--teal)", cursor: "pointer", fontFamily: "var(--font-body)",
          }}
        >
          + Add Template
        </button>
      ) : (
        <TemplateForm
          initial={editing}
          saving={saving}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditing(null); }}
        />
      )}
    </div>
  );
}

// ── Security Tab ────────────────────────────────────────────────

const MIN_PASSWORD_LENGTH = 8;

function SecurityTab({ onUnauth }) {
  const [email, setEmail] = useState("");
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data?.user?.email || ""));
  }, []);

  const set = (field) => (val) => {
    setForm(f => ({ ...f, [field]: val }));
    setSaved(false);
    setError(null);
  };

  const handleSave = async () => {
    setError(null);

    if (!form.current || !form.next || !form.confirm) {
      setError("Fill in all three fields.");
      return;
    }
    if (form.next.length < MIN_PASSWORD_LENGTH) {
      setError(`New password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (form.next !== form.confirm) {
      setError("New password and confirmation don't match.");
      return;
    }
    if (form.next === form.current) {
      setError("New password must be different from your current password.");
      return;
    }

    setSaving(true);
    try {
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email,
        password: form.current,
      });
      if (verifyError) {
        setError("Current password is incorrect.");
        setSaving(false);
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({ password: form.next });
      if (updateError) {
        setError(updateError.message || "Failed to update password.");
        setSaving(false);
        return;
      }

      setForm({ current: "", next: "", confirm: "" });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      setError("Something went wrong. Please try again.");
    }
    setSaving(false);
  };

  return (
    <div style={{ maxWidth: 480 }}>
      <SectionHeader title="Security" subtitle="Update the password used to sign in to this dashboard." />
      <ErrorBanner message={error} />
      <SuccessBanner message={saved ? "Your password has been updated." : null} />
      <Card>
        {email && (
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 20 }}>
            Signed in as <span style={{ color: "var(--text-secondary)", fontWeight: 600 }}>{email}</span>
          </div>
        )}
        <Field label="Current Password">
          <PasswordInput
            value={form.current}
            onChange={set("current")}
            placeholder="••••••••••••"
            autoComplete="current-password"
          />
        </Field>
        <Field label="New Password" hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}>
          <PasswordInput
            value={form.next}
            onChange={set("next")}
            placeholder="••••••••••••"
            autoComplete="new-password"
          />
        </Field>
        <Field label="Confirm New Password">
          <PasswordInput
            value={form.confirm}
            onChange={set("confirm")}
            placeholder="••••••••••••"
            autoComplete="new-password"
          />
        </Field>
        <div style={{ paddingTop: 4 }}>
          <SaveButton onClick={handleSave} saving={saving} saved={saved} label="Update Password" />
        </div>
      </Card>
    </div>
  );
}

// ── Main SettingsPage ──────────────────────────────────────────

const TABS = [
  { id: "profile", label: "Practice Profile" },
  { id: "practitioners", label: "Practitioners" },
  { id: "templates", label: "Templates" },
  { id: "security", label: "Security" },
];

export default function SettingsPage({ onUnauth }) {
  const { token, practiceSlug, logout } = useAuth();
  const client = apiClient(token);

  const [activeTab, setActiveTab] = useState("profile");
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleUnauth = useCallback(() => {
    logout();
    onUnauth?.();
  }, [logout, onUnauth]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await client.get(`/api/dashboard/settings/${practiceSlug}`);
        setSettings(data);
      } catch (e) {
        if (e.message === "UNAUTHORIZED") handleUnauth();
        else setError("Failed to load settings.");
      }
      setLoading(false);
    };
    load();
  }, [token, practiceSlug]);

  const handlePracticeSaved = (updated) => {
    setSettings(prev => ({ ...prev, practice: updated }));
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "40px 0", color: "var(--text-muted)", fontSize: 13 }}>
        <div style={{ width: 16, height: 16, border: "2px solid var(--border)", borderTopColor: "var(--teal)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
        Loading settings…
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ maxWidth: 500, paddingTop: 40 }}>
        <ErrorBanner message={error} />
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0, maxWidth: 900 }}>

      {/* Page header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font-display)" }}>
          Settings
        </div>
        <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 3 }}>
          Manage your practice profile and configuration.
        </div>
      </div>

      {/* Tab nav */}
      <div style={{
        display: "flex", gap: 2, borderBottom: "1px solid var(--border)",
        marginBottom: 28,
      }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "9px 16px",
              fontSize: 13, fontWeight: activeTab === tab.id ? 600 : 400,
              color: activeTab === tab.id ? "var(--teal)" : "var(--text-muted)",
              background: "none", border: "none",
              borderBottom: activeTab === tab.id ? "2px solid var(--teal)" : "2px solid transparent",
              cursor: "pointer", fontFamily: "var(--font-body)",
              marginBottom: -1, transition: "all 0.12s",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === "profile" && (
        <PracticeProfileTab
          settings={settings}
          onSaved={handlePracticeSaved}
          client={client}
          onUnauth={handleUnauth}
        />
      )}
      {activeTab === "practitioners" && (
        <PractitionersTab
          settings={settings}
          onSettingsUpdate={setSettings}
          client={client}
          onUnauth={handleUnauth}
        />
      )}
      {activeTab === "templates" && (
        <TemplatesTab
          client={client}
          onUnauth={handleUnauth}
        />
      )}
      {activeTab === "security" && (
        <SecurityTab onUnauth={handleUnauth} />
      )}

    </div>
  );
}
