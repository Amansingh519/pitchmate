import { NextResponse } from "next/server";

export async function callGroq({ prompt, systemPrompt, responseJson = true, maxTokens }) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not configured on server");
  }

  const messages = [];
  if (systemPrompt) {
    messages.push({ role: "system", content: systemPrompt });
  }
  messages.push({ role: "user", content: prompt });

  const payload = {
    model: "qwen/qwen3.8-27b",
    messages,
    temperature: 0.3,
  };

  if (Number.isInteger(maxTokens) && maxTokens > 0) {
    payload.max_tokens = maxTokens;
  }

  if (responseJson) {
    payload.response_format = { type: "json_object" };
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Groq API error response:", errorText);
    throw new Error(`Groq API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  let content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("No response received from Groq");
  }

  if (responseJson) {
    // Strip markdown code fences if present
    content = content.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/, "");
    try {
      return JSON.parse(content);
    } catch (parseError) {
      console.error("Failed to parse JSON from Groq response:", content);
      throw new Error("Failed to parse JSON response from AI");
    }
  }

  return content;
}
