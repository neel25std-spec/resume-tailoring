"use client";
 
import { useEffect, useState, Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Download, RotateCcw, FileText, CheckCircle2, AlertCircle } from "lucide-react";
 
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ATSScoreCard from "@/components/ATSScoreCard";
import KeywordMatch from "@/components/KeywordMatch";
import { getResult, getDownloadUrl } from "@/lib/api";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
 
/**
 * Helper to highlight keywords in a string.
 */
function HighlightText({ text, keywords = [] }) {
  if (!text || !keywords.length) return <span>{text}</span>;
 
  // Sort keywords by length descending to match longer phrases first
  const sortedKeywords = [...new Set(keywords.map((k) => k.keyword).filter(Boolean))].sort(
    (a, b) => b.length - a.length
  );
  if (!sortedKeywords.length) return <span>{text}</span>;
  const regex = new RegExp(`(${sortedKeywords.map(escapeRegex).join("|")})`, "gi");
  const parts = text.split(regex);
 
  return (
    <span>
      {parts.map((part, i) => {
        const isMatch = sortedKeywords.some((k) => k.toLowerCase() === part.toLowerCase());
        return isMatch ? (
          <span key={i} className="highlight">
            {part}
          </span>
        ) : (
          part
        );
      })}
    </span>
  );
}
 
function ResultContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const jobId = searchParams.get("jobId");
 
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
 
  const keywordList = useMemo(() => {
    return (result?.keyword_matches || []).filter(m => m.found);
  }, [result]);
 
  useEffect(() => {
    if (!jobId) {
      router.push("/");
      return;
    }
 
    const fetchResult = async () => {
      try {
        const data = await getResult(jobId);
        setResult(data);
      } catch (err) {
        setError(err.message || "Failed to load results.");
      } finally {
        setLoading(false);
      }
    };
 
    fetchResult();
  }, [jobId, router]);
 
  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          background: "var(--bg-primary)",
        }}
      >
        <div className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }
 
  if (error) {
    return (
      <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <Header />
        <main style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ textAlign: "center", padding: 24 }}>
            <AlertCircle size={48} color="var(--accent-error)" style={{ marginBottom: 16 }} />
            <p style={{ color: "var(--accent-error)", fontSize: 16, marginBottom: 24 }}>{error}</p>
            <button className="btn-secondary" onClick={() => router.push("/")}>
              Try Again
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }
 
  const atsReport = result?.ats_report || {};
  const keywordMatches = result?.keyword_matches || [];
  const matchPercentage = result?.match_percentage || 0;
  const tailoredResume = result?.tailored_resume || {};
 
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Header />
 
      <main style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <div className="orb orb-1" />
        <div className="orb orb-3" />
 
        <div className="container-app" style={{ paddingTop: 48, paddingBottom: 80 }}>
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: "center", marginBottom: 40 }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 16px",
                borderRadius: "var(--radius-full)",
                background: "rgba(16, 185, 129, 0.1)",
                border: "1px solid rgba(16, 185, 129, 0.2)",
                color: "#10b981",
                fontSize: 14,
                fontWeight: 600,
                marginBottom: 16,
              }}
            >
              <CheckCircle2 size={16} />
              Optimization Complete
            </div>
            <h1
              style={{
                fontSize: "clamp(28px, 4vw, 40px)",
                fontWeight: 800,
                letterSpacing: "-0.03em",
                margin: "0 0 12px",
              }}
            >
              Your Tailored Resume is <span className="gradient-text">Ready</span>
            </h1>
            <p style={{ fontSize: 17, color: "var(--text-secondary)", maxWidth: 600, margin: "0 auto" }}>
              We&apos;ve optimized your experience for the job description. Download your PDF or review the analysis below.
            </p>
          </motion.div>
 
          {/* Main Action Bar */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 16,
              marginBottom: 48,
              flexWrap: "wrap",
            }}
          >
            <a
              href={getDownloadUrl(jobId)}
              className="btn-glow"
              id="download-resume-btn"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontSize: 16,
                padding: "16px 40px",
                textDecoration: "none",
              }}
            >
              <Download size={20} />
              Download PDF
            </a>
            <button
              className="btn-secondary"
              onClick={() => router.push("/")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 15,
                padding: "14px 28px",
              }}
            >
              <RotateCcw size={18} />
              Tailor Another
            </button>
          </motion.div>
 
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 32 }}>
            {/* Analysis Row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                <ATSScoreCard
                  score={atsReport.score || 0}
                  criteria={atsReport.criteria || []}
                  recommendations={atsReport.recommendations || []}
                />
              </motion.div>
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                <KeywordMatch
                  matches={keywordMatches}
                  percentage={matchPercentage}
                />
              </motion.div>
            </div>
 
            {/* Document Preview Section */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              style={{ display: "flex", flexDirection: "column", gap: 20 }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(99, 102, 241, 0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <FileText size={18} color="var(--accent-primary)" />
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Document Preview</h3>
              </div>
 
              {/* Paper Document Preview */}
              <div className="resume-paper-container">
                <div className="resume-paper">
                  {/* Name Header */}
                  <div style={{ textAlign: "center", marginBottom: 28 }}>
                    <h2
                      style={{
                        margin: "0 0 8px",
                        fontSize: 26,
                        fontWeight: 800,
                        color: "#111",
                        textTransform: "uppercase",
                        letterSpacing: "0.02em",
                      }}
                    >
                      {tailoredResume.name}
                    </h2>
                    {tailoredResume.contact && (
                      <p
                        style={{
                          margin: 0,
                          fontSize: 12,
                          color: "#555",
                          fontWeight: 500,
                        }}
                      >
                        {[
                          tailoredResume.contact.email,
                          tailoredResume.contact.phone,
                          tailoredResume.contact.location,
                          tailoredResume.contact.linkedin ? `LinkedIn: ${tailoredResume.contact.linkedin}` : null,
                        ]
                          .filter(Boolean)
                          .join("  |  ")}
                      </p>
                    )}
                  </div>
 
                  {/* Summary */}
                  {tailoredResume.summary && (
                    <div className="resume-section">
                      <h4 className="resume-section-title">Professional Summary</h4>
                      <p className="resume-paragraph">
                        <HighlightText text={tailoredResume.summary} keywords={keywordList} />
                      </p>
                    </div>
                  )}
 
                  {/* Experience */}
                  {tailoredResume.experience?.length > 0 && (
                    <div className="resume-section">
                      <h4 className="resume-section-title">Work Experience</h4>
                      {tailoredResume.experience.map((exp, i) => (
                        <div key={i} style={{ marginBottom: 20 }}>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "baseline",
                              marginBottom: 2,
                            }}
                          >
                            <span style={{ fontSize: 14, fontWeight: 800, color: "#222" }}>
                              {exp.title}
                            </span>
                            <span style={{ fontSize: 12, fontWeight: 700, color: "#666" }}>
                              {[exp.start_date, exp.end_date].filter(Boolean).join(" – ")}
                            </span>
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#555", fontStyle: "italic", marginBottom: 8 }}>
                            <span>{exp.company}</span>
                            <span>{exp.location}</span>
                          </div>
                          {exp.bullets?.length > 0 && (
                            <ul className="resume-list">
                              {exp.bullets.map((b, j) => (
                                <li key={j}>
                                  <HighlightText text={b} keywords={keywordList} />
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
 
                  {/* Education */}
                  {tailoredResume.education?.length > 0 && (
                    <div className="resume-section">
                      <h4 className="resume-section-title">Education</h4>
                      {tailoredResume.education.map((edu, i) => (
                        <div key={i} style={{ marginBottom: 12 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                            <span style={{ fontSize: 14, fontWeight: 800, color: "#222" }}>{edu.degree}</span>
                            <span style={{ fontSize: 12, color: "#666", fontWeight: 700 }}>{[edu.start_date, edu.end_date].filter(Boolean).join(" – ")}</span>
                          </div>
                          <div style={{ fontSize: 13, color: "#555", display: "flex", gap: 8 }}>
                            <span>{edu.institution}</span>
                            {edu.location && <span>• {edu.location}</span>}
                            {edu.gpa && <span>• GPA: {edu.gpa}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
 
                  {/* Skills */}
                  {tailoredResume.skills?.length > 0 && (
                    <div className="resume-section">
                      <h4 className="resume-section-title">Skills & Expertise</h4>
                      <p className="resume-paragraph" style={{ wordBreak: "break-word" }}>
                        <HighlightText text={tailoredResume.skills.join(", ")} keywords={keywordList} />
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
 
      <Footer />
    </div>
  );
}
 
export default function ResultPage() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "100vh",
            background: "var(--bg-primary)",
          }}
        >
          <div className="spinner" style={{ width: 32, height: 32 }} />
        </div>
      }
    >
      <ResultContent />
    </Suspense>
  );
}
