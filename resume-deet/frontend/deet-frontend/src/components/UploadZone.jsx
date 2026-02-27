import { useState, useCallback, useRef } from "react";
import theme from "../theme";

export default function UploadZone({ onUpload, loading }) {
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState("");
  const fileRef = useRef();

  const handleFile = (file) => {
    if (!file) return;
    setFileName(file.name);
    onUpload(file);
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }, []);

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      onClick={() => !loading && fileRef.current?.click()}
      style={{
        border: `2px dashed ${dragging ? theme.accent : theme.border}`,
        borderRadius: 20,
        padding: "48px 24px",
        textAlign: "center",
        cursor: loading ? "default" : "pointer",
        backgroundColor: dragging ? "rgba(99,102,241,0.05)" : theme.card,
        transition: "all 0.3s",
        width: "100%",
      }}
    >
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg"
        style={{ display: "none" }}
        onChange={(e) => handleFile(e.target.files[0])}
      />

      <div style={{ fontSize: 48, marginBottom: 14 }}>
        {loading ? "⏳" : fileName ? "📄" : "📋"}
      </div>

      <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 8, color: theme.text }}>
        {loading ? "Processing your resume..." : fileName || "Drop your resume here"}
      </div>

      <div style={{ color: theme.textMuted, fontSize: 13, marginBottom: 20 }}>
        {loading ? "OCR + NLP extraction in progress" : "PDF, PNG, JPG • Max 16MB"}
      </div>

      {!loading && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
          {["PDF", "PNG", "JPG"].map(t => (
            <span key={t} style={{
              padding: "4px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600,
              backgroundColor: "rgba(99,102,241,0.1)", color: theme.accentLight,
              border: "1px solid rgba(99,102,241,0.25)",
            }}>{t}</span>
          ))}
        </div>
      )}

      {loading && (
        <div style={{ marginTop: 20, height: 4, borderRadius: 2, backgroundColor: theme.border, overflow: "hidden" }}>
          <div style={{ height: "100%", borderRadius: 2, backgroundColor: theme.accent, animation: "loadbar 1.8s ease-in-out infinite" }} />
        </div>
      )}
    </div>
  );
}