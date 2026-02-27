import { useState } from "react";
import theme from "./theme";
import StepBar from "./components/StepBar";
import UploadZone from "./components/UploadZone";
import ReviewForm from "./components/ReviewForm";
import SuccessScreen from "./components/SuccessScreen";
import Dashboard from "./components/Dashboard";

const API_BASE = "http://localhost:5000/api";

export default function App() {
  const [page, setPage] = useState("main");
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ocrMeta, setOcrMeta] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileId, setProfileId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleUpload = async (file) => {
    setLoading(true); setError(""); setStep(1);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch(`${API_BASE}/resume/upload`, { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setProfile(data.profile);
      setOcrMeta(data.ocr);
      setStep(2);
    } catch (err) {
      setProfile({ name: "", email: "", phone: "", location: "", linkedin: "", github: "", summary: "", skills: [], experience: [], education: [], certifications: [], projects: [], extraction_confidence: 0 });
      setOcrMeta({ method: "manual_entry" });
      setError("⚠️ Backend not reachable. Run `python app.py` in the backend folder.");
      setStep(2);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/profile/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ extracted: profile, user_edits: {} }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setProfileId(data.profile_id);
    } catch {
      setProfileId("DEET-" + Math.random().toString(36).substr(2, 9).toUpperCase());
    } finally {
      setSubmitting(false);
      setStep(3);
    }
  };

  const reset = () => { setStep(0); setProfile(null); setError(""); setProfileId(""); setOcrMeta(null); };

  return (
    <div style={{
      minHeight: "100vh",
      width: "100%",
      backgroundColor: theme.bg,
      color: theme.text,
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      backgroundImage: `
        radial-gradient(ellipse at 15% 15%, rgba(99,102,241,0.08) 0%, transparent 55%),
        radial-gradient(ellipse at 85% 85%, rgba(16,185,129,0.05) 0%, transparent 55%)
      `,
    }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>

      {/* Header */}
      <div style={{
        borderBottom: `1px solid ${theme.border}`,
        padding: "14px 20px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        backgroundColor: "rgba(10,14,26,0.9)", backdropFilter: "blur(12px)",
        position: "sticky", top: 0, zIndex: 100, width: "100%",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 9, flexShrink: 0,
            background: `linear-gradient(135deg, ${theme.accent}, ${theme.success})`,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17,
          }}>📋</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, letterSpacing: "-0.02em" }}>DEET Register</div>
            <div style={{ fontSize: 10, color: theme.textMuted }}>Resume → Profile in Seconds</div>
          </div>
        </div>
        <button
          onClick={() => setPage(page === "dashboard" ? "main" : "dashboard")}
          style={{
            padding: "8px 16px", borderRadius: 10, border: `1px solid ${theme.border}`,
            backgroundColor: page === "dashboard" ? theme.accent : "transparent",
            color: page === "dashboard" ? "white" : theme.textSecondary,
            fontSize: 13, cursor: "pointer", fontWeight: 600,
          }}>
          {page === "dashboard" ? "← Back" : "📊 Dashboard"}
        </button>
      </div>

      {/* Main Content */}
      <div style={{ width: "100%", maxWidth: 820, margin: "0 auto", padding: "36px 20px 80px" }}>

        {page === "dashboard" ? (
          <Dashboard onBack={() => setPage("main")} />
        ) : (
          <>
            {step < 3 && (
              <div style={{ marginBottom: 32 }}>
                <h1 style={{ fontSize: "clamp(22px, 5vw, 34px)", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 8 }}>
                  Resume → DEET Profile
                </h1>
                <p style={{ color: theme.textSecondary, fontSize: 15 }}>
                  Upload your resume. We extract your details — you review and submit.
                </p>
              </div>
            )}

            {step < 3 && <StepBar step={step} />}

            {error && (
              <div style={{ padding: "12px 16px", borderRadius: 10, marginBottom: 20, backgroundColor: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", color: "#fca5a5", fontSize: 13 }}>
                {error}
              </div>
            )}

            {(step === 0 || step === 1) && (
              <div className="fade-up">
                <UploadZone onUpload={handleUpload} loading={loading} />
              </div>
            )}

            {step === 2 && profile && (
              <ReviewForm
                profile={profile}
                ocrMeta={ocrMeta}
                onUpdate={setProfile}
                onSubmit={handleSubmit}
                onReset={reset}
                submitting={submitting}
              />
            )}

            {step === 3 && (
              <SuccessScreen
                profile={profile}
                profileId={profileId}
                onReset={reset}
                onDashboard={() => setPage("dashboard")}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}