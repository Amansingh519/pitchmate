import { NextResponse } from "next/server";
import { callGroq } from "@/lib/groq";
import { extractText } from "unpdf";

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const jobTitle = formData.get("jobTitle") || "";
    const jobDescription = formData.get("jobDescription") || "";
    const textContent = formData.get("textContent") || "";

    let resumeText = textContent;

    if (file && typeof file === "object" && typeof file.arrayBuffer === "function") {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        const pdfData = await extractText(uint8Array, { mergePages: true });
        const extracted = pdfData?.text || "";
        if (extracted.trim()) {
          resumeText = extracted + "\n" + resumeText;
        }
      } catch (pdfErr) {
        console.error("PDF extraction error via unpdf:", pdfErr);
      }
    }

    if (!resumeText.trim() || resumeText.trim().length < 50) {
      return NextResponse.json(
        { error: "Please upload a valid text-based PDF resume (scanned images are not supported) or provide more resume text." },
        { status: 400 }
      );
    }

    console.log("Extracted PDF preview:", resumeText.slice(0, 300));

    const systemPrompt = `You are an expert ATS and resume coach. Analyze the candidate resume and return valid JSON with this exact schema:
{
  "resumeTitle": "string",
  "atsScore": number (0-100),
  "summary": "string",
  "strengths": ["string"],
  "missingSections": ["string"],
  "grammarAndClarity": "string",
  "suggestedImprovements": ["string"],
  "rewrittenBullets": ["string"]
}`;

    const prompt = `Analyze this resume independently as an expert ATS and resume coach.
${jobTitle ? `Target Job Title: ${jobTitle}` : ""}
${jobDescription ? `Job Description: ${jobDescription}` : ""}

Resume Content:
${resumeText}

Return JSON only matching the schema.`;

    const data = await callGroq({
      prompt,
      systemPrompt,
      responseJson: true,
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error("Resume Checker API Error:", error);
    return NextResponse.json({ error: error.message || "Failed to process resume check" }, { status: 500 });
  }
}
