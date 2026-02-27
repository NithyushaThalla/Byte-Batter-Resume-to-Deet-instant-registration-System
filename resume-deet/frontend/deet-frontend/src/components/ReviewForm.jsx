import { useState } from "react";
import theme from "../theme";

function Field({ label, value, onChange, multiline }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5, width: "100%" }}>
      <label style={{ fontSize: 10, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.09em" }}>
        {label}
      </label>
      {multiline ? (
        <textarea value={value || ""} onChange={e => onChange(e.target.value)} rows={3}
          style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}`, borderRadius: 10, padding: "10px 13px", color: theme.text, fontSize: 14, resize: "vertical", fontFamily: "inherit", outline: "none", width: "100%" }}
          onFocus={e => e.target.style.borderColor = theme.accent}
          onBlur={e => e.target.style.borderColor = theme.border}
        />
      ) : (
        <input value={value || ""} onChange={e => onChange(e.target.value)}
          style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}`, borderRadius: 10, padding: "10px 13px", color: theme.text, fontSize: 14, outline: "none", width: "100%" }}
          onFocus={e => e.target.style.borderColor = theme.accent}
          onBlur={e => e.target.style.borderColor = theme.border}
        />
      )}
    </div>
  );
}

function Grid2({ children }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
      {children}
    </div>
  );
}

function SectionCard({ title, icon, children }) {
  return (
    <div style={{ backgroundColor: theme.card, border: `1px solid ${theme.border}`, borderRadius: 16, padding: 20, marginBottom: 18, width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
        <span style={{ fontSize: 18 }}>{icon}</span>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: theme.text }}>{title}</h3>
      </div>
      {children}
    </div>
  );
}

function SkillsEditor({ skills, onChange }) {
  const [input, setInput] = useState("");
  const add = () => {
    const s = input.trim();
    if (s && !skills.map(x => x.toLowerCase()).includes(s.toLowerCase())) {
      onChange([...skills, s]);
      setInput("");
    }
  };
  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14, minHeight: 32 }}>
        {skills.length === 0 && <span style={{ color: theme.textMuted, fontSize: 13 }}>No skills found — add below</span>}
        {skills.map(s => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 20, backgroundColor: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)", fontSize: 13, color: theme.accentLight, fontWeight: 500 }}>
            {s}
            <span onClick={() => onChange(skills.filter(x => x !== s))} style={{ cursor: "pointer", opacity: 0.7, fontSize: 11 }}>✕</span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && add()}
          placeholder="Type a skill and press Enter..."
          style={{ flex: 1, backgroundColor: theme.surface, border: `1px solid ${theme.border}`, borderRadius: 10, padding: "9px 13px", color: theme.text, fontSize: 14, outline: "none", minWidth: 0 }} />
        <button onClick={add} style={{ padding: "9px 18px", borderRadius: 10, border: "none", backgroundColor: theme.accent, color: "white", fontSize: 14, cursor: "pointer", fontWeight: 600, flexShrink: 0 }}>+ Add</button>
      </div>
    </div>
  );
}

