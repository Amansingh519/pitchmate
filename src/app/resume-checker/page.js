"use client";

import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { ArrowRight, FileCheck2, FileText, LoaderCircle, Sparkles, Upload } from "lucide-react";
import AppShell from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { getApiErrorMessage } from "@/lib/api-error";

export default function ResumeCheckerPage() {
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [textContent, setTextContent] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!file && !textContent.trim()) {
      setError("Please upload a resume PDF or paste your resume text.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      if (file) {
        if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
          throw new Error("Please upload a valid PDF file.");
        }
        formData.append("file", file);
      }
      if (jobTitle) {
        formData.append("jobTitle", jobTitle);
      }
      if (jobDescription) {
        formData.append("jobDescription", jobDescription);
      }
      if (textContent.trim()) {
        formData.append("textContent", textContent.trim());
      }

      const res = await fetch("/api/resume-checker", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(getApiErrorMessage(data.error, "Failed to analyze resume. Please try again."));
      }

      setResult(data);
    } catch (err) {
      console.error("Resume Checker Error:", err);
      setError(err.message || "Failed to analyze resume. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!user || !result || saved) return;
    setSaving(true);
    try {
      await addDoc(collection(db, "users", user.uid, "resumeReports"), {
        jobTitle: jobTitle || result.resumeTitle || "Professional Resume",
        jobDescription,
        ...result,
        createdAt: serverTimestamp(),
      });
      setSaved(true);
    } catch (err) {
      console.error("Failed to save report:", err);
      setError("Failed to save report to your workspace.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-8 pb-16 pt-4">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-200">
            <Sparkles className="h-3.5 w-3.5 text-emerald-300" /> ATS Resume Scanner & Coach
          </div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">AI Resume Checker</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Get an instant ATS compatibility score, spot structure gaps, and polish your professional impact bullets.
          </p>
        </div>

        {!result ? (
          <form onSubmit={handleSubmit} className="glass-surface space-y-6 rounded-3xl p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-2">
              <label className="block text-sm font-medium text-zinc-300">
                Target Job Title (Optional)
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Senior Product Manager"
                  className="glass-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                />
              </label>
              <label className="block text-sm font-medium text-zinc-300">
                Target Job Description (Optional)
                <textarea
                  rows={2}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste key responsibilities or requirements..."
                  className="glass-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                />
              </label>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <label className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-white/[0.02] p-8 text-center cursor-pointer transition hover:bg-white/[0.04]">
                <Upload className="mb-3 h-8 w-8 text-emerald-400" />
                <span className="text-sm font-medium text-zinc-200">
                  {file ? file.name : "Upload PDF Resume"}
                </span>
                <span className="mt-1 text-xs text-zinc-500">Click to browse or drop file</span>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>

              <label className="block text-sm font-medium text-zinc-300">
                Or Paste Resume Text
                <textarea
                  rows={5}
                  value={textContent}
                  onChange={(e) => setTextContent(e.target.value)}
                  placeholder="Paste your resume experience and summary here..."
                  className="glass-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                />
              </label>
            </div>

            {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}

            <button
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200/20 bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-3.5 text-sm font-semibold shadow-[0_0_24px_rgba(16,185,129,0.2)] transition hover:brightness-110 disabled:opacity-60"
            >
              {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <FileCheck2 className="h-4 w-4" />}
              {loading ? "Analyzing resume with AI..." : "Analyze Resume"}
            </button>
          </form>
        ) : (

          <div className="glass-surface space-y-6 rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10">
                  <span className="text-3xl font-bold text-emerald-300">{result.atsScore}</span>
                  <span className="text-xs text-zinc-400">ATS Score</span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{result.resumeTitle || "Resume Analysis"}</h2>
                  <p className="mt-1 text-sm text-zinc-400">{jobTitle ? `Target: ${jobTitle}` : "General Professional Review"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleSave}
                  disabled={saving || saved}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/[0.1] disabled:opacity-60"
                >
                  {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-emerald-300" />}
                  {saved ? "Saved to Workspace" : "Save Report"}
                </button>
                <button
                  onClick={() => setResult(null)}
                  className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-semibold text-zinc-300 hover:bg-zinc-800"
                >
                  Scan Another
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-black/20 p-5">
              <h3 className="text-sm font-semibold text-emerald-300">Executive Summary</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">{result.summary}</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-white/[0.08] bg-black/20 p-5">
                <h3 className="text-sm font-semibold text-emerald-300">Strengths</h3>
                <ul className="mt-3 space-y-2">
                  {result.strengths?.map((item, i) => (
                    <li key={i} className="text-sm text-zinc-300">• {item}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-black/20 p-5">
                <h3 className="text-sm font-semibold text-rose-300">Missing Sections / Keywords</h3>
                <ul className="mt-3 space-y-2">
                  {result.missingSections?.map((item, i) => (
                    <li key={i} className="text-sm text-zinc-300">• {item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-black/20 p-5">
              <h3 className="text-sm font-semibold text-violet-300">Grammar & Clarity</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">{result.grammarAndClarity}</p>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-black/20 p-5">
              <h3 className="text-sm font-semibold text-indigo-300">Suggested Improvements</h3>
              <ul className="mt-3 space-y-2">
                {result.suggestedImprovements?.map((item, i) => (
                  <li key={i} className="text-sm text-zinc-300">1. {item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-black/20 p-5">
              <h3 className="text-sm font-semibold text-emerald-300">Polished Impact Bullets</h3>
              <ul className="mt-3 space-y-2">
                {result.rewrittenBullets?.map((item, i) => (
                  <li key={i} className="text-sm text-zinc-300 font-mono bg-white/[0.03] p-3 rounded-lg border border-white/[0.05]">• {item}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

