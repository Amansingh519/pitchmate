"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  AudioLines,
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Database,
  Download,
  FileText,
  LockKeyhole,
  Mic,
  Play,
  Presentation,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const navigation = [
  { label: "Home", id: "home" },
  { label: "Services", id: "services" },
  { label: "About", id: "about" },
];

const slideCountOptions = Array.from({ length: 15 }, (_, index) => index + 1);

const themes = [
  { name: "Midnight Executive", dot: "bg-indigo-300", surface: "from-indigo-950 via-[#10102a] to-[#090719]", accent: "text-indigo-200", line: "bg-indigo-300" },
  { name: "Cyber Indigo", dot: "bg-violet-300", surface: "from-violet-950 via-[#171035] to-[#0b0920]", accent: "text-violet-200", line: "bg-violet-300" },
  { name: "Emerald Slate", dot: "bg-emerald-300", surface: "from-emerald-950 via-[#10241f] to-[#081311]", accent: "text-emerald-200", line: "bg-emerald-300" },
];

const services = [
  {
    title: "AI Resume Checker",
    eyebrow: "Get past the first scan",
    description: "Get instant ATS scoring, check structural and keyword readiness, evaluate grammar, and polish your professional impact bullets.",
    icon: FileText,
    tone: "emerald",
    features: [
      "PDF resume parsing and comprehensive assessment",
      "Instant ATS compatibility score from 0–100",
      "Missing section and strength identification",
      "Grammar feedback and professional bullet rewrites",
    ],
    tags: ["ATS score", "Grammar & clarity", "Impact bullets"],
    href: "/resume-checker",
  },
  {
    title: "AI Voice & Text Mock Interviewer",
    eyebrow: "Practice with purpose",
    description: "Build confidence with a role-calibrated practice session that adapts across technical and behavioral questions, with feedback you can act on.",
    icon: Mic,
    tone: "violet",
    features: [
      "Role and experience-level calibration",
      "Five adaptive technical and behavioral questions",
      "Browser Web Speech API voice-to-text input",
      "Question-by-question feedback and final scorecard",
    ],
    tags: ["Voice practice", "Adaptive questions", "Scorecard"],
    href: "/mock-interview",
  },
  {
    title: "AI PowerPoint & Pitch Deck Generator",
    eyebrow: "Make the idea the story",
    description: "Transform a prompt or source notes into a cohesive presentation, shape every slide in a live 16:9 canvas, and export a real PowerPoint file.",
    icon: Presentation,
    tone: "orange",
    features: [
      "Prompt and notes-to-deck generation",
      "Flexible slide count and executive themes",
      "Inline 16:9 slide editing and AI rewrites",
      "Client-side .pptx export with pptxgenjs",
    ],
    tags: ["Investor pitch", "Executive update", "Project brief"],
    href: "/ppt-generator",
  },
];

const faqs = [
  {
    question: "How is my ATS match score calculated?",
    answer: "PitchMate compares the resume information you provide with the job description, looking at relevant skills, role language, and experience signals. The 0–100 score is an AI-generated estimate to guide your review—not a guarantee of how a particular employer’s system will rank an application.",
  },
  {
    question: "How does PowerPoint export work?",
    answer: "Once your deck is ready, the editor renders it as a standard, editable .pptx file in your browser using pptxgenjs. Your slide text, bullet points, selected theme, and speaker notes are included in the exported presentation.",
  },
  {
    question: "How is my information kept private, and can I delete it?",
    answer: "Workspace data is associated with your signed-in Firebase account and stored in user-scoped Firestore collections. You can delete saved activity from your dashboard. Resume and prompt data is sent to the configured AI service only when you request an analysis or generation.",
  },
  {
    question: "Which browsers support voice interview practice?",
    answer: "Voice-to-text uses the browser’s Web Speech API, which is available in supported versions of browsers such as Chrome and Edge. If speech recognition is unavailable or microphone permission is denied, you can still complete the interview by typing your answers.",
  },
];

