"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { addDoc, collection, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import {
  ArrowRight,
  Check,
  Download,
  FileText,
  LoaderCircle,
  MessageSquareText,
  Mic,
  Plus,
  Presentation,
  Save,
  Sparkles,
  Trash2,
  WandSparkles,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { getApiErrorMessage } from "@/lib/api-error";

const modes = [
  { id: "agent", label: "Agent", icon: Sparkles, guidance: "Build a compelling, well-structured presentation from my idea." },
  { id: "notes", label: "From Notes", icon: FileText, guidance: "Organize my source material into clear, useful slides without losing important details." },
  { id: "executive", label: "Executive Pitch", icon: Presentation, guidance: "Create a persuasive executive pitch with a clear opportunity, evidence, and call to action." },
  { id: "academic", label: "Academic", icon: Mic, guidance: "Create a rigorous project presentation with context, approach, findings, and conclusions." },
];

const audiences = ["Investors", "Recruiters", "Students", "Corporate"];
const slideCounts = Array.from({ length: 15 }, (_, index) => index + 1);
const visualLayouts = ["title", "flowchart", "diagram", "pillars", "comparison", "stats", "timeline", "bullets"];
const themes = [
  { id: "midnight", name: "Midnight Executive", background: "09090B", accent: "A5B4FC", secondary: "312E81", text: "F4F4F5", muted: "A1A1AA", font: "Aptos Display" },
  { id: "cyber", name: "Cyber Indigo", background: "100B2E", accent: "C4B5FD", secondary: "4C1D95", text: "F5F3FF", muted: "C4B5FD", font: "Aptos Display" },
  { id: "emerald", name: "Emerald Slate", background: "071B19", accent: "6EE7B7", secondary: "064E3B", text: "ECFDF5", muted: "A7F3D0", font: "Aptos" },
  { id: "sunset", name: "Sunset Amber", background: "21110D", accent: "FB923C", secondary: "7C2D12", text: "FFF7ED", muted: "FED7AA", font: "Aptos Display" },
  { id: "minimal", name: "Minimalist Dark", background: "18181B", accent: "E4E4E7", secondary: "3F3F46", text: "FAFAFA", muted: "A1A1AA", font: "Aptos" },
];

function getSlideItems(slide) {
  if (Array.isArray(slide.items) && slide.items.length) {
    return slide.items
      .filter((item) => item && typeof item === "object")
      .map((item) => ({
        label: typeof item.label === "string" ? item.label : "",
        detail: typeof item.detail === "string" ? item.detail : "",
        value: typeof item.value === "string" ? item.value : "",
      }))
      .filter((item) => item.label)
      .slice(0, 6);
  }
  return (Array.isArray(slide.bullets) ? slide.bullets : [])
    .filter((item) => typeof item === "string" && item.trim())
    .slice(0, 6)
    .map((label) => ({ label, detail: "", value: "" }));
}

function getIllustrationKind(slide) {
  const description = `${slide.illustration || ""} ${slide.title || ""} ${slide.subtitle || ""}`.toLowerCase();
  if (/growth|revenue|market|scale|metric|performance/.test(description)) return "growth";
  if (/team|people|community|customer|user/.test(description)) return "people";
  if (/platform|network|system|data|technology|ai/.test(description)) return "network";
  return "orbit";
}

function VectorMark({ theme, index = 0 }) {
  const variant = index % 3;
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="h-full w-full">
      <circle cx="24" cy="24" r="20" fill={`#${theme.secondary}`} opacity="0.5" />
      {variant === 0 ? (
        <>
          <path d="M12 30 21 21l6 5 10-12" fill="none" stroke={`#${theme.accent}`} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="37" cy="14" r="3" fill={`#${theme.accent}`} />
        </>
      ) : variant === 1 ? (
        <>
          <circle cx="24" cy="16" r="5" fill={`#${theme.accent}`} />
          <circle cx="15" cy="32" r="4" fill={`#${theme.accent}`} opacity="0.75" />
          <circle cx="33" cy="32" r="4" fill={`#${theme.accent}`} opacity="0.75" />
          <path d="m21 20-4 8m10-8 4 8M19 32h10" stroke={`#${theme.text}`} strokeWidth="1.5" opacity="0.8" />
        </>
      ) : (
        <>
          <rect x="12" y="25" width="6" height="11" rx="1.5" fill={`#${theme.accent}`} opacity="0.7" />
          <rect x="21" y="18" width="6" height="18" rx="1.5" fill={`#${theme.accent}`} opacity="0.85" />
          <rect x="30" y="11" width="6" height="25" rx="1.5" fill={`#${theme.accent}`} />
        </>
      )}
    </svg>
  );
}

function HeroIllustration({ slide, theme }) {
  const kind = getIllustrationKind(slide);
  return (
    <svg viewBox="0 0 320 320" role="img" aria-label={slide.illustration || "Decorative presentation illustration"} className="h-full w-full">
      <circle cx="160" cy="160" r="125" fill={`#${theme.secondary}`} opacity="0.45" />
      <circle cx="160" cy="160" r="92" fill="none" stroke={`#${theme.accent}`} strokeOpacity="0.3" strokeWidth="1.5" />
      <circle cx="160" cy="160" r="65" fill={`#${theme.background}`} stroke={`#${theme.accent}`} strokeOpacity="0.65" strokeWidth="2" />
      {kind === "growth" ? (
        <>
          <path d="M92 205 136 164l31 20 62-72" fill="none" stroke={`#${theme.accent}`} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M207 112h22v22" fill="none" stroke={`#${theme.accent}`} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="92" cy="205" r="7" fill={`#${theme.text}`} />
          <circle cx="136" cy="164" r="7" fill={`#${theme.text}`} />
          <circle cx="167" cy="184" r="7" fill={`#${theme.text}`} />
        </>
      ) : kind === "people" ? (
        <>
          <circle cx="160" cy="135" r="20" fill={`#${theme.accent}`} />
          <circle cx="119" cy="165" r="15" fill={`#${theme.text}`} opacity="0.85" />
          <circle cx="201" cy="165" r="15" fill={`#${theme.text}`} opacity="0.85" />
          <path d="M124 213c3-24 16-37 36-37s33 13 36 37m-98 0c2-17 11-27 25-29m112 29c-2-17-11-27-25-29" fill="none" stroke={`#${theme.accent}`} strokeWidth="8" strokeLinecap="round" />
        </>
      ) : kind === "network" ? (
        <>
          <path d="m113 119 47 39 48-45M160 158l-35 48m35-48 43 48" fill="none" stroke={`#${theme.accent}`} strokeOpacity="0.8" strokeWidth="4" />
          <circle cx="113" cy="119" r="12" fill={`#${theme.text}`} />
          <circle cx="208" cy="113" r="12" fill={`#${theme.accent}`} />
          <circle cx="160" cy="158" r="16" fill={`#${theme.accent}`} />
          <circle cx="125" cy="206" r="12" fill={`#${theme.text}`} />
          <circle cx="203" cy="206" r="12" fill={`#${theme.text}`} />
        </>
      ) : (
        <>
          <path d="M160 91 218 125v70l-58 34-58-34v-70z" fill="none" stroke={`#${theme.accent}`} strokeWidth="4" />
          <path d="m102 125 58 35 58-35m-58 35v69" fill="none" stroke={`#${theme.text}`} strokeOpacity="0.75" strokeWidth="3" />
          <circle cx="160" cy="160" r="12" fill={`#${theme.accent}`} />
        </>
      )}
      <circle cx="54" cy="145" r="5" fill={`#${theme.accent}`} />
      <circle cx="259" cy="193" r="7" fill={`#${theme.text}`} opacity="0.75" />
      <circle cx="222" cy="55" r="4" fill={`#${theme.accent}`} />
    </svg>
  );
}

