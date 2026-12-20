import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export async function GET() {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: "GROQ_API_KEY is not set." },
        { status: 500 }
      );
    }

    const groq = new Groq({ apiKey });

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content:
            "You are a helpful assistant. Reply concisely in plain text only.",
        },
        {
          role: "user",
          content: "Say 'Hello from Groq!' in 3 words or less.",
        },
      ],
      model: "qwen/qwen3.8-27b",
      temperature: 0.5,
      max_tokens: 200,
    });

    let response = completion.choices[0]?.message?.content || "No response";

    // Strip all <think>...</think> blocks (handles unclosed tags too)
    response = response.replace(/<think>[\s\S]*?(<\/think>|$)/g, "").trim();

    return NextResponse.json({
      success: true,
      model: "qwen/qwen3.8-27b",
      response,
      usage: completion.usage,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
