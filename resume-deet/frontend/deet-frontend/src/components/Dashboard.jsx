import { useState, useEffect } from "react";
import theme from "../theme";

const API_BASE = "http://localhost:5000/api";

export default function Dashboard({ onBack }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/profile/list`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => { setData({ total: 0, profiles: [] }); setLoading(false); });
  }, []);

  if (loading) return (
    <div style={{ textAlign: "center", padding: 60, color: theme.textMuted }}>
      Loading dashboard...
    </div>
  );

  const profiles = data?.profiles || [];

  // Top skills across all profiles
  const skillsCount = {};
  profiles.forEach(p => (p.skills || []).forEach(s => {
    skillsCount[s] = (skillsCount[s] || 0) + 1;
  }));
  const topSkills = Object.entries(skillsCount).sort((a, b) => b[1] - a[1]).slice(0, 8);

  return (
    <div className="fade-up">
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 28 }}>
        <button onClick={onBack} style={{
          padding: "8px 16px", borderRadius: 10, border: `1px solid ${theme.border}`,
          backgroundColor: "transparent", color: theme.textSecondary, fontSize: 13, cursor: "pointer",
        }}>← Back</button>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: theme.text }}>📊 Dashboard</h2>
      </div>

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 14, marginBottom: 24 }}>
        {[
          { label: "Total Registered", value: profiles.length, icon: "👥", color: theme.accent },
          { label: "With GitHub", value: profiles.filter(p => p.github).length, icon: "💻", color: theme.success },
          { label: "With LinkedIn", value: profiles.filter(p => p.linkedin).length, icon: "🔗", color: "#0ea5e9" },
          { label: "Avg Skills", value: profiles.length ? Math.round(profiles.reduce((a, p) => a + (p.skills?.length || 0), 0) / profiles.length) : 0, icon: "⚡", color: theme.warning },
        ].map((stat, i) => (
          <div key={i} style={{
            backgroundColor: theme.card, border: `1px solid ${theme.border}`,
            borderRadius: 14, padding: 18, textAlign: "center",
          }}>
            <div style={{ fontSize: 26, marginBottom: 6 }}>{stat.icon}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: 11, color: theme.textMuted, marginTop: 2 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Top Skills */}
      {topSkills.length > 0 && (
        <div style={{
          backgroundColor: theme.card, border: `1px solid ${theme.border}`,
          borderRadius: 16, padding: 20, marginBottom: 20,
        }}>
          <h3 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 700, color: theme.text }}>
            ⚡ Most Common Skills
          </h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {topSkills.map(([skill, count]) => (
              <div key={skill} style={{
                padding: "6px 14px", borderRadius: 20, fontSize: 13, fontWeight: 500,
                backgroundColor: "rgba(99,102,241,0.12)", color: theme.accentLight,
                border: "1px solid rgba(99,102,241,0.25)",
              }}>
                {skill} <span style={{ color: theme.textMuted, fontSize: 11 }}>×{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Profiles List */}
      <div style={{
        backgroundColor: theme.card, border: `1px solid ${theme.border}`,
        borderRadius: 16, padding: 20,
      }}>
        <h3 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 700, color: theme.text }}>
          👥 Registered Profiles ({profiles.length})
        </h3>

        {profiles.length === 0 && (
          <p style={{ color: theme.textMuted, fontSize: 13 }}>No profiles registered yet.</p>
        )}

        {profiles.map((p, i) => (
          <div key={i}
            onClick={() => setSelected(selected === i ? null : i)}
            style={{
              padding: "14px 0",
              borderBottom: i < profiles.length - 1 ? `1px solid ${theme.border}` : "none",
              cursor: "pointer",
            }}>
            {/* Row */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 38, height: 38, borderRadius: "50%", flexShrink: 0,
                  background: `linear-gradient(135deg, ${theme.accent}, ${theme.success})`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 15, fontWeight: 800, color: "white",
                }}>
                  {(p.name || "?")[0].toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: theme.text }}>{p.name || "Unknown"}</div>
                  <div style={{ fontSize: 12, color: theme.textSecondary }}>{p.email}</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {(p.skills || []).slice(0, 3).map(s => (
                  <span key={s} style={{
                    padding: "3px 10px", borderRadius: 20, fontSize: 11,
                    backgroundColor: "rgba(99,102,241,0.1)", color: theme.accentLight,
                  }}>{s}</span>
                ))}
                {(p.skills || []).length > 3 && (
                  <span style={{ padding: "3px 8px", fontSize: 11, color: theme.textMuted }}>
                    +{p.skills.length - 3}
                  </span>
                )}
              </div>
            </div>

            {/* Expanded Details */}
            {selected === i && (
              <div style={{ marginTop: 14, padding: 14, backgroundColor: theme.surface, borderRadius: 12 }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10, fontSize: 12, marginBottom: 10 }}>
                  {p.phone && <div><span style={{ color: theme.textMuted }}>Phone: </span><span style={{ color: theme.text }}>{p.phone}</span></div>}
                  {p.location && <div><span style={{ color: theme.textMuted }}>Location: </span><span style={{ color: theme.text }}>{p.location}</span></div>}
                  {p.education?.[0] && <div><span style={{ color: theme.textMuted }}>Degree: </span><span style={{ color: theme.text }}>{p.education[0].degree}</span></div>}
                  {p.experience?.[0] && <div><span style={{ color: theme.textMuted }}>Experience: </span><span style={{ color: theme.text }}>{p.experience[0].title}</span></div>}
                  {p.certifications?.length > 0 && <div><span style={{ color: theme.textMuted }}>Certifications: </span><span style={{ color: theme.text }}>{p.certifications.length}</span></div>}
                  {p.projects?.length > 0 && <div><span style={{ color: theme.textMuted }}>Projects: </span><span style={{ color: theme.text }}>{p.projects.length}</span></div>}
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {p.github && <a href={p.github} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: theme.success, textDecoration: "none" }}>💻 {p.github}</a>}
                  {p.linkedin && <a href={p.linkedin} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: theme.accentLight, textDecoration: "none" }}>🔗 {p.linkedin}</a>}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}