function SlideArtwork({ slide, theme }) {
  const layout = visualLayouts.includes(slide.layout) ? slide.layout : "bullets";
  const items = getSlideItems(slide);
  const bullets = Array.isArray(slide.bullets) ? slide.bullets.filter((item) => typeof item === "string" && item.trim()) : [];
  const accentStyle = { color: `#${theme.accent}` };

  if (layout === "flowchart") {
    const steps = (items.length ? items : bullets.map((label) => ({ label, detail: "" }))).slice(0, 4);
    return (
      <div className="relative flex h-full items-center">
        <svg viewBox="0 0 1000 180" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 top-1/2 h-16 w-full -translate-y-1/2">
          <defs><marker id="flow-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0v6l6-3z" fill={`#${theme.accent}`} /></marker></defs>
          <line x1="120" y1="90" x2="880" y2="90" stroke={`#${theme.accent}`} strokeOpacity="0.6" strokeWidth="3" markerEnd="url(#flow-arrow)" />
        </svg>
        <div className="relative z-10 grid w-full gap-[2%]" style={{ gridTemplateColumns: `repeat(${Math.max(steps.length, 1)}, minmax(0, 1fr))` }}>
          {steps.map((item, index) => (
            <article key={`${item.label}-${index}`} className="min-w-0 rounded-xl border p-[7%] shadow-lg" style={{ backgroundColor: `#${theme.background}ee`, borderColor: `#${theme.accent}88` }}>
              <span className="text-[clamp(0.38rem,0.8vw,0.68rem)] font-bold uppercase tracking-[0.16em]" style={accentStyle}>Step {String(index + 1).padStart(2, "0")}</span>
              <p className="mt-[9%] line-clamp-2 text-[clamp(0.55rem,1.3vw,1.05rem)] font-semibold leading-tight" style={{ color: `#${theme.text}` }}>{item.label}</p>
              {item.detail && <p className="mt-[5%] line-clamp-3 text-[clamp(0.42rem,0.95vw,0.76rem)] leading-snug" style={{ color: `#${theme.muted}` }}>{item.detail}</p>}
            </article>
          ))}
        </div>
      </div>
    );
  }

  if (layout === "diagram" || layout === "pillars") {
    const cards = items.slice(0, 4);
    return (
      <div className="grid h-full items-stretch gap-[2%]" style={{ gridTemplateColumns: `repeat(${Math.max(cards.length, 1)}, minmax(0, 1fr))` }}>
        {cards.map((item, index) => (
          <article key={`${item.label}-${index}`} className="flex min-w-0 flex-col justify-center rounded-xl border p-[8%]" style={{ backgroundColor: `#${theme.secondary}55`, borderColor: `#${theme.accent}55` }}>
            <span className="mb-[8%] block h-[22%] max-h-14 w-[22%] max-w-14"><VectorMark theme={theme} index={index} /></span>
            <h3 className="line-clamp-2 text-[clamp(0.55rem,1.35vw,1.1rem)] font-semibold leading-tight" style={{ color: `#${theme.text}` }}>{item.label}</h3>
            {item.detail && <p className="mt-[5%] line-clamp-3 text-[clamp(0.42rem,0.95vw,0.78rem)] leading-snug" style={{ color: `#${theme.muted}` }}>{item.detail}</p>}
          </article>
        ))}
      </div>
    );
  }

  if (layout === "comparison") {
    const left = Array.isArray(slide.leftItems) ? slide.leftItems.filter((item) => typeof item === "string" && item.trim()) : [];
    const right = Array.isArray(slide.rightItems) ? slide.rightItems.filter((item) => typeof item === "string" && item.trim()) : [];
    const midpoint = Math.ceil(bullets.length / 2);
    const leftPoints = left.length ? left : bullets.slice(0, midpoint);
    const rightPoints = right.length ? right : bullets.slice(midpoint);
    return (
      <div className="grid h-full grid-cols-2 gap-[3%]">
        {[{ label: slide.leftLabel || "Before", points: leftPoints }, { label: slide.rightLabel || "After", points: rightPoints }].map((column, columnIndex) => (
          <article key={column.label} className="min-w-0 rounded-xl border p-[6%]" style={{ backgroundColor: `#${theme.secondary}44`, borderColor: columnIndex ? `#${theme.accent}99` : `#${theme.muted}55` }}>
            <h3 className="text-[clamp(0.62rem,1.55vw,1.25rem)] font-bold" style={{ color: columnIndex ? `#${theme.accent}` : `#${theme.text}` }}>{column.label}</h3>
            <div className="mt-[5%] space-y-[4%]">
              {column.points.slice(0, 4).map((point, index) => (
                <p key={`${point}-${index}`} className="flex items-start gap-[3%] text-[clamp(0.46rem,1vw,0.82rem)] leading-snug" style={{ color: `#${theme.text}` }}>
                  <span className="mt-[0.2em] h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: `#${theme.accent}` }} />{point}
                </p>
              ))}
            </div>
          </article>
        ))}
      </div>
    );
  }

  if (layout === "stats") {
    const metrics = items.slice(0, 4);
    return (
      <div className="grid h-full grid-cols-2 gap-[2%] lg:grid-cols-4">
        {metrics.map((metric, index) => (
          <article key={`${metric.label}-${index}`} className="flex min-w-0 flex-col justify-between rounded-xl border p-[8%]" style={{ backgroundColor: `#${theme.secondary}4d`, borderColor: `#${theme.accent}55` }}>
            <span className="text-[clamp(0.8rem,2.4vw,2rem)] font-bold leading-none" style={accentStyle}>{metric.value || `${index + 1}×`}</span>
            <div>
              <h3 className="line-clamp-2 text-[clamp(0.48rem,1.1vw,0.9rem)] font-semibold" style={{ color: `#${theme.text}` }}>{metric.label}</h3>
              {metric.detail && <p className="mt-1 line-clamp-2 text-[clamp(0.38rem,0.8vw,0.68rem)]" style={{ color: `#${theme.muted}` }}>{metric.detail}</p>}
              <div className="mt-[8%] h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full" style={{ width: `${58 + (index % 4) * 10}%`, backgroundColor: `#${theme.accent}` }} /></div>
            </div>
          </article>
        ))}
      </div>
    );
  }

  if (layout === "timeline") {
    const milestones = items.slice(0, 5);
    return (
      <div className="relative flex h-full items-center">
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 top-[35%] h-8 w-full">
          <line x1="60" y1="50" x2="940" y2="50" stroke={`#${theme.accent}`} strokeOpacity="0.65" strokeWidth="3" />
        </svg>
        <div className="relative grid w-full gap-[2%]" style={{ gridTemplateColumns: `repeat(${Math.max(milestones.length, 1)}, minmax(0, 1fr))` }}>
          {milestones.map((item, index) => (
            <article key={`${item.label}-${index}`} className="flex min-w-0 flex-col items-center text-center">
              <p className="mb-[8%] line-clamp-2 text-[clamp(0.48rem,1vw,0.82rem)] font-semibold" style={{ color: `#${theme.text}` }}>{item.label}</p>
              <span className="z-10 h-3 w-3 rounded-full border-2 shadow-[0_0_14px]" style={{ borderColor: `#${theme.accent}`, backgroundColor: `#${theme.background}`, boxShadow: `0 0 14px #${theme.accent}77` }} />
              <span className="mt-[10%] text-[clamp(0.38rem,0.8vw,0.68rem)] font-semibold" style={accentStyle}>0{index + 1}</span>
              {item.detail && <p className="mt-1 line-clamp-3 text-[clamp(0.38rem,0.8vw,0.68rem)] leading-snug" style={{ color: `#${theme.muted}` }}>{item.detail}</p>}
            </article>
          ))}
        </div>
      </div>
    );
  }

  const points = (items.length ? items.map((item) => item.label) : bullets).slice(0, 6);
  return (
    <div className="grid h-full grid-cols-2 gap-x-[4%] gap-y-[3%]">
      {points.map((point, index) => (
        <article key={`${point}-${index}`} className="flex min-w-0 items-center gap-[5%] rounded-lg border px-[4%] py-[2%]" style={{ backgroundColor: `#${theme.secondary}3d`, borderColor: `#${theme.accent}44` }}>
          <span className="h-[30%] max-h-10 w-[12%] max-w-10 shrink-0"><VectorMark theme={theme} index={index} /></span>
          <p className="line-clamp-3 text-[clamp(0.46rem,1vw,0.85rem)] leading-snug" style={{ color: `#${theme.text}` }}>{point}</p>
        </article>
      ))}
    </div>
  );
}

