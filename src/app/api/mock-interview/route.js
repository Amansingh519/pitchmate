import { NextResponse } from "next/server";
import { callGroq } from "@/lib/groq";

export async function POST(request) {
  try {
    const body = await request.json();
    const { role, experienceLevel, action, question, candidateAnswer } = body || {};

    if (typeof role !== "string" || !role.trim()) {
      return NextResponse.json({ error: "A target role is required" }, { status: 400 });
    }

    const level = typeof experienceLevel === "string" ? experienceLevel : "mid-level";

    if (action === "evaluate") {
      if (!question || !candidateAnswer) {
        return NextResponse.json({ error: "Question and candidate answer are required for evaluation" }, { status: 400 });
      }

      const systemPrompt = `You are an expert technical and executive interviewer. Evaluate the candidate's answer and return valid JSON matching this exact schema:
{
  "score": number (0-10),
  "strengths": ["string"],
  "improvements": ["string"],
  "sampleBetterAnswer": "string"
}`;

      const prompt = `Evaluate this mock interview answer for a ${level} ${role} position.
Question: ${question}
Candidate Answer: ${candidateAnswer}

Return a score from 0 to 10, two strengths, two actionable improvements, and a concise sample better answer. Return JSON only.`;

      const evaluation = await callGroq({
        prompt,
        systemPrompt,
        responseJson: true,
      });

      return NextResponse.json({ success: true, evaluation });
    }

    // Default: Generate 5 distinct interview questions
    const systemPrompt = `You are an expert technical and executive interviewer. Generate 5 distinct interview questions for the specified role and level. Return valid JSON matching this exact schema:
{
  "questions": [
    {
      "id": "q1",
      "question": "string",
      "category": "Technical" | "System Design" | "Behavioral" | "Project",
      "difficulty": "Easy" | "Medium" | "Hard"
    }
  ]
}`;

    const prompt = `Generate exactly 5 distinct interview questions for a ${level} ${role} position.
Include a mix of categories (Technical, System Design, Behavioral, Project) and difficulties (Easy, Medium, Hard). Return JSON only.`;

    const data = await callGroq({
      prompt,
      systemPrompt,
      responseJson: true,
    });

    if (!Array.isArray(data.questions) || data.questions.length === 0) {
      return NextResponse.json({ error: "Failed to generate interview questions" }, { status: 502 });
    }

    return NextResponse.json({ questions: data.questions });
  } catch (error) {
    console.error("Mock Interview API Error:", error);
    return NextResponse.json({ error: error.message || "Failed to process interview" }, { status: 500 });
  }
}
