"use client";

export default function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--border-color)",
        padding: "24px 0",
        textAlign: "center",
        color: "var(--text-muted)",
        fontSize: 13,
        position: "relative",
        zIndex: 1,
      }}
    >
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 24px" }}>
        <p style={{ margin: 0 }}>
          Built with care &middot; Your resume data is never stored permanently
        </p>
      </div>
    </footer>
  );
}
