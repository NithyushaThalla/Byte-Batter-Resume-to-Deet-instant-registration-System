import theme from "../theme";

export default function SuccessScreen({ profile, profileId, onReset, onDashboard }) {
  return (
    <div className="fade-up">
      {/* Hero */}
      <div style={{ textAlign: "center", padding: "36px 16px 28px" }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
        <h2 style={{ fontSize: 26, fontWeight: 800, color: theme.success, marginBottom: 8 }}>
          Profile Registered!
        </h2>
        <p style={{ color: theme.textSecondary, fontSize: 14, marginBottom: 4 }}>
          Your DEET profile has been created successfully.
        </p>
        <p style={{ color: theme.textMuted, fontSize: 11, fontFamily: "monospace" }}>
          ID: {profileId}
        </p>
      </div>

      {/* Profile Summary Card */}
      <div style={{
        backgroundColor: theme.card, border: `1px solid ${theme.border}`,
        borderRadius: 20, padding: 24, marginBottom: 18, width: "100%",
      }}>
        {/* Avatar + Name */}
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20, flexWrap: "wrap" }}>
          <div style={{
            width: 56, height: 56, borderRadius: "50%", flexShrink: 0,
            background: `linear-gradient(135deg, ${theme.accent}, ${theme.success})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 22, fontWeight: 800, color: "white",
          }}>
            {(profile.name || "?")[0].toUpperCase()}
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: theme.text }}>{profile.name || "—"}</div>
            <div style={{ fontSize: 13, color: theme.textSecondary }}>
              {profile.email}{profile.phone ? ` • ${profile.phone}` : ""}
            </div>
            <div style={{ fontSize: 12, color: theme.textMuted }}>{profile.location || ""}</div>
          </div>
        </div>

        {/* Social Links */}
        {(profile.linkedin || profile.github) && (
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
            {profile.linkedin && (
              <a href={profile.linkedin} target="_blank" rel="noreferrer" style={{
                padding: "6px 14px", borderRadius: 20, fontSize: 12, textDecoration: "none",
                backgroundColor: "rgba(99,102,241,0.15)", color: theme.accentLight,
                border: "1px solid rgba(99,102,241,0.3)",
              }}>🔗 LinkedIn</a>
            )}
            {profile.github && (
              <a href={profile.github} target="_blank" rel="noreferrer" style={{
                padding: "6px 14px", borderRadius: 20, fontSize: 12, textDecoration: "none",
                backgroundColor: "rgba(16,185,129,0.1)", color: theme.success,
                border: "1px solid rgba(16,185,129,0.25)",
              }}>💻 GitHub</a>
            )}
          </div>
        )}

        {/* Summary */}
        {profile.summary && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.09em", marginBottom: 6 }}>Summary</div>
            <div style={{ fontSize: 13, color: theme.textSecondary, lineHeight: 1.6 }}>{profile.summary}</div>
          </div>
        )}

        {/* Skills */}
        {profile.skills?.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.09em", marginBottom: 8 }}>Skills</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {profile.skills.map(s => (
                <span key={s} style={{
                  padding: "4px 12px", borderRadius: 20, fontSize: 12,
                  backgroundColor: "rgba(99,102,241,0.12)", color: theme.accentLight,
                  border: "1px solid rgba(99,102,241,0.25)",
                }}>{s}</span>
              ))}
            </div>
          </div>
        )}

        {/* Education */}
        {profile.education?.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.09em", marginBottom: 8 }}>Education</div>
            {profile.education.map((e, i) => (
              <div key={i} style={{
                display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                padding: "10px 0", borderBottom: i < profile.education.length - 1 ? `1px solid ${theme.border}` : "none",
                flexWrap: "wrap", gap: 4,
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: theme.text }}>{e.degree}</div>
                  <div style={{ fontSize: 12, color: theme.textSecondary }}>{e.institution}</div>
                </div>
                {e.year && <span style={{ fontSize: 12, color: theme.textMuted, flexShrink: 0 }}>{e.year}</span>}
              </div>
            ))}
          </div>
        )}

        {/* Experience */}
        {profile.experience?.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.09em", marginBottom: 8 }}>Experience</div>
            {profile.experience.map((e, i) => (
              <div key={i} style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: theme.text }}>{e.title}</div>
                <div style={{ fontSize: 12, color: theme.textSecondary }}>{e.company}</div>
                {e.description?.slice(0, 2).map((d, j) => (
                  <div key={j} style={{ fontSize: 12, color: theme.textMuted, marginTop: 3 }}>• {d}</div>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* Projects */}
        {profile.projects?.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.09em", marginBottom: 8 }}>Projects</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {profile.projects.map((p, i) => (
                <div key={i} style={{
                  padding: "8px 14px", borderRadius: 10, fontSize: 13, fontWeight: 600,
                  backgroundColor: theme.surface, border: `1px solid ${theme.border}`,
                  color: theme.accentLight,
                }}>{p.name}</div>
              ))}
            </div>
          </div>
        )}

        {/* Certifications */}
        {profile.certifications?.length > 0 && (
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.09em", marginBottom: 8 }}>Certifications</div>
            {profile.certifications.map((c, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <span style={{ color: theme.success }}>✓</span>
                <span style={{ fontSize: 13, color: theme.textSecondary }}>{c}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Buttons */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button onClick={onDashboard} style={{
          flex: 1, minWidth: 140, padding: "13px 20px", borderRadius: 12,
          border: `1px solid ${theme.border}`, backgroundColor: theme.surface,
          color: theme.text, fontSize: 14, cursor: "pointer", fontWeight: 600,
        }}>📊 View Dashboard</button>
        <button onClick={onReset} style={{
          flex: 1, minWidth: 140, padding: "13px 20px", borderRadius: 12, border: "none",
          background: `linear-gradient(135deg, ${theme.accent}, #4f46e5)`,
          color: "white", fontSize: 14, cursor: "pointer", fontWeight: 700,
          boxShadow: "0 4px 20px rgba(99,102,241,0.35)",
        }}>+ Register Another</button>
      </div>
    </div>
  );
}