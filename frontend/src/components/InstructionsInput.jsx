"use client";

import { MessageSquarePlus } from "lucide-react";

/**
 * Additional instructions textarea for extra tailoring guidance.
 *
 * @param {{ value: string, onChange: (val: string) => void }} props
 */
export default function InstructionsInput({ value, onChange }) {
  return (
    <div>
      <label
        htmlFor="instructions-input"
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
        <MessageSquarePlus size={18} color="var(--accent-secondary)" />
        Additional Instructions
        <span
          style={{
            fontSize: 12,
            color: "var(--text-muted)",
            fontWeight: 400,
          }}
        >
          (optional)
        </span>
      </label>

      <textarea
        id="instructions-input"
        className="input-field"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="E.g., 'Emphasize my leadership experience' or 'I recently earned AWS Solutions Architect certification'"
        rows={3}
        maxLength={2000}
        style={{ minHeight: 80 }}
      />
    </div>
  );
}