function toBase64(file) {
  return file.arrayBuffer().then((buffer) => {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
    }
    return `data:application/pdf;base64,${btoa(binary)}`;
  });
}

function addPptLayout(pptx, slide, content, theme) {
  const layout = visualLayouts.includes(content.layout) ? content.layout : "bullets";
  const items = getSlideItems(content);
  const bullets = Array.isArray(content.bullets) ? content.bullets.filter((item) => typeof item === "string" && item.trim()).slice(0, 6) : [];
  const addText = (text, x, y, w, h, style = {}) => slide.addText(text, {
    x, y, w, h, margin: 0, fit: "shrink", breakLine: false, valign: "mid",
    fontFace: theme.font, color: theme.text, ...style,
  });
  const addCard = (x, y, w, h, fill = theme.secondary) => slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h, rectRadius: 0.12,
    line: { color: theme.accent, transparency: 45, width: 1 },
    fill: { color: fill, transparency: 25 },
  });

  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.16, h: 7.5, line: { color: theme.accent, transparency: 100 }, fill: { color: theme.accent } });
  if (layout === "title") {
    addText(content.title, 0.95, 1.55, 6.35, 1.55, { fontSize: 34, bold: true, breakLine: false, valign: "mid" });
    addText(content.subtitle || "", 1, 3.32, 6.1, 0.85, { fontSize: 17, color: theme.muted, valign: "top" });
    const motif = getIllustrationKind(content);
    slide.addShape(pptx.ShapeType.ellipse, { x: 8.45, y: 1.15, w: 3.6, h: 3.6, line: { color: theme.accent, transparency: 65, width: 1 }, fill: { color: theme.secondary, transparency: 35 } });
    slide.addShape(pptx.ShapeType.ellipse, { x: 9.05, y: 1.75, w: 2.4, h: 2.4, line: { color: theme.accent, transparency: 20, width: 2 }, fill: { color: theme.background, transparency: 5 } });
    if (motif === "growth") {
      [0, 1, 2].forEach((index) => slide.addShape(pptx.ShapeType.roundRect, {
        x: 9.45 + index * 0.55,
        y: 3.25 - index * 0.42,
        w: 0.32,
        h: 0.82 + index * 0.42,
        line: { color: theme.accent, transparency: 100 },
        fill: { color: theme.accent, transparency: 12 },
      }));
      slide.addShape(pptx.ShapeType.line, { x: 9.35, y: 2.95, w: 1.85, h: 0, line: { color: theme.text, transparency: 20, width: 1.2, endArrowType: "triangle" } });
    } else if (motif === "people") {
      [9.75, 10.35, 10.95].forEach((x, index) => {
        slide.addShape(pptx.ShapeType.ellipse, { x, y: 2.35 + (index === 1 ? -0.25 : 0), w: 0.38, h: 0.38, line: { color: theme.accent, transparency: 100 }, fill: { color: theme.accent } });
        slide.addShape(pptx.ShapeType.roundRect, { x: x - 0.14, y: 2.82 + (index === 1 ? -0.25 : 0), w: 0.66, h: 0.68, rectRadius: 0.15, line: { color: theme.text, width: 1.5 }, fill: { color: theme.secondary, transparency: 100 } });
      });
    } else {
      const nodes = [[9.55, 2.45], [10.75, 2.35], [10.15, 3.25], [9.55, 3.7], [10.8, 3.7]];
      slide.addShape(pptx.ShapeType.line, { x: 9.8, y: 2.57, w: 1.05, h: 0, line: { color: theme.accent, transparency: 20, width: 1.5 } });
      slide.addShape(pptx.ShapeType.line, { x: 10.27, y: 2.57, w: 0, h: 0.8, line: { color: theme.accent, transparency: 20, width: 1.5 } });
      slide.addShape(pptx.ShapeType.line, { x: 9.8, y: 3.37, w: 1.12, h: 0, line: { color: theme.accent, transparency: 20, width: 1.5 } });
      nodes.forEach(([x, y], index) => slide.addShape(pptx.ShapeType.ellipse, { x, y, w: 0.25, h: 0.25, line: { color: theme.accent, transparency: 100 }, fill: { color: index === 2 ? theme.accent : theme.text } }));
    }
    slide.addShape(pptx.ShapeType.rect, { x: 0.98, y: 5.85, w: 1.1, h: 0.08, line: { color: theme.accent, transparency: 100 }, fill: { color: theme.accent } });
    return;
  }

  addText(content.title, 0.85, 0.55, 11.6, 0.62, { fontSize: 26, bold: true });
  if (content.subtitle) addText(content.subtitle, 0.88, 1.28, 11.35, 0.42, { fontSize: 12, color: theme.muted, valign: "top" });

  if (layout === "flowchart") {
    const steps = (items.length ? items : bullets.map((label) => ({ label, detail: "" }))).slice(0, 4);
    const x0 = 0.82;
    const gap = 0.45;
    const w = (11.7 - gap * (steps.length - 1)) / Math.max(steps.length, 1);
    const y = 2.7;
    steps.forEach((item, index) => {
      const x = x0 + index * (w + gap);
      if (index < steps.length - 1) {
        slide.addShape(pptx.ShapeType.line, { x: x + w, y: y + 0.9, w: gap - 0.08, h: 0, line: { color: theme.accent, width: 2, endArrowType: "triangle" } });
      }
      addCard(x, y, w, 1.95);
      addText(`STEP ${String(index + 1).padStart(2, "0")}`, x + 0.16, y + 0.2, w - 0.32, 0.25, { fontSize: 9, bold: true, color: theme.accent });
      addText(item.label, x + 0.16, y + 0.6, w - 0.32, 0.56, { fontSize: 16, bold: true });
      addText(item.detail || "", x + 0.16, y + 1.22, w - 0.32, 0.5, { fontSize: 10, color: theme.muted, valign: "top" });
    });
    return;
  }

  if (layout === "diagram" || layout === "pillars") {
    const cards = items.slice(0, 4);
    const gap = 0.28;
    const w = (11.7 - gap * (cards.length - 1)) / Math.max(cards.length, 1);
    cards.forEach((item, index) => {
      const x = 0.82 + index * (w + gap);
      addCard(x, 2.05, w, 3.65);
      slide.addShape(pptx.ShapeType.ellipse, { x: x + 0.22, y: 2.35, w: 0.68, h: 0.68, line: { color: theme.accent, transparency: 100 }, fill: { color: theme.accent, transparency: 18 } });
      slide.addShape(pptx.ShapeType.line, { x: x + 0.56, y: 2.53, w: 0, h: 0.32, line: { color: theme.text, width: 1.5, endArrowType: "triangle" } });
      addText(item.label, x + 0.22, 3.25, w - 0.44, 0.65, { fontSize: 16, bold: true });
      addText(item.detail || "", x + 0.22, 4.02, w - 0.44, 1.2, { fontSize: 11, color: theme.muted, valign: "top" });
    });
    return;
  }

  if (layout === "comparison") {
    const midpoint = Math.ceil(bullets.length / 2);
    const left = Array.isArray(content.leftItems) && content.leftItems.length ? content.leftItems : bullets.slice(0, midpoint);
    const right = Array.isArray(content.rightItems) && content.rightItems.length ? content.rightItems : bullets.slice(midpoint);
    const columns = [
      { label: content.leftLabel || "Before", points: left },
      { label: content.rightLabel || "After", points: right },
    ];
    columns.forEach((column, index) => {
      const x = index ? 6.88 : 0.82;
      addCard(x, 2.05, 5.62, 3.85);
      addText(column.label, x + 0.3, 2.35, 5.02, 0.55, { fontSize: 20, bold: true, color: index ? theme.accent : theme.text });
      column.points.slice(0, 4).forEach((point, pointIndex) => {
        slide.addShape(pptx.ShapeType.ellipse, { x: x + 0.32, y: 3.1 + pointIndex * 0.58, w: 0.12, h: 0.12, line: { color: theme.accent, transparency: 100 }, fill: { color: theme.accent } });
        addText(point, x + 0.58, 3.02 + pointIndex * 0.58, 4.68, 0.34, { fontSize: 12 });
      });
    });
    slide.addShape(pptx.ShapeType.line, { x: 6.66, y: 2.1, w: 0, h: 3.75, line: { color: theme.accent, transparency: 35, width: 1.5 } });
    return;
  }

  if (layout === "stats") {
    const metrics = items.slice(0, 4);
    const gap = 0.25;
    const w = (11.7 - gap * (metrics.length - 1)) / Math.max(metrics.length, 1);
    metrics.forEach((metric, index) => {
      const x = 0.82 + index * (w + gap);
      addCard(x, 2.05, w, 3.65);
      addText(metric.value || `${index + 1}×`, x + 0.24, 2.42, w - 0.48, 0.9, { fontSize: 32, bold: true, color: theme.accent });
      addText(metric.label, x + 0.24, 3.5, w - 0.48, 0.55, { fontSize: 15, bold: true });
      addText(metric.detail || "", x + 0.24, 4.15, w - 0.48, 0.65, { fontSize: 10, color: theme.muted, valign: "top" });
      slide.addShape(pptx.ShapeType.roundRect, { x: x + 0.24, y: 5.15, w: w - 0.48, h: 0.12, rectRadius: 0.05, line: { color: theme.secondary, transparency: 100 }, fill: { color: theme.secondary } });
      slide.addShape(pptx.ShapeType.roundRect, { x: x + 0.24, y: 5.15, w: (w - 0.48) * (0.58 + (index % 4) * 0.1), h: 0.12, rectRadius: 0.05, line: { color: theme.accent, transparency: 100 }, fill: { color: theme.accent } });
    });
    return;
  }

  if (layout === "timeline") {
    const milestones = items.slice(0, 5);
    slide.addShape(pptx.ShapeType.line, { x: 1.1, y: 4.0, w: 11.1, h: 0, line: { color: theme.accent, width: 2.25, endArrowType: "triangle" } });
    const gap = 11.1 / Math.max(milestones.length - 1, 1);
    milestones.forEach((item, index) => {
      const x = milestones.length === 1 ? 6.45 : 1.1 + index * gap;
      slide.addShape(pptx.ShapeType.ellipse, { x: x - 0.1, y: 3.9, w: 0.2, h: 0.2, line: { color: theme.accent, width: 2 }, fill: { color: theme.background } });
      const above = index % 2 === 0;
      addText(item.label, x - 0.92, above ? 2.25 : 4.45, 1.84, 0.5, { fontSize: 12, bold: true, align: "center" });
      addText(item.detail || "", x - 0.92, above ? 2.82 : 5.0, 1.84, 0.75, { fontSize: 9, color: theme.muted, align: "center", valign: "top" });
    });
    return;
  }

  const points = (items.length ? items.map((item) => item.label) : bullets).slice(0, 6);
  points.forEach((point, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = col ? 6.85 : 0.85;
    const y = 2.05 + row * 1.12;
    addCard(x, y, 5.62, 0.9);
    slide.addShape(pptx.ShapeType.ellipse, { x: x + 0.22, y: y + 0.31, w: 0.22, h: 0.22, line: { color: theme.accent, transparency: 100 }, fill: { color: theme.accent } });
    addText(point, x + 0.62, y + 0.18, 4.72, 0.55, { fontSize: 13 });
  });
}

