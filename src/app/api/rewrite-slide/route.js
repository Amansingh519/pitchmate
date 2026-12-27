import { NextResponse } from "next/server";
import { callGroq } from "@/lib/groq";

export async function POST(request) {
  try {
    const body = await request.json();
    const { slide, topic, audience, theme } = body || {};

    if (!slide || typeof slide !== "object" || typeof slide.title !== "string" || !Array.isArray(slide.bullets)) {
      return NextResponse.json({ error: "A slide with a title and bullet list is required" }, { status: 400 });
    }

    const systemPrompt = `You are a professional presentation designer. Rewrite the slide and return valid JSON matching this exact schema:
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
  "illustration": "short description of a minimal vector illustration relevant to the slide",
  "speakerNotes": "string"
}`;

    const prompt = `Rewrite this single presentation slide to make it clearer, more engaging, and appropriate for ${audience || "a general audience"}.
Presentation context: ${topic || "Not specified"}
Visual style: ${theme || "Midnight Executive"}
Current slide: ${JSON.stringify(slide)}
Keep the same central idea and the current layout (${slide.layout || "bullets"}). Return concise layout-appropriate visual items, 3-5 concise bullets, a relevant illustration description, and useful presenter notes. Return JSON only.`;

    const data = await callGroq({
      prompt,
      systemPrompt,
      responseJson: true,
    });

    const bullets = Array.isArray(data.bullets) ? data.bullets : slide.bullets;
    const splitAt = Math.ceil(bullets.length / 2);
    const leftItems = Array.isArray(data.leftItems) ? data.leftItems : bullets.slice(0, splitAt);
    const rightItems = Array.isArray(data.rightItems) ? data.rightItems : bullets.slice(splitAt);

    return NextResponse.json({
      ...data,
      bullets,
      layout: slide.layout || data.layout || "bullets",
      items: Array.isArray(data.items) ? data.items : bullets.map((label) => ({ label, detail: "", value: "" })),
      leftLabel: data.leftLabel || slide.leftLabel || "Before",
      rightLabel: data.rightLabel || slide.rightLabel || "After",
      leftItems,
      rightItems,
      illustration: data.illustration || slide.illustration || "",
    });
  } catch (error) {
    console.error("Slide rewrite API Error:", error);
    return NextResponse.json({ error: error.message || "Failed to rewrite slide" }, { status: 500 });
  }
}
