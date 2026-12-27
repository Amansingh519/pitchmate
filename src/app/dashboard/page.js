"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
} from "firebase/firestore";
import {
  ArrowUpRight,
  ArrowRight,
  FileCheck2,
  FileText,
  LoaderCircle,
  Mic,
  Presentation,
  Sparkles,
  Target,
  Trash2,
  Trophy,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";

const historyCollections = [
  { key: "resumeReports", label: "Resume scans", icon: FileText },
  { key: "interviews", label: "Interviews", icon: Mic },
  { key: "presentations", label: "Decks", icon: Presentation },
];

const features = [
  {
    title: "AI Resume Checker",
    eyebrow: "Get past the first scan",
    description: "Upload a PDF resume to get an instant 0–100 ATS score, spot formatting and structure gaps, check grammar and action verbs, and polish your experience bullets. Take your results straight into a tailored mock interview.",
    details: ["PDF resume parsing", "ATS score & strength analysis", "Grammar & impact bullet rewrites"],
    href: "/resume-checker",
    cta: "Open Resume Checker",
    icon: FileCheck2,
    tone: "emerald",
  },
  {
    title: "AI Mock Interviewer",
    eyebrow: "Practice with purpose",
    description: "Prepare for your target role with an adaptive five-question interview. Speak naturally with browser voice-to-text or type your answers, then review thoughtful feedback and a complete performance scorecard.",
    details: ["5 adaptive role-specific questions", "Voice-to-text microphone support", "Live feedback · final scorecard"],
    href: "/mock-interview",
    cta: "Start Mock Interview",
    icon: Mic,
    tone: "violet",
  },
  {
    title: "AI Presentation Maker",
    eyebrow: "Make the idea the story",
    description: "Turn a topic or notes into a polished presentation. Choose a visual theme, refine slides in a live 16:9 editor, add speaker notes, and export a real PowerPoint deck ready to present.",
    details: ["Prompt and notes to polished slides", "Live 16:9 editing", "Speaker notes · .pptx export"],
    href: "/ppt-generator",
    cta: "Create AI Slides",
    icon: Presentation,
    tone: "orange",
  },
];

const tabs = [
  { id: "all", label: "All activity" },
  { id: "resumeReports", label: "Resume scans" },
  { id: "interviews", label: "Interviews" },
  { id: "presentations", label: "Presentations" },
];

function itemTitle(item, fallback) {
  return item.jobTitle || item.role || item.topic || item.title || fallback;
}

function itemDate(item) {
  const date = item.createdAt?.toDate?.();
  return date ? date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "Saved";
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [history, setHistory] = useState({});
  const [activeTab, setActiveTab] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingKey, setDeletingKey] = useState("");

  useEffect(() => {
    if (!user) return undefined;
    const loadedCollections = new Set();
    function finishCollection(key) {
      loadedCollections.add(key);
      if (loadedCollections.size === historyCollections.length) setLoading(false);
    }

    const unsubscribe = historyCollections.map(({ key }) =>
      onSnapshot(
        collection(db, "users", user.uid, key),
        (snapshot) => {
          setHistory((previous) => ({
            ...previous,
            [key]: snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() })),
          }));
          finishCollection(key);
        },
        (loadError) => {
          console.error(`Unable to load ${key} history:`, loadError);
          setError("Some saved activity could not be loaded. Please refresh to try again.");
          finishCollection(key);
        },
      ),
    );
    return () => unsubscribe.forEach((stop) => stop());
  }, [user]);

  const metrics = useMemo(() => {
    const reports = history.resumeReports || [];
    const scoredReports = reports.filter((report) => Number.isFinite(report.atsScore));
    const averageScore = scoredReports.length
      ? Math.round(scoredReports.reduce((sum, report) => sum + report.atsScore, 0) / scoredReports.length)
      : 0;
    return [
      { label: "Total scans", value: reports.length, icon: Target, detail: "resume analyses" },
      { label: "Avg. ATS score", value: scoredReports.length ? `${averageScore}%` : "—", icon: Trophy, detail: "across your scans" },
      { label: "Interviews done", value: (history.interviews || []).length, icon: Mic, detail: "practice sessions" },
      { label: "Decks created", value: (history.presentations || []).length, icon: Presentation, detail: "presentations saved" },
    ];
  }, [history]);

  const visibleHistory = useMemo(() => {
    const collections = activeTab === "all" ? historyCollections : historyCollections.filter(({ key }) => key === activeTab);
    return collections.flatMap(({ key, label, icon }) =>
      (history[key] || []).map((item) => ({ ...item, collectionKey: key, collectionLabel: label, Icon: icon })),
    ).sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
  }, [activeTab, history]);

  async function handleDelete(collectionKey, id) {
    if (!user) return;
    const key = `${collectionKey}:${id}`;
    setDeletingKey(key);
    setError("");
    try {
      await deleteDoc(doc(db, "users", user.uid, collectionKey, id));
      setHistory((previous) => ({
        ...previous,
        [collectionKey]: (previous[collectionKey] || []).filter((item) => item.id !== id),
      }));
    } catch (deleteError) {
      console.error("Unable to delete history item:", deleteError);
      setError("That saved item could not be deleted. Please try again.");
    } finally {
      setDeletingKey("");
    }
  }

  const displayName = user?.displayName || user?.email || "there";

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-9">
        <section className="glass-surface glass-violet relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.075] via-indigo-950/25 to-white/[0.025] p-6 sm:p-9">
          <div className="pointer-events-none absolute -right-16 -top-32 h-80 w-80 rounded-full bg-violet-600/15 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-36 left-1/3 h-72 w-72 rounded-full bg-cyan-500/10 blur-[100px]" />
          <div className="relative max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-indigo-300/15 bg-indigo-400/10 px-3 py-1.5 text-xs font-medium text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" /> Your Glassmorphic AI Career & Pitch Suite
            </p>
            <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Welcome to PitchMate AI — {displayName}</h1>
            <p className="mt-3 max-w-2xl bg-gradient-to-r from-violet-200 via-cyan-200 to-white bg-clip-text text-sm font-medium leading-6 text-transparent sm:text-base">
              Build a stronger application, sharpen your interview answers, and turn your next big idea into a polished presentation.
            </p>
            <Link href="/resume-checker" className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.12] px-4 py-3 text-sm font-semibold text-white shadow-[0_0_30px_rgba(124,58,237,0.22)] backdrop-blur-xl transition hover:bg-white/[0.18]">
              Start with your resume <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <Sparkles className="pointer-events-none absolute bottom-7 right-8 hidden h-24 w-24 text-indigo-300/10 sm:block" />
        </section>

        <section>
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">Your toolkit</p>
              <h2 className="mt-1 text-xl font-semibold">Everything you need to show up ready</h2>
            </div>
            <span className="hidden text-xs text-zinc-500 sm:block">Three focused tools. One workspace.</span>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {features.map(({ title, eyebrow, description, details, href, cta, icon: Icon, tone }) => (
              <article key={href} className={`glass-surface glass-${tone} group relative flex flex-col overflow-hidden rounded-2xl p-5 transition duration-200 hover:-translate-y-1 sm:p-6 ${
                tone === "emerald" ? "border-emerald-300/20 bg-gradient-to-br from-emerald-400/[0.075] via-white/[0.035] to-cyan-500/[0.04]" :
                  tone === "violet" ? "border-violet-300/20 bg-gradient-to-br from-violet-400/[0.09] via-white/[0.035] to-cyan-500/[0.035]" :
                    "border-orange-300/20 bg-gradient-to-br from-orange-400/[0.08] via-white/[0.035] to-indigo-500/[0.05]"
              }`}>
                <div className={`pointer-events-none absolute -right-16 -top-20 h-40 w-40 rounded-full blur-[70px] ${tone === "emerald" ? "bg-cyan-400/15" : tone === "violet" ? "bg-violet-400/15" : "bg-orange-400/15"}`} />
                <div className="flex items-start justify-between">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                    tone === "emerald" ? "border border-emerald-300/20 bg-emerald-400/10 text-emerald-200 shadow-[0_0_24px_rgba(16,185,129,0.12)]" : tone === "violet" ? "border border-violet-300/20 bg-violet-400/10 text-violet-200 shadow-[0_0_24px_rgba(139,92,246,0.14)]" : "border border-orange-300/20 bg-orange-400/10 text-orange-200 shadow-[0_0_24px_rgba(249,115,22,0.12)]"
                  }`}><Icon className="h-5 w-5" /></span>
                  <ArrowUpRight className="h-4 w-4 text-zinc-600 transition group-hover:text-zinc-300" />
                </div>
                <p className="mt-5 text-xs font-medium uppercase tracking-wide text-zinc-500">{eyebrow}</p>
                <h3 className="mt-1 text-lg font-semibold">{title}</h3>
                <p className="mt-3 flex-1 text-sm leading-6 text-zinc-400">{description}</p>
                {tone === "emerald" && (
                  <div className="mt-5 flex items-center gap-4 rounded-xl border border-emerald-300/10 bg-black/20 p-3">
                    <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-full p-[3px]" style={{ background: "conic-gradient(#34d399 0 84%, rgba(255,255,255,.09) 84% 100%)" }}>
                      <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-[#0b1420]"><span className="text-sm font-bold text-emerald-200">84%</span><span className="text-[9px] text-zinc-500">ATS match</span></div>
                    </div>
                    <div className="min-w-0 flex-1"><p className="text-xs font-medium text-zinc-300">Role fit preview</p><p className="mt-1 text-[10px] text-zinc-500">Key skills detected</p><div className="mt-2 flex flex-wrap gap-1"><span className="rounded-full border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[9px] text-zinc-300">Python</span><span className="rounded-full border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[9px] text-zinc-300">Next.js</span><span className="rounded-full border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[9px] text-zinc-300">Cloud</span></div></div>
                  </div>
                )}
                {tone === "violet" && (
                  <div className="mt-5 flex h-[68px] items-center gap-3 rounded-xl border border-violet-300/10 bg-black/20 px-3">
                    <div className="flex h-10 flex-1 items-center justify-center gap-[3px]" aria-label="Voice waveform preview">
                      {[12, 24, 16, 34, 20, 28, 38, 17, 26, 13, 30, 18, 35, 14, 24, 12].map((height, index) => <span key={index} className="visualizer-bar w-1 rounded-full bg-gradient-to-t from-indigo-400 to-cyan-300" style={{ height, animationDelay: `${index * 55}ms` }} />)}
                    </div>
                    <div className="w-28 rounded-lg border border-white/10 bg-white/[0.04] p-2"><p className="text-[9px] text-zinc-400">Score preview <span className="float-right text-violet-200">92/100</span></p><div className="mt-2 h-1 rounded-full bg-zinc-700"><div className="h-full w-[84%] rounded-full bg-gradient-to-r from-violet-400 to-cyan-300" /></div></div>
                  </div>
                )}
                {tone === "orange" && (
                  <div className="mt-5 flex h-[68px] items-center gap-3 rounded-xl border border-orange-300/10 bg-black/20 p-2">
                    <div className="w-[36%] shrink-0 rounded-lg border border-white/10 bg-gradient-to-br from-indigo-500/25 via-violet-500/10 to-orange-400/20 p-2"><div className="h-1 w-5 rounded bg-orange-300" /><p className="mt-2 text-[8px] font-semibold text-white">A compelling idea</p><p className="mt-1 text-[6px] text-zinc-400">Your story, beautifully told</p></div>
                    <div className="min-w-0 flex-1"><p className="text-[9px] text-zinc-400">Prompt preview</p><p className="mt-1 line-clamp-2 text-[10px] text-zinc-200">Turn a bold idea into a presentation-ready story...</p><div className="mt-2 h-1 w-3/4 rounded-full bg-gradient-to-r from-orange-400/70 to-indigo-400/50" /></div>
                  </div>
                )}
                <ul className="mt-5 space-y-2 border-t border-white/[0.08] pt-4">
                  {details.map((detail) => <li key={detail} className="flex items-center gap-2 text-xs text-zinc-400"><span className="h-1 w-1 rounded-full bg-zinc-500" />{detail}</li>)}
                </ul>
                <Link href={href} className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-sm font-semibold text-zinc-100 transition hover:bg-white/[0.12] ${
                  tone === "emerald" ? "hover:border-emerald-300/35" : tone === "violet" ? "hover:border-violet-300/35" : "hover:border-orange-300/35"
                }`}>
                  {cta} <ArrowRight className="h-4 w-4" />
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">Your progress</p>
            <h2 className="mt-1 text-xl font-semibold">Workspace analytics</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map(({ label, value, icon: Icon, detail }) => (
              <article key={label} className="glass-surface rounded-2xl p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-400">{label}</span>
                  <Icon className="h-4 w-4 text-indigo-300" />
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-3xl font-semibold tracking-tight">{loading ? "—" : value}</span>
                  <span className="text-xs text-zinc-500">{detail}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="pb-4">
          <div className="mb-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">Saved to your workspace</p>
              <h2 className="mt-1 text-xl font-semibold">Recent activity</h2>
            </div>
            <div className="flex gap-1 overflow-x-auto rounded-xl border border-white/[0.08] bg-white/[0.035] p-1 backdrop-blur-xl">
              {tabs.map(({ id, label }) => (
                <button key={id} type="button" onClick={() => setActiveTab(id)} className={`shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition ${activeTab === id ? "bg-violet-500/20 text-violet-100 shadow-[inset_0_0_0_1px_rgba(167,139,250,0.2)]" : "text-zinc-400 hover:text-white"}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          {error && <p role="alert" className="mb-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}
          {loading ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/30 p-10 text-sm text-zinc-400"><LoaderCircle className="h-4 w-4 animate-spin" />Loading saved activity...</div>
          ) : !visibleHistory.length ? (
            <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/20 p-10 text-center">
              <Sparkles className="mx-auto h-6 w-6 text-zinc-600" />
              <p className="mt-3 text-sm font-medium text-zinc-300">Nothing saved here yet</p>
              <p className="mt-1 text-xs text-zinc-500">Your completed work will show up here.</p>
            </div>
          ) : (
            <div className="glass-surface overflow-hidden rounded-2xl">
              {visibleHistory.map(({ id, collectionKey, collectionLabel, Icon, ...item }) => {
                const deleteKey = `${collectionKey}:${id}`;
                return (
                  <article key={deleteKey} className="flex items-center gap-3 border-b border-white/[0.07] p-4 last:border-b-0 sm:gap-4 sm:px-5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.045] text-zinc-300"><Icon className="h-4 w-4" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{itemTitle(item, collectionLabel)}</p>
                      <p className="mt-1 text-xs text-zinc-500">{collectionLabel} <span className="px-1">·</span> {itemDate(item)}</p>
                    </div>
                    <div className="hidden min-w-20 text-right text-xs text-zinc-400 sm:block">
                      {typeof item.atsScore === "number" ? `ATS ${item.atsScore}%` : typeof item.overallScore === "number" ? `Score ${item.overallScore}%` : Array.isArray(item.slides) ? `${item.slides.length} slides` : ""}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(collectionKey, id)}
                      disabled={deletingKey === deleteKey}
                      aria-label={`Delete ${itemTitle(item, collectionLabel)}`}
                      className="rounded-lg p-2 text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-50"
                    >
                      {deletingKey === deleteKey ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
