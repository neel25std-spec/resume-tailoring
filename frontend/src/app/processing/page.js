"use client";

import { useEffect, useState, useCallback, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProcessingSteps from "@/components/ProcessingSteps";
import { getStatus } from "@/lib/api";

function ProcessingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const jobId = searchParams.get("jobId");
  const failureCountRef = useRef(0);
  const redirectTimeoutRef = useRef(null);

  const [status, setStatus] = useState({
    job_id: jobId || "",
    status: "pending",
    current_step: 0,
    total_steps: 5,
    step_label: "Starting...",
    error: null,
  });

  const pollStatus = useCallback(async () => {
    if (!jobId) return;

    try {
      const data = await getStatus(jobId);
      failureCountRef.current = 0;
      setStatus(data);

      if (data.status === "completed" && !redirectTimeoutRef.current) {
        // Short delay before redirect so user sees the "completed" state
        redirectTimeoutRef.current = setTimeout(() => {
          router.push(`/result?jobId=${jobId}`);
        }, 1200);
        return;
      }

      if (data.status === "error") {
        return; // Stop polling on error
      }
    } catch (err) {
      const message = err?.message || "Unable to fetch the latest status.";
      failureCountRef.current += 1;

      if (message.toLowerCase().includes("not found")) {
        setStatus((current) => ({
          ...current,
          status: "error",
          step_label: "This job is no longer available.",
          error: "The processing job could not be found. Please upload your resume and start again.",
        }));
        return;
      }

      if (failureCountRef.current >= 3) {
        setStatus((current) => ({
          ...current,
          status: "error",
          step_label: "Lost connection to the backend.",
          error: message,
        }));
        return;
      }

      console.error("Status poll error:", err);
    }
  }, [jobId, router]);

  // Poll every 1.5 seconds
  useEffect(() => {
    if (!jobId) {
      router.push("/");
      return;
    }

    const initialPollTimeout = setTimeout(() => {
      pollStatus();
    }, 0);
    const interval = setInterval(pollStatus, 1500);

    return () => {
      clearTimeout(initialPollTimeout);
      clearInterval(interval);
      clearTimeout(redirectTimeoutRef.current);
    };
  }, [jobId, pollStatus, router]);

  const progress = (status.current_step / status.total_steps) * 100;

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Header />

      <main style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <div className="orb orb-1" />
        <div className="orb orb-2" />

        <div className="container-app" style={{ paddingTop: 80, paddingBottom: 80 }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            style={{ textAlign: "center", marginBottom: 48 }}
          >
            <h1
              style={{
                fontSize: 36,
                fontWeight: 800,
                letterSpacing: "-0.03em",
                margin: "0 0 12px",
              }}
            >
              Tailoring your{" "}
              <span className="gradient-text">resume</span>
            </h1>
            <p
              style={{
                fontSize: 16,
                color: "var(--text-secondary)",
                margin: 0,
              }}
            >
              This typically takes 30–60 seconds. Please don&apos;t close this tab.
            </p>
          </motion.div>

          {/* Progress Bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            style={{ maxWidth: 600, margin: "0 auto 40px" }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                {status.step_label}
              </span>
              <span style={{ fontSize: 13, fontWeight: 600, color: "var(--accent-primary)" }}>
                {Math.round(progress)}%
              </span>
            </div>
            <div className="progress-track" style={{ height: 8 }}>
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </motion.div>

          {/* Steps */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card"
            style={{ maxWidth: 600, margin: "0 auto", padding: "28px 24px" }}
          >
            <ProcessingSteps
              currentStep={status.current_step}
              stepLabel={status.step_label}
              status={status.status}
            />
          </motion.div>

          {/* Error State */}
          {status.status === "error" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                maxWidth: 600,
                margin: "24px auto 0",
                padding: "20px 24px",
                borderRadius: "var(--radius-md)",
                background: "rgba(239, 68, 68, 0.08)",
                border: "1px solid rgba(239, 68, 68, 0.2)",
              }}
            >
              <p
                style={{
                  margin: "0 0 12px",
                  fontWeight: 600,
                  color: "var(--accent-error)",
                  fontSize: 15,
                }}
              >
                Something went wrong
              </p>
              <p
                style={{
                  margin: "0 0 16px",
                  fontSize: 13,
                  color: "var(--text-secondary)",
                }}
              >
                {status.error || "An unknown error occurred during processing."}
              </p>
              <button
                className="btn-secondary"
                onClick={() => router.push("/")}
              >
                Try Again
              </button>
            </motion.div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function ProcessingPage() {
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
      <ProcessingContent />
    </Suspense>
  );
}
