"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Shield, Zap, FileCheck } from "lucide-react";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FileUploader from "@/components/FileUploader";
import JobDescInput from "@/components/JobDescInput";
import InstructionsInput from "@/components/InstructionsInput";
import { uploadResume, startProcessing } from "@/lib/api";

const FEATURES = [
  {
    icon: Shield,
    title: "Zero Hallucination",
    desc: "Only your real experience — nothing fabricated",
    color: "#10b981",
  },
  {
    icon: Zap,
    title: "ATS Optimized",
    desc: "Passes automated screening systems",
    color: "#f59e0b",
  },
  {
    icon: FileCheck,
    title: "Instant PDF",
    desc: "Download a polished resume in seconds",
    color: "#6366f1",
  },
];

export default function UploadPage() {
  const router = useRouter();
  const [file, setFile] = useState(null);
  const [jobDesc, setJobDesc] = useState("");
  const [instructions, setInstructions] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const canSubmit = file && jobDesc.trim().length > 20 && !loading;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setLoading(true);
    setError(null);

    try {
      const uploadResult = await uploadResume(file, jobDesc, instructions);
      const jobId = uploadResult.job_id;

      await startProcessing(jobId);

      router.push(`/processing?jobId=${jobId}`);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Header />

      <main style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        {/* Background Orbs */}
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />

        <div className="container-app" style={{ paddingTop: 60, paddingBottom: 80 }}>
          {/* Hero Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            style={{ textAlign: "center", marginBottom: 52 }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 18px",
                borderRadius: "var(--radius-full)",
                background: "var(--gradient-subtle)",
                border: "1px solid var(--border-color)",
                marginBottom: 24,
                fontSize: 13,
                fontWeight: 500,
                color: "var(--accent-primary)",
              }}
            >
              <Sparkles size={14} />
              AI-Powered Resume Tailoring
            </motion.div>

            <h1
              style={{
                fontSize: "clamp(32px, 5vw, 48px)",
                fontWeight: 800,
                lineHeight: 1.15,
                letterSpacing: "-0.03em",
                margin: "0 0 16px",
                color: "var(--text-primary)",
              }}
            >
              Tailor your resume to{" "}
              <span className="gradient-text">any job</span>
            </h1>

            <p
              style={{
                fontSize: 17,
                color: "var(--text-secondary)",
                maxWidth: 560,
                margin: "0 auto",
                lineHeight: 1.7,
              }}
            >
              Upload your resume and paste a job description. Our AI rephrases
              and reorders your{" "}
              <strong style={{ color: "var(--text-primary)" }}>real experience</strong>{" "}
              to maximize alignment — nothing fabricated, ever.
            </p>
          </motion.div>

          {/* Feature Chips */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 16,
              marginBottom: 48,
              flexWrap: "wrap",
            }}
          >
            {FEATURES.map((f, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "10px 18px",
                  borderRadius: "var(--radius-full)",
                  background: "var(--bg-card)",
                  border: "1px solid var(--border-color)",
                  fontSize: 13,
                  color: "var(--text-secondary)",
                }}
              >
                <f.icon size={16} color={f.color} />
                <span>
                  <strong style={{ color: "var(--text-primary)" }}>{f.title}</strong>{" "}
                  — {f.desc}
                </span>
              </div>
            ))}
          </motion.div>

          {/* Upload Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="glass-card"
            style={{ padding: "36px 32px", marginBottom: 32 }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
              {/* Step 1: File Upload */}
              <div>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 12,
                    fontWeight: 600,
                    fontSize: 15,
                    color: "var(--text-primary)",
                  }}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 24,
                      height: 24,
                      borderRadius: "var(--radius-full)",
                      background: "var(--gradient-primary)",
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#fff",
                    }}
                  >
                    1
                  </span>
                  Upload Your Resume
                </label>
                <FileUploader file={file} onFileChange={setFile} />
              </div>

              {/* Step 2: Job Description */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 24,
                      height: 24,
                      borderRadius: "var(--radius-full)",
                      background: "var(--gradient-primary)",
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#fff",
                    }}
                  >
                    2
                  </span>
                  <span style={{ fontWeight: 600, fontSize: 15, color: "var(--text-primary)" }}>
                    Paste Job Description
                  </span>
                </div>
                <div style={{ marginLeft: 32 }}>
                  <JobDescInput value={jobDesc} onChange={setJobDesc} />
                </div>
              </div>

              {/* Step 3: Instructions (optional) */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 24,
                      height: 24,
                      borderRadius: "var(--radius-full)",
                      background: "var(--gradient-primary)",
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#fff",
                    }}
                  >
                    3
                  </span>
                  <span style={{ fontWeight: 600, fontSize: 15, color: "var(--text-primary)" }}>
                    Additional Instructions
                  </span>
                  <span style={{ fontSize: 12, color: "var(--text-muted)" }}>(optional)</span>
                </div>
                <div style={{ marginLeft: 32 }}>
                  <InstructionsInput value={instructions} onChange={setInstructions} />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div style={{ marginTop: 32, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
              {error && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{
                    color: "var(--accent-error)",
                    fontSize: 14,
                    margin: 0,
                    textAlign: "center",
                  }}
                >
                  {error}
                </motion.p>
              )}

              <button
                className="btn-glow"
                id="submit-tailor-btn"
                onClick={handleSubmit}
                disabled={!canSubmit}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 16,
                  padding: "16px 40px",
                }}
              >
                {loading ? (
                  <>
                    <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                    Processing...
                  </>
                ) : (
                  <>
                    Tailor My Resume
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

              {!canSubmit && !loading && (
                <p style={{ color: "var(--text-muted)", fontSize: 12, margin: 0 }}>
                  Upload a resume and paste a job description (min 20 chars) to continue
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
