import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "ResumeAI — Tailor Your Resume to Any Job",
  description:
    "Upload your resume and a job description. Our AI rephrases, reorders, and optimizes your real experience to maximize alignment — zero hallucination guaranteed.",
  keywords: ["resume", "tailoring", "ATS", "job application", "AI", "career"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
