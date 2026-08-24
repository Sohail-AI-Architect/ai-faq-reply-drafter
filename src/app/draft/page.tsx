"use client";

import { useState, useRef } from "react";
import {
  Send,
  Bot,
  Copy,
  Check,
  Loader2,
  AlertCircle,
  MessageSquare,
  Zap,
  BookOpen,
  ArrowRight,
  RotateCcw,
} from "lucide-react";

const SAMPLE_QUESTIONS = [
  "I was charged twice for my subscription",
  "How do I reset my password?",
  "My package arrived damaged",
  "Can I upgrade my plan mid-cycle?",
];

export default function DraftPage() {
  const [question, setQuestion] = useState("");
  const [draft, setDraft] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [faqsUsed, setFaqsUsed] = useState(0);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmed = question.trim();
    if (!trimmed) {
      setError("Enter a customer question first.");
      return;
    }

    setIsLoading(true);
    setError("");
    setDraft("");
    setFaqsUsed(0);

    try {
      const res = await fetch("/api/draft-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setDraft(data.draft);
      setFaqsUsed(data.faqsUsed || 0);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(draft);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setQuestion("");
    setDraft("");
    setError("");
    setFaqsUsed(0);
    textareaRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
      {/* Ambient BG */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full bg-indigo-500/5 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-2xl px-4 py-12 sm:px-6">
        {/* ── Hero ── */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1 text-xs text-zinc-400 mb-5">
            <Zap className="h-3 w-3 text-indigo-400" />
            Powered by Groq + Qwen-3.6-27B
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-100 mb-3">
            FAQ Reply Drafter
          </h1>
          <p className="text-base text-zinc-400 max-w-md mx-auto">
            Paste a customer support question and get a{" "}
            <span className="text-zinc-200 font-medium">
              professional, AI-drafted reply
            </span>{" "}
            in seconds — not minutes.
          </p>
        </div>

        {/* ── Input Card ── */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm overflow-hidden mb-6">
          <div className="flex items-center gap-2 border-b border-zinc-800/80 px-5 py-3">
            <MessageSquare className="h-4 w-4 text-indigo-400" />
            <span className="text-xs font-medium text-zinc-300">
              Customer Question
            </span>
          </div>

          <form onSubmit={handleSubmit}>
            <textarea
              ref={textareaRef}
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                if (error) setError("");
              }}
              placeholder="e.g. &quot;I was charged twice for my subscription this month...&quot;"
              rows={4}
              className="w-full resize-none bg-transparent px-5 py-4 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none leading-relaxed"
              spellCheck={false}
            />

            {/* Quick Examples */}
            {!draft && !isLoading && (
              <div className="flex flex-wrap gap-2 px-5 pb-4">
                <span className="text-[11px] text-zinc-600 self-center mr-1">
                  Try:
                </span>
                {SAMPLE_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      setQuestion(q);
                      setError("");
                    }}
                    className="rounded-lg border border-zinc-800 bg-zinc-800/50 px-2.5 py-1 text-[11px] text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 transition"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="mx-5 mb-3 flex items-center gap-2 rounded-lg border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-xs text-rose-400">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {error}
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-zinc-800/80 px-5 py-3">
              <span className="font-mono text-[11px] text-zinc-600">
                {question.length.toLocaleString()} / 2,000
              </span>
              <div className="flex items-center gap-2">
                {draft && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 transition"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    New
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isLoading || !question.trim()}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 hover:shadow-indigo-500/40 hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none transition"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Drafting...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Draft Reply
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* ── Loading State ── */}
        {isLoading && (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                <Bot className="h-4 w-4 text-indigo-400 animate-pulse" />
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-200">
                  Drafting reply...
                </p>
                <p className="text-xs text-zinc-500">
                  Matching FAQ entries and generating response
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-3 w-full rounded bg-zinc-800 animate-pulse" />
              <div className="h-3 w-4/5 rounded bg-zinc-800 animate-pulse" />
              <div className="h-3 w-3/5 rounded bg-zinc-800 animate-pulse" />
            </div>
          </div>
        )}

        {/* ── Result ── */}
        {draft && !isLoading && (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm overflow-hidden">
            <div className="flex items-center justify-between border-b border-zinc-800/80 px-5 py-3">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-emerald-400" />
                <span className="text-xs font-medium text-zinc-300">
                  AI-Drafted Reply
                </span>
                {faqsUsed > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                    <BookOpen className="h-2.5 w-2.5" />
                    {faqsUsed} FAQ{faqsUsed !== 1 ? "s" : ""} used
                  </span>
                )}
              </div>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>

            <div className="px-5 py-4">
              <p className="text-sm leading-relaxed text-zinc-300 whitespace-pre-wrap">
                {draft}
              </p>
            </div>

            <div className="border-t border-zinc-800/80 px-5 py-3 flex items-center justify-between">
              <p className="text-[11px] text-zinc-600">
                Review before sending — AI drafts should be verified.
              </p>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-700 transition"
              >
                <ArrowRight className="h-3.5 w-3.5" />
                Copy to clipboard
              </button>
            </div>
          </div>
        )}

        {/* ── How It Works ── */}
        {!draft && !isLoading && (
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                icon: <MessageSquare className="h-5 w-5" />,
                title: "Paste Question",
                desc: "Enter the customer's support question",
              },
              {
                icon: <BookOpen className="h-5 w-5" />,
                title: "Match FAQs",
                desc: "AI finds the most relevant FAQ entries",
              },
              {
                icon: <Send className="h-5 w-5" />,
                title: "Get Draft",
                desc: "Receive a professional reply in seconds",
              },
            ].map((step, i) => (
              <div
                key={i}
                className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 text-center"
              >
                <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                  {step.icon}
                </div>
                <p className="text-sm font-medium text-zinc-200 mb-1">
                  {step.title}
                </p>
                <p className="text-xs text-zinc-500">{step.desc}</p>
              </div>
            ))}
          </div>
        )}

        {/* ── Footer ── */}
        <footer className="mt-16 text-center text-xs text-zinc-700">
          AI Worker Demo · Built with Next.js &amp; Groq
        </footer>
      </div>
    </div>
  );
}
