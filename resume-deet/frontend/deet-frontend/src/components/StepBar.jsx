import theme from "../theme";

export default function StepBar({ step }) {
  const steps = ["Upload", "Extracting", "Review & Edit", "Registered"];
  return (
    <div style={{ display: "flex", alignItems: "center", marginBottom: 36, width: "100%" }}>
      {steps.map((s, i) => {
        const active = i === step;
        const done = i < step;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", flex: i < steps.length - 1 ? 1 : "none" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <div style={{
                width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
                backgroundColor: done ? theme.success : active ? theme.accent : theme.card,
                border: `2px solid ${done ? theme.success : active ? theme.accent : theme.border}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 13, fontWeight: 700,
                color: done || active ? "white" : theme.textMuted,
                transition: "all 0.3s",
              }}>
                {done ? "✓" : i + 1}
              </div>
              <span style={{
                fontSize: 10, whiteSpace: "nowrap",
                color: active ? theme.accentLight : done ? theme.success : theme.textMuted,
                fontWeight: active ? 700 : 400,
              }}>
                {s}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div style={{
                flex: 1, height: 2, margin: "0 6px", marginBottom: 20,
                backgroundColor: done ? theme.success : theme.border,
                transition: "background-color 0.3s",
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}