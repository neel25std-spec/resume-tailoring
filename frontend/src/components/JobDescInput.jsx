"use client";

import { useState, useRef, useEffect } from "react";
import { Briefcase } from "lucide-react";

/**
 * Job description textarea with character count and auto-expanding height.
 *
 * @param {{ value: string, onChange: (val: string) => void }} props
 */
export default function JobDescInput({ value, onChange }) {
  const textareaRef = useRef(null);
  const maxChars = 8000;

  // Auto-expand textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = Math.max(160, el.scrollHeight) + "px";
    }
  }, [value]);

  return (
    <div>
      <label
        htmlFor="job-description-input"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 10,
          fontWeight: 600,
          fontSize: 15,
          color: "var(--text-primary)",
        }}
      >
        <Briefcase size={18} color="var(--accent-primary)" />
        Job Description
      </label>

      <textarea
        ref={textareaRef}
        id="job-description-input"
        className="input-field"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste the full job description from LinkedIn or any job board here..."
        rows={7}
        maxLength={maxChars}
        style={{ minHeight: 160 }}
      />

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginTop: 6,
        }}
      >
        <span
          style={{
            fontSize: 12,
            color:
              value.length > maxChars * 0.9
                ? "var(--accent-warning)"
                : "var(--text-muted)",
          }}
        >
          {value.length.toLocaleString()} / {maxChars.toLocaleString()}
        </span>
      </div>
    </div>
  );
}
