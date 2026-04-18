"use client";

import { useMemo } from "react";

/**
 * Circular gauge showing the ATS compliance score.
 *
 * @param {{ score: number, criteria: Array<{name: string, passed: boolean, message: string}>, recommendations: string[] }} props
 */
export default function ATSScoreCard({ score = 0, criteria = [], recommendations = [] }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const scoreColor = useMemo(() => {
    if (score >= 80) return "#10b981";
    if (score >= 60) return "#f59e0b";
    return "#ef4444";
  }, [score]);

  const scoreLabel = useMemo(() => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    if (score >= 40) return "Fair";
    return "Needs Work";
  }, [score]);

  return (
    <div className="glass-card" style={{ padding: 28 }}>
      <h3
        style={{
          margin: "0 0 20px 0",
          fontSize: 16,
          fontWeight: 700,
          color: "var(--text-primary)",
        }}
      >
        ATS Compliance Score
      </h3>

      {/* Score Ring */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 32,
          marginBottom: 24,
        }}
      >
        <div className="score-ring">
          <svg width={128} height={128}>
            {/* Background ring */}
            <circle
              cx={64}
              cy={64}
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth={8}
            />
            {/* Score ring */}
            <circle
              cx={64}
              cy={64}
              r={radius}
              fill="none"
              stroke={scoreColor}
              strokeWidth={8}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              style={{
                transition: "stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            />
          </svg>
          <span className="score-value" style={{ color: scoreColor }}>
            {score}
          </span>
        </div>

        <div>
          <p
            style={{
              margin: 0,
              fontWeight: 700,
              fontSize: 20,
              color: scoreColor,
            }}
          >
            {scoreLabel}
          </p>
          <p
            style={{
              margin: "4px 0 0",
              fontSize: 13,
              color: "var(--text-secondary)",
            }}
          >
            {criteria.filter((c) => c.passed).length} of {criteria.length} checks passed
          </p>
        </div>
      </div>

      {/* Criteria List */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {criteria.map((c, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "8px 12px",
              borderRadius: "var(--radius-sm)",
              background: c.passed
                ? "rgba(16, 185, 129, 0.05)"
                : "rgba(239, 68, 68, 0.05)",
              border: `1px solid ${
                c.passed ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)"
              }`,
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>
              {c.name}
            </span>
            <span
              className={`badge ${c.passed ? "badge-match" : "badge-miss"}`}
              style={{ fontSize: 11 }}
            >
              {c.passed ? "Pass" : "Fail"}
            </span>
          </div>
        ))}
      </div>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <p
            style={{
              margin: "0 0 8px",
              fontWeight: 600,
              fontSize: 13,
              color: "var(--accent-warning)",
            }}
          >
            Recommendations
          </p>
          <ul
            style={{
              margin: 0,
              paddingLeft: 18,
              display: "flex",
              flexDirection: "column",
              gap: 4,
            }}
          >
            {recommendations.map((rec, i) => (
              <li
                key={i}
                style={{
                  fontSize: 13,
                  color: "var(--text-secondary)",
                  lineHeight: 1.5,
                }}
              >
                {rec}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