function ShowcaseSlide({ index, theme, user }) {
  if (index === 0) {
    return (
      <div className={`relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br ${theme.surface} p-4 sm:p-6`}>
        <div className="absolute -right-10 -top-14 h-40 w-40 rounded-full bg-violet-500/15 blur-3xl" />
        <div className="relative flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400 sm:text-xs">
            <Presentation className={`h-4 w-4 ${theme.accent}`} /> PitchMate presentation studio
          </div>
          <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2 py-1 text-[9px] text-emerald-200 sm:text-[10px]">16:9 LIVE PREVIEW</span>
        </div>
        <div className="relative mt-4 flex min-h-0 flex-1 items-center justify-center">
          <div className="w-full max-w-[500px] rounded-xl border border-white/10 bg-[#080716]/80 p-4 shadow-2xl sm:p-6">
            <div className={`mb-3 h-1 w-10 rounded-full ${theme.line}`} />
            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-zinc-500 sm:text-[10px]">Series A · Investor presentation</p>
            <h3 className="mt-2 text-lg font-bold leading-tight text-white sm:text-2xl">Building the future<br />of intelligent work</h3>
            <p className="mt-2 text-[10px] text-zinc-400 sm:text-xs">A category-defining AI platform for modern teams</p>
            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-3">
              {[["$4.2M", "ARR"], ["3.4×", "YoY growth"], ["92%", "Retention"]].map(([value, label]) => (
                <div key={label}><p className={`text-sm font-bold sm:text-base ${theme.accent}`}>{value}</p><p className="mt-1 text-[8px] text-zinc-500 sm:text-[9px]">{label}</p></div>
              ))}
            </div>
          </div>
        </div>
        <div className="relative mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {themes.map((item) => (
              <span key={item.name} className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/20 px-2 py-1 text-[8px] text-zinc-400 sm:text-[9px]">
                <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />{item.name}
              </span>
            ))}
          </div>
          <Link href="/ppt-generator" className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-200 hover:text-white sm:text-xs">
            Try PPT Studio <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    );
  }

  if (index === 1) {
    return (
      <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-emerald-950/70 via-[#111322] to-[#090719] p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400 sm:text-xs">
            <FileText className="h-4 w-4 text-emerald-200" /> Resume intelligence
          </div>
          <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2 py-1 text-[9px] text-emerald-200 sm:text-[10px]">ROLE MATCH</span>
        </div>
        <div className="mt-4 grid min-h-0 flex-1 grid-cols-[auto_1fr] items-center gap-4 sm:gap-6">
          <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full border-[5px] border-emerald-300/20 border-t-emerald-300 border-r-emerald-300 shadow-[0_0_30px_rgba(52,211,153,0.12)] sm:h-32 sm:w-32">
            <span className="text-2xl font-bold text-emerald-200 sm:text-3xl">88%</span>
            <span className="text-[9px] text-zinc-400 sm:text-[10px]">ATS match</span>
          </div>
          <div className="min-w-0 space-y-3">
            <div>
              <p className="text-[9px] font-medium text-zinc-400 sm:text-[10px]">Matched skills</p>
              <div className="mt-1.5 flex flex-wrap gap-1"><span className="rounded-full bg-emerald-300/10 px-2 py-1 text-[9px] text-emerald-200">React</span><span className="rounded-full bg-emerald-300/10 px-2 py-1 text-[9px] text-emerald-200">Next.js</span><span className="rounded-full bg-emerald-300/10 px-2 py-1 text-[9px] text-emerald-200">Node.js</span></div>
            </div>
            <div className="rounded-lg border border-amber-300/15 bg-amber-300/[0.05] p-2">
              <p className="text-[9px] font-semibold text-amber-200">Keyword opportunity</p>
              <p className="mt-1 text-[8px] text-zinc-400">Add: observability · mentoring</p>
            </div>
          </div>
        </div>
        <div className="mt-3 rounded-lg border border-white/[0.08] bg-black/20 p-2.5">
          <p className="text-[8px] font-medium text-zinc-500">BULLET REWRITE</p>
          <p className="mt-1 text-[9px] leading-relaxed text-zinc-300"><span className="text-zinc-600 line-through">Improved app performance</span> <span className="text-emerald-200">→ Reduced load time by 42% across 12K+ sessions</span></p>
        </div>
        <Link href="/resume-checker" className="mt-3 inline-flex items-center gap-1 self-end text-[10px] font-semibold text-emerald-200 hover:text-white sm:text-xs">
          Scan Resume Now <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    );
  }

  if (index === 2) {
    return (
      <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-violet-950/75 via-[#14102b] to-[#090719] p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400 sm:text-xs">
            <Mic className="h-4 w-4 text-violet-200" /> Voice mock interviewer
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-rose-300/20 bg-rose-300/10 px-2 py-1 text-[9px] text-rose-200"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-300" />MIC READY</span>
        </div>
        <div className="mt-4 flex flex-1 flex-col justify-center">
          <div className="flex h-12 items-center justify-center gap-1.5 rounded-xl border border-violet-300/10 bg-black/20 sm:h-16">
            {[12, 24, 16, 34, 20, 28, 38, 17, 26, 13, 30, 18, 35, 14, 24, 12, 28, 17, 32, 14, 24, 18].map((height, bar) => (
              <span key={bar} className="visualizer-bar w-1 rounded-full bg-gradient-to-t from-violet-500 to-cyan-300" style={{ height: `${height}px`, animationDelay: `${bar * 45}ms` }} />
            ))}
          </div>
          <div className="mt-3 rounded-xl border border-white/[0.08] bg-black/20 p-3 sm:p-4">
            <p className="text-[9px] font-semibold uppercase tracking-wide text-violet-200">Technical question · 03 / 05</p>
            <p className="mt-2 text-xs font-medium leading-relaxed text-zinc-200 sm:text-sm">How would you design a service that stays reliable under a sudden traffic spike?</p>
          </div>
        </div>
        <div className="mt-3 flex items-end justify-between gap-3">
          <p className="text-[9px] text-zinc-500">Answer captured · feedback ready</p>
          <div className="rounded-lg border border-violet-300/15 bg-violet-300/[0.06] px-3 py-2 text-right"><p className="text-lg font-bold text-violet-200">92<span className="text-xs text-zinc-500">/100</span></p><p className="text-[8px] text-zinc-400">Practice score</p></div>
        </div>
        <Link href="/mock-interview" className="mt-3 inline-flex items-center gap-1 self-end text-[10px] font-semibold text-violet-200 hover:text-white sm:text-xs">
          Start Voice Interview <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    );
  }

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-cyan-950/65 via-[#111326] to-[#090719] p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400 sm:text-xs">
          <BarChart3 className="h-4 w-4 text-cyan-200" /> Career command center
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-cyan-300/15 bg-cyan-300/[0.06] px-2 py-1 text-[9px] text-cyan-200"><Database className="h-3 w-3" /> FIREBASE SYNCED</span>
      </div>
      <div className="mt-4 grid flex-1 gap-3 sm:grid-cols-[1fr_0.85fr]">
        <div className="rounded-xl border border-white/[0.08] bg-black/20 p-3">
          <p className="text-[9px] text-zinc-500">Workspace activity</p>
          <p className="mt-1 text-base font-semibold text-white">Your momentum, in view</p>
          <div className="mt-3 flex h-16 items-end gap-1.5 border-b border-white/[0.08] pb-1">
            {[24, 38, 30, 48, 42, 59, 52, 72, 64, 86, 73, 100].map((height, bar) => <span key={bar} className="flex-1 rounded-t-sm bg-gradient-to-t from-indigo-600/30 to-cyan-300/80" style={{ height: `${height}%` }} />)}
          </div>
          <p className="mt-2 text-[9px] text-zinc-500">Resume scans · interviews · decks</p>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex-1 rounded-xl border border-white/[0.08] bg-white/[0.035] p-3">
            <p className="text-[9px] text-zinc-500">RECENT DECK</p>
            <p className="mt-2 text-xs font-semibold text-zinc-100">Series A growth strategy</p>
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-300/10 px-2 py-1 text-[8px] text-emerald-200"><Check className="h-3 w-3" /> Saved</span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-indigo-300/15 bg-indigo-300/[0.05] p-3">
            <div><p className="text-[9px] text-zinc-400">EXPORT READY</p><p className="mt-1 text-xs font-semibold text-white">Presentation.pptx</p></div>
            <Download className="h-4 w-4 text-indigo-200" />
          </div>
        </div>
      </div>
      <Link href={user ? "/dashboard" : "/login"} className="mt-3 inline-flex items-center gap-1 self-end text-[10px] font-semibold text-cyan-200 hover:text-white sm:text-xs">
        Open Dashboard <ArrowRight className="h-3 w-3" />
      </Link>
    </div>
  );
}

function ServiceCard({ service }) {
  const Icon = service.icon;
  const tone = {
    emerald: { icon: "border-emerald-300/20 bg-emerald-300/10 text-emerald-200", check: "text-emerald-300", button: "from-emerald-500/15 to-cyan-500/10 hover:border-emerald-300/30", glow: "bg-emerald-400/10" },
    violet: { icon: "border-violet-300/20 bg-violet-300/10 text-violet-200", check: "text-violet-300", button: "from-violet-500/15 to-indigo-500/10 hover:border-violet-300/30", glow: "bg-violet-400/10" },
    orange: { icon: "border-orange-300/20 bg-orange-300/10 text-orange-200", check: "text-orange-300", button: "from-orange-500/15 to-amber-500/10 hover:border-orange-300/30", glow: "bg-orange-400/10" },
  }[service.tone];

  return (
    <article className="glass-surface relative flex h-full flex-col overflow-hidden rounded-3xl p-6 sm:p-7">
      <div className={`pointer-events-none absolute -right-14 -top-16 h-40 w-40 rounded-full blur-[70px] ${tone.glow}`} />
      <div className="relative">
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${tone.icon}`}><Icon className="h-5 w-5" /></div>
        <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">{service.eyebrow}</p>
        <h3 className="mt-2 text-xl font-bold leading-snug text-white">{service.title}</h3>
        <p className="mt-3 min-h-[5rem] text-sm leading-6 text-zinc-400">{service.description}</p>
        <ul className="mt-5 space-y-3 border-t border-white/[0.08] pt-5">
          {service.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5 text-sm leading-5 text-zinc-300">
              <Check className={`mt-0.5 h-4 w-4 shrink-0 ${tone.check}`} />{feature}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap gap-2">
          {service.tags.map((tag) => <span key={tag} className="rounded-full border border-white/[0.08] bg-white/[0.035] px-2.5 py-1 text-[10px] text-zinc-400">{tag}</span>)}
        </div>
      </div>
      <Link href={service.href} className={`relative mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-gradient-to-r px-4 py-3 text-sm font-semibold text-white transition ${tone.button}`}>
        Launch Tool <ArrowRight className="h-4 w-4" />
      </Link>
    </article>
  );
}

export default function LandingPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [quickTopic, setQuickTopic] = useState("");
  const [quickMode, setQuickMode] = useState("agent");
  const [quickSlides, setQuickSlides] = useState(7);
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeTheme, setActiveTheme] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    if (carouselPaused) return undefined;
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % 4);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [carouselPaused]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: [0, 0.1, 0.3, 0.6] },
    );
    navigation.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  function handleQuickLaunch(event) {
    event.preventDefault();
    const topic = quickTopic.trim();
    if (!topic) return;
    sessionStorage.setItem("pitchmate_ppt_prefill", JSON.stringify({
      topic,
      mode: quickMode,
      slideCount: quickSlides,
    }));
    router.push(user ? "/ppt-generator" : "/login");
  }

  function moveSlide(direction) {
    setActiveSlide((current) => (current + direction + 4) % 4);
  }

  return (
    <div className="relative min-h-screen scroll-smooth overflow-hidden bg-[#060512] text-white">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <span className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-purple-600/20 blur-[130px]" />
        <span className="absolute right-10 top-20 h-96 w-96 rounded-full bg-cyan-500/15 blur-[130px]" />
        <span className="absolute bottom-[-10rem] left-1/3 h-96 w-96 rounded-full bg-orange-500/15 blur-[130px]" />
      </div>

      <div className="relative z-30 mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <header className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 rounded-2xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 shadow-[0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-2xl sm:px-6 sm:py-4 lg:grid-cols-[1fr_auto_1fr]">
          <Link href="#home" aria-label="PitchMate AI home" className="flex w-fit items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br from-indigo-500/40 to-violet-600/40 text-white shadow-[0_0_24px_rgba(124,58,237,0.35)]">
              <Sparkles className="h-5 w-5 text-indigo-300" />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-white sm:text-xl">PitchMate <span className="bg-gradient-to-r from-violet-300 via-indigo-300 to-cyan-300 bg-clip-text text-transparent">AI</span></span>
          </Link>

          <nav aria-label="Main navigation" className="col-span-2 row-start-2 flex items-center justify-center gap-1 rounded-xl border-t border-white/[0.06] pt-2 lg:col-span-1 lg:row-start-auto lg:gap-2 lg:border-0 lg:pt-0">
            {navigation.map(({ label, id }) => (
              <Link
                key={id}
                href={`#${id}`}
                aria-current={activeSection === id ? "location" : undefined}
                onClick={() => setActiveSection(id)}
                className={`relative rounded-lg px-3 py-2 text-xs font-medium transition sm:px-4 sm:text-sm ${activeSection === id ? "text-white" : "text-zinc-400 hover:text-white"}`}
              >
                {label}
                {activeSection === id && <span className="absolute inset-x-3 -bottom-0.5 h-px bg-gradient-to-r from-violet-400 to-cyan-300 shadow-[0_0_10px_rgba(167,139,250,0.8)]" />}
              </Link>
            ))}
          </nav>

          <div className="flex items-center justify-end gap-2 sm:gap-3">
            {user ? (
              <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-xl border border-violet-300/30 bg-gradient-to-r from-violet-600 to-indigo-600 px-3 py-2.5 text-xs font-semibold text-white shadow-[0_0_25px_rgba(124,58,237,0.3)] transition hover:brightness-110 sm:gap-2 sm:px-5 sm:text-sm">
                Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link href="/login" className="rounded-xl px-2 py-2.5 text-xs font-semibold text-zinc-300 transition hover:text-white sm:px-3 sm:text-sm">Sign In</Link>
                <Link href="/login" className="inline-flex items-center gap-1.5 rounded-xl border border-violet-300/30 bg-gradient-to-r from-violet-600 to-indigo-600 px-3 py-2.5 text-xs font-semibold text-white shadow-[0_0_25px_rgba(124,58,237,0.3)] transition hover:brightness-110 sm:gap-2 sm:px-5 sm:text-sm">
                  Get Started Free <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </header>
      </div>

      <main>
        <section id="home" className="relative z-10 scroll-mt-8 px-4 pb-20 pt-16 sm:px-6 sm:pt-20 lg:px-8">
          <div className="mx-auto max-w-6xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1.5 text-xs font-semibold text-violet-200 shadow-[0_0_25px_rgba(124,58,237,0.15)] backdrop-blur-xl">
              <Sparkles className="h-3.5 w-3.5 text-violet-300" /> Powered by Gemini 2.5 Flash
            </div>
            <h1 className="mx-auto max-w-5xl text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
              Master Every Interview, Pitch &amp;{" "}
              <span className="bg-gradient-to-r from-violet-300 via-indigo-300 to-cyan-300 bg-clip-text text-transparent">Career Milestone</span>
            </h1>
            <p className="mx-auto mt-6 max-w-3xl text-base leading-7 text-zinc-400 sm:text-lg sm:leading-8">
              Bring your next opportunity into focus. Match your resume to the role, rehearse with a voice-ready AI interviewer, and turn your ideas into polished executive presentations—all in one private, beautifully connected workspace.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href={user ? "/dashboard" : "/login"} className="inline-flex items-center gap-2 rounded-2xl border border-violet-300/40 bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-[0_0_35px_rgba(124,58,237,0.35)] transition hover:brightness-110 sm:px-8 sm:py-4 sm:text-base">
                Launch Workspace <ArrowRight className="h-5 w-5" />
              </Link>
              <Link href="#services" onClick={() => setActiveSection("services")} className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xl transition hover:bg-white/[0.08] sm:px-8 sm:py-4 sm:text-base">
                Explore Services <ChevronRight className="h-5 w-5" />
              </Link>
            </div>
          </div>

          <div className="mx-auto mt-12 grid max-w-7xl items-stretch gap-6 lg:grid-cols-[0.82fr_1.18fr]">
            <div className="flex flex-col justify-center">
              <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
                <Zap className="h-3.5 w-3.5 text-amber-300" /> Quick slide launch
              </div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Your next great deck starts here.</h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-zinc-400">Set a direction, add your topic, and let the presentation studio shape a first draft you can refine and export.</p>
              <form onSubmit={handleQuickLaunch} className="mt-6 rounded-2xl border border-white/[0.12] bg-white/[0.04] p-4 shadow-2xl backdrop-blur-2xl sm:p-5">
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
                    Create mode
                    <select aria-label="Create mode" value={quickMode} onChange={(event) => setQuickMode(event.target.value)} className="glass-input mt-1.5 w-full rounded-xl px-3 py-3 text-xs font-medium text-white">
                      <option value="agent">Agent Mode</option>
                      <option value="notes">From Notes</option>
                      <option value="executive">Executive Pitch</option>
                      <option value="academic">Academic</option>
                    </select>
                  </label>
                  <label className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
                    Slide count
                    <select aria-label="Slide count" value={quickSlides} onChange={(event) => setQuickSlides(Number(event.target.value))} className="glass-input mt-1.5 w-full rounded-xl px-3 py-3 text-xs font-medium text-white">
                      {slideCountOptions.map((count) => <option key={count} value={count}>{count} slides</option>)}
                    </select>
                  </label>
                </div>
                <label className="mt-3 block text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
                  Presentation topic
                  <input required type="text" value={quickTopic} onChange={(event) => setQuickTopic(event.target.value)} placeholder="e.g. Series A pitch for an AI startup" className="glass-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-600" />
                </label>
                <button type="submit" className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(124,58,237,0.3)] transition hover:brightness-110">
                  <Play className="h-4 w-4 fill-current" /> Generate Deck
                </button>
                <p className="mt-3 text-center text-[10px] text-zinc-500">Your settings carry into the presentation studio.</p>
              </form>
            </div>

            <section
              aria-label="PitchMate AI live showcase"
              className="glass-surface rounded-3xl p-3 shadow-[0_20px_70px_rgba(0,0,0,0.35)] sm:p-4"
              onMouseEnter={() => setCarouselPaused(true)}
              onMouseLeave={() => setCarouselPaused(false)}
              onFocusCapture={() => setCarouselPaused(true)}
              onBlurCapture={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setCarouselPaused(false);
              }}
            >
              <div className="mb-3 flex items-center justify-between gap-3 px-1">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-200">One workspace. Every milestone.</p>
                  <p className="mt-1 text-xs text-zinc-500">A closer look at PitchMate AI</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button type="button" aria-label="Previous showcase slide" onClick={() => moveSlide(-1)} className="rounded-lg border border-white/10 bg-white/[0.04] p-2 text-zinc-300 transition hover:bg-white/10 hover:text-white">
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button type="button" aria-label="Next showcase slide" onClick={() => moveSlide(1)} className="rounded-lg border border-white/10 bg-white/[0.04] p-2 text-zinc-300 transition hover:bg-white/10 hover:text-white">
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="aspect-video" aria-live="polite">
                <ShowcaseSlide index={activeSlide} theme={themes[activeTheme]} user={user} />
              </div>

              <div className="mt-3 flex flex-col items-center justify-between gap-3 px-1 sm:flex-row">
                <div className="flex items-center gap-2" role="group" aria-label="Choose presentation theme">
                  {themes.map((theme, index) => (
                    <button
                      type="button"
                      key={theme.name}
                      aria-label={`Preview ${theme.name} theme`}
                      aria-pressed={activeTheme === index}
                      onClick={() => setActiveTheme(index)}
                      className={`flex h-6 w-6 items-center justify-center rounded-full border transition ${activeTheme === index ? "border-white/60 ring-2 ring-white/20" : "border-white/10 opacity-60 hover:opacity-100"}`}
                    >
                      <span className={`h-2.5 w-2.5 rounded-full ${theme.dot}`} />
                    </button>
                  ))}
                  <span className="ml-1 text-[10px] text-zinc-500">{themes[activeTheme].name}</span>
                </div>
                <div className="flex items-center gap-1.5" role="group" aria-label="Showcase slides">
                  {[0, 1, 2, 3].map((index) => (
                    <button
                      key={index}
                      type="button"
                      aria-label={`Show showcase slide ${index + 1}`}
                      aria-current={activeSlide === index ? "true" : undefined}
                      onClick={() => setActiveSlide(index)}
                      className={`h-1.5 rounded-full transition-all ${activeSlide === index ? "w-6 bg-indigo-300" : "w-1.5 bg-white/25 hover:bg-white/50"}`}
                    />
                  ))}
                </div>
              </div>
            </section>
          </div>
        </section>

        <section id="services" className="relative z-10 scroll-mt-8 border-t border-white/[0.07] px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">Thoughtfully connected tools</p>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Make every next step feel clearer.</h2>
              <p className="mt-4 text-sm leading-6 text-zinc-400 sm:text-base">From a stronger first impression to the final slide, PitchMate brings the important moments of your career story together.</p>
            </div>
            <div className="grid gap-5 lg:grid-cols-3">
              {services.map((service) => <ServiceCard key={service.href} service={service} />)}
            </div>

            <div className="mt-16">
              <div className="mb-7 text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">One end-to-end workflow</p>
                <h3 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">From raw input to ready-to-share work.</h3>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  { step: "01", title: "Add your starting point", text: "Upload a resume, paste a job description, or enter the topic and source notes for your pitch.", icon: FileText, color: "text-indigo-200" },
                  { step: "02", title: "Gemini 2.5 Flash analysis", text: "Get structured role insights, interview practice, or a cohesive presentation outline tailored to your goal.", icon: Sparkles, color: "text-violet-200" },
                  { step: "03", title: "Export, practice & grow", text: "Download an editable .PPTX, review interview feedback, and keep your progress together in your workspace.", icon: Download, color: "text-emerald-200" },
                ].map(({ step, title, text, icon: Icon, color }) => (
                  <article key={step} className="glass-surface relative rounded-2xl p-5 sm:p-6">
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold tracking-[0.18em] ${color}`}>STEP {step}</span>
                      <Icon className={`h-5 w-5 ${color}`} />
                    </div>
                    <h4 className="mt-5 text-base font-semibold text-white">{title}</h4>
                    <p className="mt-2 text-sm leading-6 text-zinc-400">{text}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="relative z-10 scroll-mt-8 border-t border-white/[0.07] px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">About PitchMate AI</p>
                <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">Your whole story deserves one thoughtful workspace.</h2>
                <p className="mt-5 text-sm leading-7 text-zinc-400 sm:text-base">
                  PitchMate AI bridges the gap between resume screening, interview readiness, and executive storytelling. Instead of switching between disconnected tools, you can move from understanding a role to practicing your story and presenting your ideas in one place.
                </p>
                <div className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-5 backdrop-blur-xl">
                  <div className="flex items-start gap-3">
                    <Target className="mt-0.5 h-5 w-5 shrink-0 text-cyan-200" />
                    <div>
                      <h3 className="text-sm font-semibold text-white">Our mission &amp; vision</h3>
                      <p className="mt-2 text-sm leading-6 text-zinc-400">Our mission is to make career preparation more clear, connected, and human. Our vision is a trusted AI workspace that helps every person show the best of their work—from the first application scan to the room where their next big idea lands.</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { title: "Gemini 2.5 Flash", detail: "Sub-2s structured JSON AI responses", icon: Sparkles, color: "text-violet-200" },
                  { title: "100% Private Cloud Sync", detail: "Firebase Auth + user-isolated Firestore", icon: LockKeyhole, color: "text-cyan-200" },
                  { title: "Native .PPTX Export", detail: "Client-side rendering with pptxgenjs", icon: Presentation, color: "text-orange-200" },
                  { title: "Voice-First Practice", detail: "Real-time browser speech recognition", icon: AudioLines, color: "text-emerald-200" },
                ].map(({ title, detail, icon: Icon, color }) => (
                  <article key={title} className="glass-surface rounded-2xl p-5 sm:p-6">
                    <Icon className={`h-5 w-5 ${color}`} />
                    <h3 className="mt-5 text-sm font-semibold text-white">{title}</h3>
                    <p className="mt-2 text-xs leading-5 text-zinc-400">{detail}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="mt-16 grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">A few helpful details</p>
                <h3 className="mt-2 text-2xl font-bold tracking-tight">Frequently asked questions</h3>
                <p className="mt-3 max-w-sm text-sm leading-6 text-zinc-400">A quick guide to scoring, exports, privacy, and browser voice support.</p>
              </div>
              <div className="space-y-3">
                {faqs.map(({ question, answer }, index) => {
                  const isOpen = openFaq === index;
                  return (
                    <article key={question} className="glass-surface overflow-hidden rounded-2xl">
                      <h4>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`faq-answer-${index}`}
                          onClick={() => setOpenFaq(isOpen ? null : index)}
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-zinc-100 transition hover:text-violet-200"
                        >
                          <span className="flex items-center gap-3"><CircleHelp className="h-4 w-4 shrink-0 text-violet-300" />{question}</span>
                          <span aria-hidden="true" className={`text-xl font-light text-zinc-500 transition-transform ${isOpen ? "rotate-45" : ""}`}>+</span>
                        </button>
                      </h4>
                      <p id={`faq-answer-${index}`} hidden={!isOpen} className="px-5 pb-5 pl-12 text-sm leading-6 text-zinc-400">{answer}</p>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="relative mt-16 overflow-hidden rounded-3xl border border-violet-300/15 bg-gradient-to-r from-violet-500/[0.12] via-indigo-500/[0.08] to-cyan-500/[0.1] p-7 text-center shadow-[0_12px_60px_rgba(0,0,0,0.25)] backdrop-blur-xl sm:p-10">
              <div className="pointer-events-none absolute -left-10 -top-24 h-52 w-52 rounded-full bg-violet-500/15 blur-[90px]" />
              <div className="relative">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-200">Make your next move</p>
                <h3 className="mx-auto mt-3 max-w-2xl text-2xl font-bold tracking-tight sm:text-3xl">Bring your next big moment into focus.</h3>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-zinc-400">Start with your resume, your next interview, or the idea you’re ready to pitch.</p>
                <Link href={user ? "/dashboard" : "/login"} className="mt-6 inline-flex items-center gap-2 rounded-xl border border-violet-300/30 bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_28px_rgba(124,58,237,0.25)] transition hover:brightness-110">
                  Get Started Free <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/[0.08] px-4 py-8 text-sm text-zinc-500 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <Link href="#home" className="font-semibold text-zinc-300 transition hover:text-white">PitchMate <span className="text-indigo-300">AI</span></Link>
          <p className="text-center text-xs">© 2026 PitchMate AI · Thoughtful tools for your next milestone.</p>
          <nav aria-label="Footer navigation" className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs">
            <Link href="#services" className="transition hover:text-white">Services</Link>
            <Link href="#about" className="transition hover:text-white">About</Link>
            <Link href="/login" className="transition hover:text-white">Sign In</Link>
            <Link href="/dashboard" className="transition hover:text-white">Dashboard</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
