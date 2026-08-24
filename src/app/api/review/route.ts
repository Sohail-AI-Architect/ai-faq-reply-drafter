import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export interface ReviewResult {
  bugs: string[];
  security: string[];
  performance: string[];
  quality: string[];
  suggestedCode: string;
}

async function callGroq(
  groq: Groq,
  code: string,
  langHint: string
): Promise<string> {
  const completion = await groq.chat.completions.create({
    model: "qwen/qwen3.6-27b",
    max_tokens: 4096,
    messages: [
      {
        role: "system",
        content: `You are a senior software engineer doing a focused code review. You MUST respond with valid JSON only — no markdown, no explanation outside the JSON.

The JSON must have this exact structure:
{
  "bugs": ["string array of bugs, logic errors, runtime failures — each item is one concise finding"],
  "security": ["string array of security issues — injection, auth flaws, data exposure, etc."],
  "performance": ["string array of performance issues — N+1, allocations, slow patterns, unnecessary I/O"],
  "quality": ["string array of code quality issues — naming, structure, readability, DRY, best practices"],
  "suggestedCode": "the improved/refactored version of the input code as a single string"
}

Rules:
- Be specific and actionable — no generic advice.
- Each item should be one concise sentence (under 150 chars).
- If a category has no issues, use an empty array [].
- The suggestedCode should be the best version of the input code, fixing all issues found.
- Always return valid JSON. No markdown fences, no extra text.
- Do NOT use <think> tags. Output the JSON directly.`,
      },
      {
        role: "user",
        content: `Review the following${langHint} code:\n\n\`\`\`\n${code}\n\`\`\``,
      },
    ],
  });

  return completion.choices[0]?.message?.content || "";
}

function parseReviewResponse(raw: string): ReviewResult | null {
  // Strip all <think>...</think> blocks (handles unclosed tags too)
  let cleaned = raw.replace(/<think>[\s\S]*?(<\/think>|$)/g, "").trim();

  if (!cleaned) return null;

  // Try to parse as JSON
  try {
    // Handle cases where model wraps JSON in markdown fences
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      // Validate the structure
      if (
        Array.isArray(parsed.bugs) &&
        Array.isArray(parsed.security) &&
        Array.isArray(parsed.performance) &&
        Array.isArray(parsed.quality) &&
        typeof parsed.suggestedCode === "string"
      ) {
        return parsed;
      }
    }
    throw new Error("Invalid JSON structure");
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Server configuration error. GROQ_API_KEY is not set." },
        { status: 500 }
      );
    }

    const groq = new Groq({ apiKey });

    const { code, language } = await request.json();

    if (!code || typeof code !== "string") {
      return NextResponse.json(
        { error: "Please provide code to review." },
        { status: 400 }
      );
    }

    if (code.length > 10000) {
      return NextResponse.json(
        { error: "Code must be under 10,000 characters." },
        { status: 400 }
      );
    }

    const langHint = language ? ` (${language})` : "";

    // First attempt
    let raw = await callGroq(groq, code, langHint);
    let parsed = parseReviewResponse(raw);

    // If empty or invalid, retry with a stronger hint
    if (!parsed || (!parsed.bugs.length && !parsed.security.length && !parsed.performance.length && !parsed.quality.length && !parsed.suggestedCode)) {
      console.warn("[Review] First attempt returned empty/invalid, retrying...");
      raw = await callGroq(groq, code, langHint);
      parsed = parseReviewResponse(raw);
    }

    // If still no valid response, return fallback
    if (!parsed) {
      parsed = {
        bugs: [],
        security: [],
        performance: [],
        quality: ["Unable to generate structured review. Please try again."],
        suggestedCode: "",
      };
    }

    return NextResponse.json(parsed);
  } catch (err: unknown) {
    console.error("Review error:", err);

    const message =
      err instanceof Error ? err.message : "Unknown error occurred";

    if (message.includes("API key") || message.includes("authentication")) {
      return NextResponse.json(
        { error: "Server configuration error. Please check the API key." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: `Review failed: ${message}` },
      { status: 500 }
    );
  }
}
