"use client";

/**
 * Visual keyword match display — shows which JD keywords were found in the resume.
 *
 * @param {{ matches: Array<{keyword: string, found: boolean, matched_text: string|null}>, percentage: number }} props
 */
export default function KeywordMatch({ matches = [], percentage = 0 }) {
  const matched = matches.filter((m) => m.found);
  const missed = matches.filter((m) => !m.found);

  return (
    <div className="glass-card" style={{ padding: 28 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
      >
        <h3
          style={{
            margin: 0,
            fontSize: 16,
            fontWeight: 700,
            color: "var(--text-primary)",
          }}
        >
          Keyword Match
        </h3>
        <span
          className="gradient-text"
          style={{ fontSize: 24, fontWeight: 700 }}
        >
          {Math.round(percentage)}%
        </span>
      </div>

      {/* Progress Bar */}
      <div className="progress-track" style={{ marginBottom: 24 }}>
        <div
          className="progress-fill"
          style={{ width: `${Math.min(100, percentage)}%` }}
        />
      </div>

      {/* Matched Keywords */}
      {matched.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <p
            style={{
              margin: "0 0 8px",
              fontSize: 12,
              fontWeight: 600,
              color: "var(--accent-success)",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            Matched ({matched.length})
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 6,
            }}
          >
            {matched.map((m, i) => (
              <span key={i} className="badge badge-match">
                {m.keyword}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Missing Keywords */}
      {missed.length > 0 && (
        <div>
          <p
            style={{
              margin: "0 0 8px",
              fontSize: 12,
              fontWeight: 600,
              color: "var(--accent-error)",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            Missing ({missed.length})
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 6,
            }}
          >
            {missed.map((m, i) => (
              <span key={i} className="badge badge-miss">
                {m.keyword}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
