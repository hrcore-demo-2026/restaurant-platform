export default function Loading() {
  return (
    <div style={{ minHeight: "100svh", display: "grid", placeItems: "center", background: "#0b231d", color: "#fbf7f0", padding: 24 }}>
      <div style={{ textAlign: "center", animation: "fade .4s ease both" }}>
        <div
          aria-hidden
          style={{
            width: 54,
            height: 54,
            margin: "0 auto 18px",
            borderRadius: "50%",
            border: "2px solid rgba(251,247,240,.25)",
            borderTopColor: "#fbf7f0",
            animation: "spin 1s linear infinite",
          }}
        />
        <p style={{ fontFamily: "var(--font-display)", fontSize: 20, letterSpacing: "-.01em" }}>Setting the table…</p>
        <p style={{ opacity: 0.6, fontSize: 14, marginTop: 6 }}>One moment while the kitchen wakes up.</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  );
}