function ConfidenceBanner({ confidence, method }) {
  const pct = Math.round((confidence || 0) * 100);
  const color = pct > 70 ? theme.success : pct > 40 ? theme.warning : theme.error;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 18px", backgroundColor: "rgba(0,0,0,0.25)", borderRadius: 12, marginBottom: 20, border: `1px solid ${color}33`, flexWrap: "wrap" }}>
      <div style={{ flex: 1, minWidth: 160 }}>
        <div style={{ fontSize: 12, color: theme.textSecondary, marginBottom: 6 }}>
          Extracted via <strong style={{ color: theme.accentLight }}>{(method || "unknown").replace(/_/g, " ").toUpperCase()}</strong> — Review and fix fields below
        </div>
        <div style={{ height: 6, borderRadius: 3, backgroundColor: theme.border, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${pct}%`, borderRadius: 3, backgroundColor: color, transition: "width 1.2s ease" }} />
        </div>
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ fontSize: 22, fontWeight: 800, color }}>{pct}%</div>
        <div style={{ fontSize: 10, color: theme.textMuted }}>Accuracy</div>
      </div>
    </div>
  );
}

export default function ReviewForm({ profile, ocrMeta, onUpdate, onSubmit, onReset, submitting }) {
  const update = (key, val) => onUpdate({ ...profile, [key]: val });

  const updateExpField = (i, field, val) => {
    const arr = [...(profile.experience || [])];
    arr[i] = { ...arr[i], [field]: val };
    update("experience", arr);
  };

  const updateEduField = (i, field, val) => {
    const arr = [...(profile.education || [])];
    arr[i] = { ...arr[i], [field]: val };
    update("education", arr);
  };

  return (
    <div className="fade-up">
      <ConfidenceBanner confidence={profile.extraction_confidence} method={ocrMeta?.method} />

      {/* Personal Info */}
      <SectionCard title="Personal Information" icon="👤">
        <Grid2>
          <Field label="Full Name" value={profile.name} onChange={v => update("name", v)} />
          <Field label="Email" value={profile.email} onChange={v => update("email", v)} />
          <Field label="Phone" value={profile.phone} onChange={v => update("phone", v)} />
          <Field label="Location" value={profile.location} onChange={v => update("location", v)} />
          <Field label="LinkedIn URL" value={profile.linkedin} onChange={v => update("linkedin", v)} />
          <Field label="GitHub URL" value={profile.github} onChange={v => update("github", v)} />
        </Grid2>
      </SectionCard>

      {/* Summary */}
      <SectionCard title="Professional Summary" icon="📝">
        <Field label="Summary" value={profile.summary} onChange={v => update("summary", v)} multiline />
      </SectionCard>

      {/* Skills */}
      <SectionCard title="Technical Skills" icon="⚡">
        <SkillsEditor skills={profile.skills || []} onChange={v => update("skills", v)} />
      </SectionCard>

      {/* Experience */}
      <SectionCard title="Work Experience & Internships" icon="💼">
        {!(profile.experience || []).length && <p style={{ color: theme.textMuted, fontSize: 13 }}>No experience extracted.</p>}
        {(profile.experience || []).map((exp, i) => (
          <div key={i} style={{ padding: 14, borderRadius: 12, backgroundColor: theme.surface, border: `1px solid ${theme.border}`, marginBottom: 12 }}>
            <Grid2>
              <Field label="Role / Title" value={exp.title} onChange={v => updateExpField(i, "title", v)} />
              <Field label="Company & Duration" value={exp.company} onChange={v => updateExpField(i, "company", v)} />
            </Grid2>
            {(exp.description || []).map((d, j) => (
              <div key={j} style={{ color: theme.textSecondary, fontSize: 13, marginTop: 6 }}>• {d}</div>
            ))}
          </div>
        ))}
      </SectionCard>

      {/* Education */}
      <SectionCard title="Education" icon="🎓">
        {!(profile.education || []).length && <p style={{ color: theme.textMuted, fontSize: 13 }}>No education extracted.</p>}
        {(profile.education || []).map((edu, i) => (
          <div key={i} style={{ marginBottom: 12 }}>
            <Grid2>
              <Field label="Degree / Course" value={edu.degree} onChange={v => updateEduField(i, "degree", v)} />
              <Field label="Institution" value={edu.institution} onChange={v => updateEduField(i, "institution", v)} />
              <Field label="Year" value={edu.year} onChange={v => updateEduField(i, "year", v)} />
            </Grid2>
          </div>
        ))}
      </SectionCard>

      {/* Certifications */}
      <SectionCard title="Certifications" icon="🏆">
        {!(profile.certifications || []).length && <p style={{ color: theme.textMuted, fontSize: 13 }}>No certifications extracted.</p>}
        {(profile.certifications || []).map((c, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <span style={{ color: theme.success }}>✓</span>
            <input value={c}
              onChange={e => { const a = [...profile.certifications]; a[i] = e.target.value; update("certifications", a); }}
              style={{ flex: 1, backgroundColor: theme.surface, border: `1px solid ${theme.border}`, borderRadius: 8, padding: "8px 12px", color: theme.text, fontSize: 13, outline: "none" }}
              onFocus={e => e.target.style.borderColor = theme.accent}
              onBlur={e => e.target.style.borderColor = theme.border}
            />
            <button onClick={() => update("certifications", profile.certifications.filter((_, j) => j !== i))}
              style={{ padding: "8px 10px", borderRadius: 8, border: "none", backgroundColor: "rgba(239,68,68,0.1)", color: theme.error, cursor: "pointer", fontSize: 12 }}>✕</button>
          </div>
        ))}
        <button onClick={() => update("certifications", [...(profile.certifications || []), ""])}
          style={{ marginTop: 6, padding: "8px 16px", borderRadius: 8, border: `1px dashed ${theme.border}`, backgroundColor: "transparent", color: theme.textMuted, fontSize: 13, cursor: "pointer" }}>
          + Add Certification
        </button>
      </SectionCard>

      {/* Projects */}
      <SectionCard title="Projects" icon="🚀">
        {!(profile.projects || []).length && <p style={{ color: theme.textMuted, fontSize: 13 }}>No projects extracted.</p>}
        {(profile.projects || []).map((p, i) => (
          <div key={i} style={{ padding: 14, borderRadius: 12, backgroundColor: theme.surface, border: `1px solid ${theme.border}`, marginBottom: 10 }}>
            <div style={{ fontWeight: 700, color: theme.accentLight, marginBottom: 6 }}>{p.name}</div>
            {p.tech && <div style={{ fontSize: 12, color: theme.textMuted, marginBottom: 4 }}>🛠 {p.tech}</div>}
            {(p.description || []).map((d, j) => (
              <div key={j} style={{ color: theme.textSecondary, fontSize: 13, marginBottom: 3 }}>• {d}</div>
            ))}
          </div>
        ))}
      </SectionCard>

      {/* Job Preferences */}
      <SectionCard title="Job Preferences" icon="🎯">
        <Grid2>
          {[
            ["Job Type", "job_type", "e.g. Full-time"],
            ["Work Mode", "work_mode", "Remote / Hybrid / Onsite"],
            ["Expected Salary", "expected_salary", "e.g. ₹8–12 LPA"],
            ["Notice Period", "notice_period", "e.g. 30 days"],
          ].map(([label, key, ph]) => (
            <div key={key} style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <label style={{ fontSize: 10, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.09em" }}>{label}</label>
              <input placeholder={ph} onChange={e => update(key, e.target.value)}
                style={{ backgroundColor: theme.surface, border: `1px solid ${theme.border}`, borderRadius: 10, padding: "10px 13px", color: theme.text, fontSize: 14, outline: "none", width: "100%" }}
                onFocus={e => e.target.style.borderColor = theme.accent}
                onBlur={e => e.target.style.borderColor = theme.border}
              />
            </div>
          ))}
        </Grid2>
      </SectionCard>

      {/* Action Buttons */}
      <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", flexWrap: "wrap", marginTop: 8 }}>
        <button onClick={onReset} style={{ padding: "12px 24px", borderRadius: 12, border: `1px solid ${theme.border}`, backgroundColor: "transparent", color: theme.textSecondary, fontSize: 14, cursor: "pointer", fontWeight: 600 }}>
          ← Start Over
        </button>
        <button onClick={onSubmit} disabled={submitting} style={{
          padding: "12px 32px", borderRadius: 12, border: "none",
          background: submitting ? theme.border : `linear-gradient(135deg, ${theme.accent}, #4f46e5)`,
          color: "white", fontSize: 14, cursor: submitting ? "default" : "pointer",
          fontWeight: 700, boxShadow: submitting ? "none" : "0 4px 20px rgba(99,102,241,0.35)", transition: "all 0.2s",
        }}>
          {submitting ? "Submitting..." : "✓ Submit to DEET →"}
        </button>
      </div>
    </div>
  );
}