import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export interface ReviewResult {
  bugs: string[];
  security: string[];
  performance: string[];
  quality: string[];
  suggestedCode: string;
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

    const completion = await groq.chat.completions.create({
      model: "qwen/qwen3.6-27b",
      max_tokens: 2048,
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
- Always return valid JSON. No markdown fences, no extra text.`,
        },
        {
          role: "user",
          content: `Review the following${langHint} code:\n\n\`\`\`\n${code}\n\`\`\``,
        },
      ],
    });

    let raw = completion.choices[0]?.message?.content || "";

    // Strip all <think>...</think> blocks (handles unclosed tags too)
    raw = raw.replace(/<think>[\s\S]*?(<\/think>|$)/g, "").trim();

    // Try to parse as JSON
    let parsed: ReviewResult;
    try {
      // Handle cases where model wraps JSON in markdown fences
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found in response");
      }
    } catch {
      // Fallback: return raw text as a single quality finding
      parsed = {
        bugs: [],
        security: [],
        performance: [],
        quality: [raw.slice(0, 500)],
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
