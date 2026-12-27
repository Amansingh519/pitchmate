import { NextResponse } from "next/server";
import { callGroq } from "@/lib/groq";

const layouts = ["title", "flowchart", "diagram", "pillars", "comparison", "stats", "timeline", "bullets"];

function asString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function asStringList(value) {
  return Array.isArray(value) ? value.map(asString).filter(Boolean).slice(0, 6) : [];
}

function asVisualItems(value, bullets) {
  if (Array.isArray(value)) {
    const items = value
      .filter((item) => item && typeof item === "object")
      .map((item) => ({
        label: asString(item.label),
        detail: asString(item.detail),
        value: asString(item.value),
      }))
      .filter((item) => item.label)
      .slice(0, 6);
    if (items.length) return items;
  }
  return bullets.map((label) => ({ label, detail: "", value: "" })).slice(0, 6);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      topic,
      slideCount = 7,
      theme = "Midnight Executive",
      audience = "Investors",
      mode = "agent",
      pdfBase64,
    } = body || {};

    if (typeof topic !== "string" || !topic.trim()) {
      return NextResponse.json({ error: "Presentation topic is required" }, { status: 400 });
    }
    if (!Number.isInteger(slideCount) || slideCount < 1 || slideCount > 15) {
      return NextResponse.json({ error: "Slide count must be between 1 and 15" }, { status: 400 });
    }

    let sourceText = "";
    if (pdfBase64) {
      try {
        const base64Data = pdfBase64.includes(",") ? pdfBase64.split(",")[1] : pdfBase64;
        const buffer = Buffer.from(base64Data, "base64");
        const rawString = buffer.toString("latin1");
        const matches = rawString.match(/\(([^)]+)\)/g);
        if (matches) {
          sourceText = matches.map(m => m.slice(1, -1)).join(" ");
        } else {
          sourceText = rawString.replace(/[^\x20-\x7E\n]/g, " ");
        }
      } catch (pdfErr) {
        console.error("PDF parsing warning:", pdfErr);
      }
    }

    const systemPrompt = `You are an expert presentation designer and visual storyteller. Return valid JSON with this shape:
{
  "title": "string",
  "slides": [
    {
      "title": "string",
      "subtitle": "string",
      "layout": "title | flowchart | diagram | pillars | comparison | stats | timeline | bullets",
      "bullets": ["string"],
      "items": [{"label": "string", "detail": "string", "value": "string"}],
      "leftLabel": "string",
      "rightLabel": "string",
      "leftItems": ["string"],
      "rightItems": ["string"],
      "illustration": "short description of a minimal vector illustration relevant to this slide",
      "speakerNotes": "string"
    }
  ]
}
Every slide must include title, subtitle, layout, and one short speakerNotes sentence. Only include the fields needed by its layout: use items for flowchart/diagram/pillars/stats/timeline, leftLabel/rightLabel/leftItems/rightItems for comparison, and bullets for bullets. The server will derive missing display fields. Keep each slide compact.`;

    const prompt = `Create a professional presentation with exactly ${slideCount} slides about this topic or source notes:
${topic}

Presentation format: ${typeof mode === "string" ? mode : "agent"}
Target audience: ${typeof audience === "string" ? audience : "Investors"}
Visual theme: ${typeof theme === "string" ? theme : "Midnight Executive"}
${sourceText ? `Source PDF Material:\n${sourceText}` : ""}

Return a concise deck title and exactly ${slideCount} slide objects. Count the objects before responding. Use short titles and subtitles, item details of at most 8 words, and one speaker-notes sentence of at most 12 words. Use an illustration description only on the title slide.

Use "title" for slide 1. For 4 or more slides use "flowchart", "pillars" or "diagram", and "comparison" on slides 2-4. For 3 slides use "title", "flowchart", "comparison"; for 2 use "title", "flowchart". Vary "stats", "timeline", and "bullets" layouts afterward.
Use 3-4 short items for flowcharts/diagrams/pillars/stats, 2-4 points per side for comparison, 3-5 milestones for timelines, and 3-5 short bullets for bullets layouts. A title slide needs no bullets. Avoid duplicating the same copy across fields. Return valid JSON only.`;

    const data = await callGroq({
      prompt,
      systemPrompt,
      responseJson: true,
      maxTokens: Math.min(2000, 300 + slideCount * 120),
    });

    if (!Array.isArray(data?.slides)) {
      return NextResponse.json({ error: "The AI response did not contain a slide list. Please try again." }, { status: 502 });
    }

    const generatedSlides = data.slides.filter((slide) => slide && typeof slide === "object" && !Array.isArray(slide)).slice(0, slideCount);
    if (generatedSlides.length < slideCount) {
      const missingCount = slideCount - generatedSlides.length;
      const existingTitles = generatedSlides.map((slide) => asString(slide.title)).filter(Boolean);
      try {
        const completion = await callGroq({
          systemPrompt,
          responseJson: true,
          maxTokens: Math.min(1500, 200 + missingCount * 120),
          prompt: `Complete this presentation about: ${topic}
Target audience: ${audience}
Theme: ${theme}
The first generation returned ${generatedSlides.length} of the requested ${slideCount} slides. Generate exactly ${missingCount} additional slide objects in the same schema; do not include a deck title.
Already used slide titles: ${existingTitles.join(" | ") || "none"}
These are slides ${generatedSlides.length + 1} through ${slideCount}. Continue the story without repeating those titles. Return JSON only as {"slides":[...]}.`,
        });
        if (Array.isArray(completion?.slides)) {
          generatedSlides.push(...completion.slides
            .filter((slide) => slide && typeof slide === "object" && !Array.isArray(slide))
            .slice(0, missingCount));
        }
      } catch (retryErr) {
        console.error("PPT completion retry warning:", retryErr);
      }
    }

    // Fallback if AI still didn't generate enough slides, pad with placeholder slides rather than failing
    while (generatedSlides.length < slideCount) {
      const idx = generatedSlides.length + 1;
      generatedSlides.push({
        title: `Key Insight ${idx}`,
        subtitle: "Strategic analysis and breakdown",
        layout: idx === 4 ? "comparison" : "flowchart",
        bullets: ["Core focus area and strategic driver", "Key metrics and performance targets", "Actionable steps for execution"],
        items: [
          { label: "Objective", detail: "Define core priority", value: "Primary" },
          { label: "Execution", detail: "Drive initiative forward", value: "Active" },
          { label: "Impact", detail: "Deliver measurable results", value: "High" }
        ],
        speakerNotes: "Review this key strategic pillar with the team."
      });
    }

    const requiredLayouts = slideCount >= 4
      ? ["title", "flowchart", "pillars", "comparison"]
      : slideCount === 3
        ? ["title", "flowchart", "comparison"]
        : slideCount === 2
          ? ["title", "flowchart"]
          : ["title"];
    const slides = generatedSlides.map((slide, index) => {
      const bullets = asStringList(slide.bullets);
      const items = asVisualItems(slide.items, bullets);
      const layout = requiredLayouts[index] || (layouts.includes(slide.layout) ? slide.layout : "bullets");
      const splitAt = Math.ceil(bullets.length / 2);
      const leftItems = asStringList(slide.leftItems).length ? asStringList(slide.leftItems) : bullets.slice(0, splitAt);
      const rightItems = asStringList(slide.rightItems).length ? asStringList(slide.rightItems) : bullets.slice(splitAt);
      const visibleBullets = layout === "comparison"
        ? [...leftItems, ...rightItems]
        : layout === "title"
          ? []
          : items.map((item) => item.label);
      return {
        ...slide,
        title: asString(slide.title) || `Slide ${index + 1}`,
        subtitle: asString(slide.subtitle),
        layout,
        bullets: visibleBullets,
        items,
        leftLabel: asString(slide.leftLabel) || "Before",
        rightLabel: asString(slide.rightLabel) || "After",
        leftItems,
        rightItems,
        illustration: asString(slide.illustration),
        speakerNotes: asString(slide.speakerNotes),
      };
    });

    return NextResponse.json({ title: asString(data.title) || "Untitled Presentation", slides });
  } catch (error) {
    console.error("PPT Generator API Error:", error);
    return NextResponse.json({ error: error.message || "Failed to generate presentation" }, { status: 500 });
  }
}
