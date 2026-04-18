"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, X, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Drag-and-drop file upload zone for PDF/DOCX resumes.
 *
 * @param {{ file: File|null, onFileChange: (file: File|null) => void }} props
 */
export default function FileUploader({ file, onFileChange }) {
  const [error, setError] = useState(null);

  const onDrop = useCallback(
    (acceptedFiles, rejectedFiles) => {
      setError(null);
      if (rejectedFiles.length > 0) {
        const reason = rejectedFiles[0]?.errors?.[0]?.message || "Invalid file.";
        setError(reason);
        return;
      }
      if (acceptedFiles.length > 0) {
        onFileChange(acceptedFiles[0]);
      }
    },
    [onFileChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    maxSize: 10 * 1024 * 1024, // 10 MB
    maxFiles: 1,
    multiple: false,
  });

  const removeFile = (e) => {
    e.stopPropagation();
    onFileChange(null);
    setError(null);
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div>
      <div
        {...getRootProps()}
        className={`drop-zone ${isDragActive ? "active" : ""} ${file ? "has-file" : ""}`}
        id="file-uploader-dropzone"
      >
        <input {...getInputProps()} id="resume-file-input" />

        <AnimatePresence mode="wait">
          {file ? (
            <motion.div
              key="file-preview"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 16,
              }}
            >
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 48,
                  height: 48,
                  borderRadius: "var(--radius-md)",
                  background: "rgba(16, 185, 129, 0.1)",
                }}
              >
                <CheckCircle size={24} color="#10b981" />
              </span>
              <div style={{ textAlign: "left" }}>
                <p
                  style={{
                    margin: 0,
                    fontWeight: 600,
                    color: "var(--text-primary)",
                    fontSize: 15,
                  }}
                >
                  {file.name}
                </p>
                <p
                  style={{
                    margin: 0,
                    color: "var(--text-muted)",
                    fontSize: 13,
                  }}
                >
                  {formatSize(file.size)} &middot;{" "}
                  {file.name.endsWith(".pdf") ? "PDF" : "DOCX"}
                </p>
              </div>
              <button
                onClick={removeFile}
                id="remove-file-btn"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 32,
                  height: 32,
                  borderRadius: "var(--radius-full)",
                  border: "1px solid var(--border-color)",
                  background: "transparent",
                  color: "var(--text-secondary)",
                  cursor: "pointer",
                  transition: "all var(--transition-fast)",
                  marginLeft: 8,
                }}
                aria-label="Remove file"
              >
                <X size={16} />
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="upload-prompt"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 12,
              }}
            >
              <motion.span
                animate={isDragActive ? { scale: 1.15, y: -4 } : { scale: 1, y: 0 }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 56,
                  height: 56,
                  borderRadius: "var(--radius-lg)",
                  background: "var(--gradient-subtle)",
                  marginBottom: 4,
                }}
              >
                <Upload
                  size={24}
                  color={isDragActive ? "#6366f1" : "#8892b0"}
                />
              </motion.span>
              <p
                style={{
                  margin: 0,
                  fontWeight: 600,
                  fontSize: 16,
                  color: "var(--text-primary)",
                }}
              >
                {isDragActive ? "Drop your resume here" : "Drag & drop your resume"}
              </p>
              <p
                style={{
                  margin: 0,
                  color: "var(--text-muted)",
                  fontSize: 13,
                }}
              >
                or click to browse &middot; PDF, DOCX up to 10 MB
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              color: "var(--accent-error)",
              fontSize: 13,
              marginTop: 8,
              marginBottom: 0,
            }}
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
