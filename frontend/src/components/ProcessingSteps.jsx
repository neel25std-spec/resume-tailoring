"use client";

import { motion } from "framer-motion";
import {
  FileSearch,
  Brain,
  Target,
  ShieldCheck,
  FileOutput,
  CheckCircle2,
  Loader2,
} from "lucide-react";

const STEPS = [
  { label: "Parsing Resume", description: "Extracting text from your document", icon: FileSearch },
  { label: "Analyzing Structure", description: "Identifying sections and content", icon: Brain },
  { label: "Tailoring Content", description: "Optimizing for the job description", icon: Target },
  { label: "ATS Validation", description: "Checking compliance standards", icon: ShieldCheck },
  { label: "Generating PDF", description: "Creating your tailored resume", icon: FileOutput },
];

/**
 * Animated step-by-step progress display for the processing page.
 *
 * @param {{ currentStep: number, stepLabel: string, status: string }} props
 */
export default function ProcessingSteps({ currentStep, stepLabel, status }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {STEPS.map((step, idx) => {
        const stepNum = idx + 1;
        const isActive = stepNum === currentStep;
        const isCompleted = stepNum < currentStep || status === "completed";
        const isPending = stepNum > currentStep && status !== "completed";

        const Icon = step.icon;

        let stateClass = "pending";
        if (isActive) stateClass = "active";
        if (isCompleted) stateClass = "completed";

        return (
          <motion.div
            key={stepNum}
            className={`step-indicator ${stateClass}`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1, duration: 0.3 }}
          >
            {/* Step Icon/Status */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 40,
                height: 40,
                borderRadius: "var(--radius-md)",
                background: isCompleted
                  ? "rgba(16, 185, 129, 0.1)"
                  : isActive
                  ? "rgba(99, 102, 241, 0.1)"
                  : "rgba(255, 255, 255, 0.03)",
                flexShrink: 0,
              }}
            >
              {isCompleted ? (
                <CheckCircle2 size={20} color="#10b981" />
              ) : isActive ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <Loader2 size={20} color="#6366f1" />
                </motion.div>
              ) : (
                <Icon size={20} color="var(--text-muted)" />
              )}
            </div>

            {/* Step Text */}
            <div style={{ flex: 1 }}>
              <p
                style={{
                  margin: 0,
                  fontWeight: 600,
                  fontSize: 14,
                  color: isActive
                    ? "var(--text-primary)"
                    : isCompleted
                    ? "var(--accent-success)"
                    : "var(--text-muted)",
                }}
              >
                {step.label}
              </p>
              <p
                style={{
                  margin: 0,
                  fontSize: 12,
                  color: "var(--text-muted)",
                  marginTop: 2,
                }}
              >
                {isActive ? stepLabel : step.description}
              </p>
            </div>

            {/* Completion badge */}
            {isCompleted && (
              <span
                className="badge badge-match"
                style={{ fontSize: 11 }}
              >
                Done
              </span>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
