import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import { findRelevantFAQs } from "@/lib/faq-data";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(request: Request) {
  try {
    const { question } = await request.json();

    if (!question || typeof question !== "string") {
      return NextResponse.json(
        { error: "Please enter a customer question." },
        { status: 400 }
      );
    }

    if (question.trim().length < 5) {
      return NextResponse.json(
        { error: "Question must be at least 5 characters." },
        { status: 400 }
      );
    }

    if (question.length > 2000) {
      return NextResponse.json(
        { error: "Question must be under 2,000 characters." },
        { status: 400 }
      );
    }

    // Find relevant FAQ entries
    const relevantFAQs = findRelevantFAQs(question);

    if (relevantFAQs.length === 0) {
      return NextResponse.json({
        draft: `Thank you for reaching out! We received your question and a member of our support team will get back to you within 24 hours. In the meantime, you can check our help center at help.company.com for common answers.`,
        faqsUsed: 0,
      });
    }

    // Build context from FAQ entries
    const faqContext = relevantFAQs
      .map(
        (faq, i) =>
          `FAQ ${i + 1} [${faq.category}]:\nQ: ${faq.question}\nA: ${faq.answer}`
      )
      .join("\n\n");

    const completion = await groq.chat.completions.create({
      model: "qwen/qwen3.6-27b",
      max_tokens: 2048,
      messages: [
        {
          role: "system",
          content: `You are a professional customer support agent. Draft a helpful, friendly, and concise reply to the customer's question using the FAQ information provided below.

Rules:
- Be warm and professional, never robotic.
- Use the FAQ answers as the source of truth — don't make up information.
- Keep the reply under 150 words.
- Start with a greeting, address their specific concern, provide the answer, and end with a helpful closing.
- If multiple FAQ entries are relevant, combine them naturally into one cohesive reply.
- Do NOT use markdown formatting. Write in plain text suitable for an email or chat message.

FAQ Reference:
${faqContext}`,
        },
        {
          role: "user",
          content: `Customer question: "${question}"\n\nDraft a support reply:`,
        },
      ],
    });

    let draft = completion.choices[0]?.message?.content || "";
    console.log("[draft-reply] Raw AI response length:", draft.length);
    console.log("[draft-reply] Raw AI response preview:", draft.slice(0, 200));

    // Strip all <think>...</think> blocks (handles unclosed tags too)
    draft = draft.replace(/<think>[\s\S]*?(<\/think>|$)/g, "").trim();
    console.log("[draft-reply] After stripping, length:", draft.length);
    console.log("[draft-reply] Draft preview:", draft.slice(0, 200));

    // If the model only returned think tags with no reply content
    if (!draft) {
      draft = "Thank you for reaching out! We've received your question and a support team member will follow up shortly. In the meantime, please check our help center at help.company.com for quick answers to common questions.";
    }

    return NextResponse.json({
      draft,
      faqsUsed: relevantFAQs.length,
      categories: Array.from(new Set(relevantFAQs.map((f) => f.category))),
    });
  } catch (err: unknown) {
    console.error("Draft error:", err);

    const message =
      err instanceof Error ? err.message : "Unknown error occurred";

    if (message.includes("API key") || message.includes("authentication")) {
      return NextResponse.json(
        { error: "Server configuration error. Please check the API key." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: `Draft failed: ${message}` },
      { status: 500 }
    );
  }
}