export default function PptGeneratorPage() {
  const { user } = useAuth();
  const [mode, setMode] = useState("agent");
  const [prompt, setPrompt] = useState("");
  const [audience, setAudience] = useState("Investors");
  const [slideCount, setSlideCount] = useState(7);
  const [theme, setTheme] = useState("midnight");
  const [sourceFile, setSourceFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [slides, setSlides] = useState([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [deckTitle, setDeckTitle] = useState("");
  const [presentationId, setPresentationId] = useState("");
  const [busy, setBusy] = useState(false);
  const [rewritingSlide, setRewritingSlide] = useState(-1);
  const [saveStatus, setSaveStatus] = useState("");
  const [error, setError] = useState("");
  const revision = useRef(0);

  useEffect(() => {
    const prefill = sessionStorage.getItem("pitchmate_ppt_prefill");
    const legacyPrefill = prefill ? null : sessionStorage.getItem("pitchmate-quick-prompt");
    const savedPrefill = prefill || legacyPrefill;
    if (!savedPrefill) return;

    try {
      const settings = JSON.parse(savedPrefill);
      if (!settings || typeof settings !== "object" || Array.isArray(settings)) {
        throw new Error("Presentation settings must be an object.");
      }
      if (typeof settings.topic === "string") setPrompt(settings.topic);
      if (modes.some((item) => item.id === settings.mode)) setMode(settings.mode);
      if (slideCounts.includes(settings.slideCount)) setSlideCount(settings.slideCount);
    } catch (prefillError) {
      console.error("Could not read saved presentation settings:", prefillError);
    } finally {
      sessionStorage.removeItem("pitchmate_ppt_prefill");
      sessionStorage.removeItem("pitchmate-quick-prompt");
    }
  }, []);

  const selectedTheme = themes.find((item) => item.id === theme) || themes[0];
  const activeMode = modes.find((item) => item.id === mode) || modes[0];

  async function handleSourceFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const isText = file.type.startsWith("text/") || file.name.toLowerCase().endsWith(".txt");
    if (!isPdf && !isText) {
      setFileError("Choose a PDF or TXT file.");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setFileError("Please choose a file smaller than 12 MB.");
      return;
    }
    setFileError("");
    setSourceFile(file);
    if (isText) {
      try {
        const extractedText = await file.text();
        setPrompt((current) => `${current}${current.trim() ? "\n\n" : ""}Source notes (${file.name}):\n${extractedText}`);
      } catch (readError) {
        console.error("Could not read uploaded text notes:", readError);
        setFileError("The text file could not be read.");
        setSourceFile(null);
      }
    }
  }

  async function generateDeck(event) {
    event.preventDefault();
    if (!prompt.trim()) {
      setError("Describe a topic or add some notes before generating.");
      return;
    }
    setBusy(true);
    setError("");
    setSlides([]);
    setPresentationId("");
    setSaveStatus("");
    try {
      const isPdf = sourceFile && (sourceFile.type === "application/pdf" || sourceFile.name.toLowerCase().endsWith(".pdf"));
      const pdfBase64 = isPdf ? await toBase64(sourceFile) : undefined;
      const response = await fetch("/api/generate-ppt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: prompt,
          audience,
          mode: `${mode}: ${activeMode.guidance}`,
          slideCount,
          theme: selectedTheme.name,
          pdfBase64,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(getApiErrorMessage(data.error, "Presentation generation failed. Please try again."));
      if (!data.title || !Array.isArray(data.slides) || !data.slides.length) {
        throw new Error("The generated presentation was incomplete. Please try again.");
      }
      const saved = await addDoc(collection(db, "users", user.uid, "presentations"), {
        title: data.title,
        topic: prompt,
        audience,
        mode,
        theme,
        slides: data.slides,
        createdAt: serverTimestamp(),
      });
      setDeckTitle(data.title);
      setSlides(data.slides);
      setActiveSlide(0);
      setPresentationId(saved.id);
      setSaveStatus("All changes saved");
      revision.current = 0;
    } catch (generationError) {
      console.error("Presentation generation failed:", generationError);
      setError(generationError.message || "Presentation generation failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function markEdited() {
    revision.current += 1;
    setSaveStatus("Saving changes…");
  }

  function updateSlide(index, field, value) {
    setSlides((previous) => previous.map((slide, slideIndex) => slideIndex === index ? { ...slide, [field]: value } : slide));
    markEdited();
  }

  function updateBullet(slideIndex, bulletIndex, value) {
    setSlides((previous) => previous.map((slide, index) => {
      if (index !== slideIndex) return slide;
      const bullets = slide.bullets.map((bullet, bulletIndexInSlide) => bulletIndexInSlide === bulletIndex ? value : bullet);
      const items = Array.isArray(slide.items)
        ? slide.items.map((item, itemIndex) => itemIndex === bulletIndex ? { ...item, label: value } : item)
        : slide.items;
      const leftItems = Array.isArray(slide.leftItems) ? [...slide.leftItems] : [];
      const rightItems = Array.isArray(slide.rightItems) ? [...slide.rightItems] : [];
      if (slide.layout === "comparison") {
        if (bulletIndex < leftItems.length) leftItems[bulletIndex] = value;
        else if (rightItems[bulletIndex - leftItems.length] !== undefined) rightItems[bulletIndex - leftItems.length] = value;
      }
      return { ...slide, bullets, items, leftItems, rightItems };
    }));
    markEdited();
  }

  function addBullet(slideIndex) {
    setSlides((previous) => previous.map((slide, index) => {
      if (index !== slideIndex) return slide;
      const items = Array.isArray(slide.items) ? [...slide.items, { label: "New point", detail: "", value: "" }] : slide.items;
      const rightItems = slide.layout === "comparison" ? [...(slide.rightItems || []), "New point"] : slide.rightItems;
      return { ...slide, bullets: [...slide.bullets, "New point"], items, rightItems };
    }));
    markEdited();
  }

  function removeBullet(slideIndex, bulletIndex) {
    setSlides((previous) => previous.map((slide, index) => {
      if (index !== slideIndex) return slide;
      const items = Array.isArray(slide.items) ? slide.items.filter((_, itemIndex) => itemIndex !== bulletIndex) : slide.items;
      const leftItems = Array.isArray(slide.leftItems) ? [...slide.leftItems] : [];
      const rightItems = Array.isArray(slide.rightItems) ? [...slide.rightItems] : [];
      if (slide.layout === "comparison") {
        if (bulletIndex < leftItems.length) leftItems.splice(bulletIndex, 1);
        else rightItems.splice(bulletIndex - leftItems.length, 1);
      }
      return {
        ...slide,
        bullets: slide.bullets.filter((_, bullet) => bullet !== bulletIndex),
        items,
        leftItems,
        rightItems,
      };
    }));
    markEdited();
  }

  const persistDeck = useCallback(async () => {
    if (!presentationId || !user) return;
    const savedRevision = revision.current;
    try {
      await updateDoc(doc(db, "users", user.uid, "presentations", presentationId), {
        title: deckTitle,
        slides,
        theme,
        audience,
        updatedAt: serverTimestamp(),
      });
      if (revision.current === savedRevision) setSaveStatus("All changes saved");
      return true;
    } catch (saveError) {
      console.error("Could not save presentation changes:", saveError);
      setSaveStatus("Save failed — retry");
      return false;
    }
  }, [audience, deckTitle, presentationId, slides, theme, user]);

  useEffect(() => {
    if (!presentationId || !user || !saveStatus.startsWith("Saving")) return undefined;
    const timer = window.setTimeout(() => {
      persistDeck();
    }, 850);
    return () => window.clearTimeout(timer);
  }, [persistDeck, presentationId, saveStatus, user]);

  async function rewriteSlide(index) {
    setRewritingSlide(index);
    setError("");
    try {
      const response = await fetch("/api/rewrite-slide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slide: slides[index], topic: prompt, audience, theme: selectedTheme.name }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(getApiErrorMessage(data.error, "AI slide rewrite failed. Please try again."));
      setSlides((previous) => previous.map((slide, slideIndex) => slideIndex === index ? data : slide));
      markEdited();
    } catch (rewriteError) {
      console.error("Could not rewrite slide:", rewriteError);
      setError(rewriteError.message || "AI slide rewrite failed. Please try again.");
    } finally {
      setRewritingSlide(-1);
    }
  }

  async function exportDeck() {
    if (saveStatus.startsWith("Saving") && !(await persistDeck())) {
      setError("Your changes could not be saved, so the deck was not exported.");
      return;
    }
    try {
      const { default: PptxGenJS } = await import("pptxgenjs");
      const pptx = new PptxGenJS();
      pptx.layout = "LAYOUT_WIDE";
      pptx.author = "PitchMate AI";
      pptx.subject = prompt;
      pptx.title = deckTitle;
      pptx.theme = { headFontFace: selectedTheme.font, bodyFontFace: "Aptos", lang: "en-US" };
      slides.forEach((content, index) => {
        const slide = pptx.addSlide();
        slide.background = { color: selectedTheme.background };
        addPptLayout(pptx, slide, content, selectedTheme);
        slide.addShape(pptx.ShapeType.line, { x: 0.8, y: 7.05, w: 11.7, h: 0, line: { color: selectedTheme.accent, width: 1.5 } });
        slide.addText(`${deckTitle}  ·  ${index + 1}`, { x: 0.85, y: 7.1, w: 11, h: 0.2, fontSize: 8, color: selectedTheme.muted });
        if (content.speakerNotes) slide.addNotes(content.speakerNotes);
      });
      await pptx.writeFile({ fileName: `${(deckTitle || "pitchmate-presentation").replace(/[<>:"/\\|?*]+/g, "-")}.pptx` });
    } catch (exportError) {
      console.error("Could not export PowerPoint:", exportError);
      setError("PowerPoint export failed. Please try again.");
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-9">
        <section className="relative overflow-hidden pt-2 text-center">
          <div className="pointer-events-none absolute left-1/2 top-[-7rem] h-72 w-[36rem] -translate-x-1/2 rounded-full bg-indigo-600/15 blur-3xl" />
          <p className="relative text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">PitchMate AI · Presentation studio</p>
          <h1 className="relative mx-auto mt-4 max-w-4xl text-3xl font-bold tracking-tight sm:text-5xl">
            AI Presentation Maker for{" "}
            <span className="relative inline-block bg-gradient-to-r from-indigo-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
              Ready-to-Show Slides
              <span className="absolute -bottom-2 left-0 h-1 w-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 shadow-[0_0_20px_rgba(139,92,246,0.65)]" />
            </span>
          </h1>
          <p className="relative mx-auto mt-6 max-w-2xl text-sm leading-6 text-zinc-400 sm:text-base">
            From a sharp idea to a presentation-ready story. Create, refine, and export your next great deck in one focused workspace.
          </p>
        </section>

        <form onSubmit={generateDeck} className="glass-surface mx-auto max-w-5xl rounded-3xl bg-white/[0.045] p-3 shadow-[0_20px_80px_rgba(0,0,0,0.35)] sm:p-5">
          <div className="flex gap-1 overflow-x-auto border-b border-white/[0.08] pb-3">
            {modes.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" onClick={() => setMode(id)} className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition sm:px-4 ${mode === id ? "bg-indigo-500/15 text-indigo-200 ring-1 ring-inset ring-indigo-400/20" : "text-zinc-500 hover:bg-white/5 hover:text-zinc-200"}`}>
                <Icon className="h-3.5 w-3.5" />{label}
              </button>
            ))}
          </div>
          <label className="block">
            <span className="sr-only">Describe your topic or idea, or paste your notes</span>
            <textarea required rows={5} value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Describe your topic or idea, or upload your files..." className="mt-4 w-full resize-y bg-transparent px-2 py-2 text-base leading-7 text-white outline-none placeholder:text-zinc-600 sm:min-h-36 sm:text-lg" />
          </label>
          <div className="mt-3 flex flex-col gap-3 border-t border-white/[0.08] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2 text-xs text-zinc-400">
                Slides
                <select value={slideCount} onChange={(event) => setSlideCount(Number(event.target.value))} className="bg-transparent font-medium text-white outline-none">
                  {slideCounts.map((count) => <option key={count} value={count} className="bg-zinc-900">{count} slides</option>)}
                </select>
              </label>
              <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2 text-xs text-zinc-400">
                Audience
                <select value={audience} onChange={(event) => setAudience(event.target.value)} className="bg-transparent font-medium text-white outline-none">
                  {audiences.map((item) => <option key={item} value={item} className="bg-zinc-900">{item}</option>)}
                </select>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2 text-xs text-zinc-300 transition hover:border-indigo-400/30 hover:text-white">
                <FileText className="h-3.5 w-3.5 text-indigo-300" />
                {sourceFile ? sourceFile.name : "From PDF / File"}
                <input type="file" accept=".pdf,.txt,application/pdf,text/plain" className="sr-only" onChange={handleSourceFile} />
              </label>
            </div>
            <button disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold shadow-[0_0_25px_rgba(99,102,241,0.22)] transition hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-60">
              {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {busy ? "Creating your deck..." : "Generate Presentation"} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          {(fileError || error) && <p role="alert" className="px-2 pt-3 text-left text-sm text-rose-300">{fileError || error}</p>}
        </form>

        <section aria-label="Presentation themes">
          <div className="mb-3 flex items-end justify-between">
            <div><h2 className="text-sm font-semibold">Choose your visual direction</h2><p className="mt-1 text-xs text-zinc-500">Select a theme now or change it while editing.</p></div>
            <span className="text-xs text-zinc-500">{themes.length} studio themes</span>
          </div>
          <div className="flex snap-x gap-3 overflow-x-auto pb-2">
            {themes.map((item) => (
              <button key={item.id} type="button" onClick={() => { setTheme(item.id); if (presentationId) markEdited(); }} aria-pressed={theme === item.id} className={`glass-surface w-52 shrink-0 snap-start rounded-2xl p-2 text-left transition ${theme === item.id ? "border-indigo-400/60 bg-indigo-500/[0.07]" : "bg-white/[0.025]"}`}>
                <div className="relative aspect-video overflow-hidden rounded-xl border border-white/10 p-3" style={{ backgroundColor: `#${item.background}` }}>
                  <div className="h-1 w-8 rounded" style={{ backgroundColor: `#${item.accent}` }} />
                  <p className="mt-3 truncate text-[10px] font-bold" style={{ color: `#${item.text}`, fontFamily: item.font }}>{item.name}</p>
                  <p className="mt-1 text-[7px]" style={{ color: `#${item.muted}` }}>A considered story, beautifully told.</p>
                  <div className="mt-2 space-y-1"><div className="h-1 w-4/5 rounded" style={{ backgroundColor: `#${item.accent}88` }} /><div className="h-1 w-3/5 rounded" style={{ backgroundColor: `#${item.secondary}` }} /></div>
                  {theme === item.id && <span className="absolute right-2 top-2 rounded-full bg-indigo-500 p-1 text-white"><Check className="h-3 w-3" /></span>}
                </div>
                <span className="mt-2 block px-1 text-xs font-medium text-zinc-300">{item.name}</span>
              </button>
            ))}
          </div>
        </section>

        {!slides.length ? (
          <section className="space-y-7 pb-5">
            <div className="grid gap-3 md:grid-cols-3">
              {[
                ["01", "Input content", "Describe the idea, choose an audience, or import notes."],
                ["02", "Generate & customize", "Review the outline and tune every slide in the live editor."],
                ["03", "Export .PPTX", "Download an editable PowerPoint, ready to share or present."],
              ].map(([number, title, description], index) => (
                <article key={number} className="glass-surface relative rounded-2xl p-5">
                  {index < 2 && <ArrowRight className="absolute right-4 top-6 hidden h-4 w-4 text-zinc-700 md:block" />}
                  <span className="text-xs font-semibold tracking-widest text-indigo-300">{number} / 03</span>
                  <h3 className="mt-3 text-sm font-semibold">{title}</h3>
                  <p className="mt-1 text-xs leading-5 text-zinc-500">{description}</p>
                </article>
              ))}
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <article className="glass-surface flex gap-4 rounded-2xl p-5">
                <WandSparkles className="h-5 w-5 shrink-0 text-violet-300" />
                <div><h3 className="text-sm font-semibold">Practical AI tools</h3><p className="mt-1 text-xs leading-5 text-zinc-500">Audience-aware storytelling, source-note extraction, speaker notes, and polished themes—all in your browser workspace.</p></div>
              </article>
              <article className="glass-surface flex gap-4 rounded-2xl p-5">
                <MessageSquareText className="h-5 w-5 shrink-0 text-indigo-300" />
                <div><h3 className="text-sm font-semibold">Conversational slide rewriting</h3><p className="mt-1 text-xs leading-5 text-zinc-500">Ask AI to refine one slide at a time, then edit the words yourself before exporting.</p></div>
              </article>
            </div>
          </section>
        ) : (
          <section className="space-y-4 pb-8">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">Your presentation</p>
                <input value={deckTitle} onChange={(event) => { setDeckTitle(event.target.value); markEdited(); }} className="mt-1 w-full max-w-2xl border-0 bg-transparent p-0 text-xl font-semibold text-white outline-none focus:ring-0 sm:text-2xl" aria-label="Deck title" />
                <p className="mt-1 text-xs text-zinc-500">{slides.length} slides · {selectedTheme.name} · {saveStatus || "Saved to your workspace"}</p>
              </div>
              <div className="flex gap-2">
                {saveStatus === "Save failed — retry" && <button type="button" onClick={persistDeck} className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 px-3 py-2.5 text-xs font-semibold text-rose-200"><Save className="h-4 w-4" /> Retry save</button>}
                <button type="button" onClick={exportDeck} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold hover:bg-indigo-500"><Download className="h-4 w-4" /> Download .pptx</button>
              </div>
            </div>
            {error && <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}
            <div className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
              <aside className="glass-surface flex gap-2 overflow-x-auto rounded-2xl p-3 lg:block lg:max-h-[760px] lg:space-y-2 lg:overflow-y-auto">
                {slides.map((slide, index) => (
                  <button key={index} type="button" onClick={() => setActiveSlide(index)} aria-pressed={activeSlide === index} className={`w-36 shrink-0 rounded-xl border p-2 text-left transition lg:w-full ${activeSlide === index ? "border-indigo-400/50 bg-indigo-500/10" : "border-transparent hover:bg-zinc-800/70"}`}>
                    <div className="aspect-video overflow-hidden rounded-md p-2" style={{ backgroundColor: `#${selectedTheme.background}` }}>
                      <p className="line-clamp-2 text-[8px] font-bold leading-tight" style={{ color: `#${selectedTheme.text}` }}>{slide.title}</p>
                      <div className="mt-1.5 space-y-1">{slide.bullets?.slice(0, 3).map((bullet, bulletIndex) => <p key={bulletIndex} className="truncate text-[6px]" style={{ color: `#${selectedTheme.muted}` }}>• {bullet}</p>)}</div>
                    </div>
                    <span className="mt-1.5 block truncate text-[11px] text-zinc-400">Slide {index + 1} · {slide.title}</span>
                  </button>
                ))}
              </aside>

              {slides[activeSlide] && (
                <div className="min-w-0 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs font-medium text-zinc-500">
                      Slide {activeSlide + 1} of {slides.length} <span className="px-1">·</span> 16:9 canvas
                      <span className="ml-2 rounded-full border border-white/10 px-2 py-1 text-[10px] uppercase tracking-wide text-zinc-400">
                        {(slides[activeSlide].layout || "bullets").replace("pillars", "diagram")}
                      </span>
                    </p>
                    <button type="button" onClick={() => rewriteSlide(activeSlide)} disabled={rewritingSlide === activeSlide} className="inline-flex items-center gap-2 rounded-lg border border-violet-400/20 bg-violet-500/10 px-3 py-2 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/15 disabled:opacity-50">
                      {rewritingSlide === activeSlide ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <WandSparkles className="h-3.5 w-3.5" />}
                      {rewritingSlide === activeSlide ? "Rewriting slide..." : "AI Rewrite Slide"}
                    </button>
                  </div>
                  <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 shadow-[0_25px_80px_rgba(0,0,0,0.45)]" style={{ backgroundColor: `#${selectedTheme.background}` }}>
                    <div className="absolute -right-10 -top-20 h-56 w-56 rounded-full opacity-20 blur-3xl" style={{ backgroundColor: `#${selectedTheme.secondary}` }} />
                    <div className="relative flex h-full flex-col p-[5%]">
                      {(slides[activeSlide].layout || "bullets") === "title" ? (
                        <div className="flex min-h-0 flex-1 items-center gap-[5%]">
                          <div className="min-w-0 flex-1">
                            <div className="mb-[5%] h-1 w-14 rounded-full" style={{ backgroundColor: `#${selectedTheme.accent}` }} />
                            <input value={slides[activeSlide].title} onChange={(event) => updateSlide(activeSlide, "title", event.target.value)} aria-label="Edit slide title" className="w-full border-0 bg-transparent p-0 text-[clamp(1rem,3.3vw,2.8rem)] font-bold leading-tight outline-none placeholder:opacity-50 focus:ring-0" style={{ color: `#${selectedTheme.text}`, fontFamily: selectedTheme.font }} />
                            <input value={slides[activeSlide].subtitle || ""} onChange={(event) => updateSlide(activeSlide, "subtitle", event.target.value)} aria-label="Edit slide subtitle" placeholder="Add a subtitle" className="mt-[5%] w-full border-0 bg-transparent p-0 text-[clamp(0.58rem,1.4vw,1.1rem)] leading-relaxed outline-none placeholder:opacity-40 focus:ring-0" style={{ color: `#${selectedTheme.muted}` }} />
                            <p className="mt-[9%] text-[clamp(0.4rem,0.8vw,0.68rem)] font-semibold uppercase tracking-[0.2em]" style={{ color: `#${selectedTheme.accent}` }}>A considered story, beautifully told</p>
                          </div>
                          <div className="aspect-square w-[38%] max-w-[18rem] shrink-0"><HeroIllustration slide={slides[activeSlide]} theme={selectedTheme} /></div>
                        </div>
                      ) : (
                        <>
                          <div className="mb-[2%] h-1 w-12 shrink-0 rounded-full" style={{ backgroundColor: `#${selectedTheme.accent}` }} />
                          <input value={slides[activeSlide].title} onChange={(event) => updateSlide(activeSlide, "title", event.target.value)} aria-label="Edit slide title" className="w-full shrink-0 border-0 bg-transparent p-0 text-[clamp(0.8rem,2.4vw,2rem)] font-bold leading-tight outline-none placeholder:opacity-50 focus:ring-0" style={{ color: `#${selectedTheme.text}`, fontFamily: selectedTheme.font }} />
                          <input value={slides[activeSlide].subtitle || ""} onChange={(event) => updateSlide(activeSlide, "subtitle", event.target.value)} aria-label="Edit slide subtitle" placeholder="Add a subtitle" className="mt-[1%] w-full shrink-0 border-0 bg-transparent p-0 text-[clamp(0.45rem,1vw,0.82rem)] outline-none placeholder:opacity-40 focus:ring-0" style={{ color: `#${selectedTheme.muted}` }} />
                          <div className="mt-[3%] min-h-0 flex-1"><SlideArtwork slide={slides[activeSlide]} theme={selectedTheme} /></div>
                        </>
                      )}
                      <div className="mt-[2%] flex justify-between border-t pt-[1.5%] text-[clamp(0.45rem,0.9vw,0.7rem)]" style={{ color: `#${selectedTheme.muted}`, borderColor: `#${selectedTheme.accent}55` }}><span>{deckTitle}</span><span>{String(activeSlide + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span></div>
                    </div>
                  </div>
                  {slides[activeSlide].bullets?.length > 0 && (
                    <div className="glass-surface rounded-xl p-4">
                      <p className="mb-3 text-xs font-semibold text-zinc-400">Slide content</p>
                      <div className="space-y-2">
                        {slides[activeSlide].bullets.map((bullet, bulletIndex) => (
                          <div key={bulletIndex} className="flex items-start gap-2">
                            <span className="pt-1 text-sm" style={{ color: `#${selectedTheme.accent}` }}>•</span>
                            <textarea rows={2} value={bullet} onChange={(event) => updateBullet(activeSlide, bulletIndex, event.target.value)} aria-label={`Edit bullet ${bulletIndex + 1}`} className="glass-input w-full resize-y rounded-lg px-3 py-2 text-sm text-zinc-100" />
                            <button type="button" onClick={() => removeBullet(activeSlide, bulletIndex)} aria-label="Remove bullet" className="rounded p-2 text-white/40 hover:bg-white/10 hover:text-white"><Trash2 className="h-4 w-4" /></button>
                          </div>
                        ))}
                        <button type="button" onClick={() => addBullet(activeSlide)} className="inline-flex items-center gap-1 text-xs opacity-70 hover:opacity-100" style={{ color: `#${selectedTheme.accent}` }}><Plus className="h-3 w-3" /> Add bullet</button>
                      </div>
                    </div>
                  )}
                  <label className="glass-surface block rounded-xl p-4 text-xs font-medium text-zinc-400">
                    Speaker notes
                    <textarea rows={3} value={slides[activeSlide].speakerNotes || ""} onChange={(event) => updateSlide(activeSlide, "speakerNotes", event.target.value)} placeholder="Add presenter notes..." className="glass-input mt-2 w-full resize-y rounded-lg px-3 py-2 text-sm text-zinc-200" />
                  </label>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
