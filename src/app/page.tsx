"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Code2,
  Copy,
  Check,
  Zap,
  ShieldAlert,
  Bug,
  Sparkles,
  Gauge,
  CheckCircle2,
  Trash2,
  ChevronRight,
  Bot,
  Terminal,
  Download,
  RotateCcw,
  ClipboardPaste,
  AlertTriangle,
  XCircle,
} from "lucide-react";

interface ReviewResult {
  bugs: string[];
  security: string[];
  performance: string[];
  quality: string[];
  suggestedCode: string;
}

const LANGUAGES = [
  "TypeScript",
  "JavaScript",
  "Python",
  "Go",
  "Rust",
  "Java",
  "C++",
  "SQL",
  "Other",
];

const SAMPLE_CODE = `function processUserData(users: any[]) {
  console.log("Processing users:", users);
  let result = [];
  for (let i = 0; i < users.length; i++) {
    if (users[i].active == true) {
      result.push(users[i]);
    }
  }
  return result;
}`;

export default function CodeReviewerUI() {
  const [language, setLanguage] = useState("TypeScript");
  const [code, setCode] = useState(SAMPLE_CODE);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [reviewCopied, setReviewCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "all" | "bugs" | "security" | "code"
  >("all");
  const [review, setReview] = useState<ReviewResult | null>(null);
  const [error, setError] = useState("");
  const [latency, setLatency] = useState<number | null>(null);
  const [showCopyToast, setShowCopyToast] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [lineCount, setLineCount] = useState(1);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setLineCount(Math.max(code.split("\n").length, 16));
  }, [code]);

  const handleReview = useCallback(async () => {
    if (!code.trim()) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError("");
    setReview(null);
    setLatency(null);
    setActiveTab("all");

    const start = Date.now();

    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim(), language }),
        signal: controller.signal,
      });

      const elapsed = Date.now() - start;
      setLatency(elapsed);

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setReview(data);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      const msg = err instanceof Error ? err.message : "Unknown error";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [code, language]);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setCode(text);
      setError("");
    } catch {
      textareaRef.current?.focus();
    }
  };

  const handleClear = () => {
    setCode("");
    setReview(null);
    setError("");
    setLatency(null);
    textareaRef.current?.focus();
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyReview = () => {
    if (!review) return;
    const text = [
      ...review.bugs.map((b) => `[Bug] ${b}`),
      ...review.security.map((s) => `[Security] ${s}`),
      ...review.performance.map((p) => `[Performance] ${p}`),
      ...review.quality.map((q) => `[Quality] ${q}`),
      "",
      "Suggested Code:",
      review.suggestedCode,
    ].join("\n");
    navigator.clipboard.writeText(text);
    setReviewCopied(true);
    setShowCopyToast(true);
    setTimeout(() => {
      setReviewCopied(false);
      setShowCopyToast(false);
    }, 2000);
  };

  const handleExport = () => {
    if (!review) return;
    const md = [
      "# Code Review Report",
      "",
      "## Bugs & Edge Cases",
      ...review.bugs.map((b) => `- ${b}`),
      "",
      "## Security Audit",
      ...review.security.map((s) => `- ${s}`),
      "",
      "## Performance & Architecture",
      ...review.performance.map((p) => `- ${p}`),
      "",
      "## Code Quality",
      ...review.quality.map((q) => `- ${q}`),
      "",
      "## Optimized Code",
      "```",
      review.suggestedCode,
      "```",
    ].join("\n");
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `code-review-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const charCount = code.length;
  const isOverLimit = charCount > 10000;

  const totalFindings =
    (review?.bugs.length ?? 0) +
    (review?.security.length ?? 0) +
    (review?.performance.length ?? 0) +
    (review?.quality.length ?? 0);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans antialiased selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-indigo-500/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-violet-500/5 blur-3xl" />
      </div>

      {/* ── Sticky Header ── */}
      <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/60 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 text-white shadow-lg shadow-indigo-500/20">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-semibold text-zinc-100 text-base tracking-tight">
                  Codebuff
                </h1>
                <span className="px-2 py-0.5 text-[10px] font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full">
                  v2.4 Agent
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Powered by Groq Qwen-3.6-27B
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Latency badge */}
            {latency !== null && (
              <div className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs">
                <Gauge className="w-3.5 h-3.5 text-indigo-400" />
                <span className="font-mono text-[11px] text-zinc-300">
                  {latency}ms
                </span>
              </div>
            )}
            {/* Status */}
            <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-zinc-300 font-medium">Model Online</span>
            </div>
          </div>
        </div>
      </header>

      {/* ── Main: Split Panel ── */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* ═══ LEFT COLUMN: Code Editor ═══ */}
          <div className="lg:col-span-6 flex flex-col space-y-4">
            {/* Toolbar */}
            <div className="flex items-center justify-between bg-zinc-900/80 border border-zinc-800 rounded-xl p-2 px-4 backdrop-blur-sm">
              <div className="flex items-center space-x-2">
                <Code2 className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-medium text-zinc-300">
                  Input Source
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 rounded-lg px-2.5 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
                <button
                  onClick={handlePaste}
                  className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition"
                  title="Paste from clipboard"
                >
                  <ClipboardPaste className="w-4 h-4" />
                </button>
                <button
                  onClick={handleClear}
                  className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-zinc-800 rounded-lg transition"
                  title="Clear Code"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Code Input Box with Line Numbers */}
            <div className="relative rounded-xl border border-zinc-800 bg-zinc-900/40 focus-within:border-indigo-500/50 focus-within:ring-1 focus-within:ring-indigo-500/50 transition overflow-hidden">
              <div className="flex max-h-[520px] overflow-auto custom-scrollbar">
                {/* Line Numbers */}
                <div className="flex-shrink-0 select-none border-r border-zinc-800/50 bg-zinc-900/30 py-4 pl-3 pr-2">
                  {Array.from({ length: lineCount }, (_, i) => (
                    <div
                      key={i}
                      className="font-mono text-[11px] leading-[1.65] text-zinc-600"
                    >
                      {i + 1}
                    </div>
                  ))}
                </div>
                {/* Textarea */}
                <textarea
                  ref={textareaRef}
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder={`Paste your ${language} code here for instant review...`}
                  className="flex-1 resize-none bg-transparent p-4 font-mono text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none leading-[1.65] h-[520px]"
                  spellCheck={false}
                />
              </div>
              <div className="absolute bottom-3 right-3 flex items-center gap-3">
                {error && (
                  <span className="flex items-center gap-1 text-[11px] text-rose-400">
                    <AlertTriangle className="h-3 w-3" />
                    {error}
                  </span>
                )}
                <span
                  className={`font-mono text-[11px] ${
                    isOverLimit ? "text-rose-400" : "text-zinc-600"
                  }`}
                >
                  {charCount.toLocaleString()} / 10,000
                </span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleReview}
              disabled={isLoading || !code.trim() || isOverLimit}
              className="w-full py-3 px-4 rounded-xl font-medium text-sm bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-600/20 hover:shadow-indigo-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Analyzing AST &amp; Security Risks...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Run Agent Code Review</span>
                </>
              )}
            </button>
          </div>

          {/* ═══ RIGHT COLUMN: AI Audit Results ═══ */}
          <div className="lg:col-span-6 flex flex-col space-y-4">
            {/* Filter Navigation */}
            <div className="flex items-center justify-between bg-zinc-900/80 border border-zinc-800 rounded-xl p-1.5 backdrop-blur-sm">
              <div className="flex space-x-1">
                {[
                  { id: "all" as const, label: "All Insights" },
                  { id: "bugs" as const, label: "Bugs" },
                  { id: "security" as const, label: "Security" },
                  { id: "code" as const, label: "Refactored Code" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                      activeTab === tab.id
                        ? "bg-zinc-800 text-indigo-400 shadow-sm border border-zinc-700/50"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center space-x-2 px-2 text-xs text-zinc-400">
                {totalFindings > 0 && (
                  <span className="flex items-center space-x-1">
                    <Zap className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="font-mono text-[11px]">
                      {totalFindings} findings
                    </span>
                  </span>
                )}
              </div>
            </div>

            {/* Results Panel */}
            <div className="h-[580px] overflow-y-auto space-y-4 pr-1 custom-scrollbar">
              {/* Loading Skeleton */}
              {isLoading && (
                <div className="animate-pulse space-y-4">
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 space-y-3">
                    <div className="h-4 w-32 bg-zinc-800 rounded" />
                    <div className="space-y-2">
                      <div className="h-3 w-full bg-zinc-800/60 rounded" />
                      <div className="h-3 w-4/5 bg-zinc-800/60 rounded" />
                    </div>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 space-y-3">
                    <div className="h-4 w-28 bg-zinc-800 rounded" />
                    <div className="h-3 w-3/4 bg-zinc-800/60 rounded" />
                  </div>
                </div>
              )}

              {/* Error */}
              {error && !isLoading && (
                <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-6 text-center">
                  <XCircle className="w-8 h-8 text-rose-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-rose-300">
                    Review failed
                  </p>
                  <p className="mt-1 text-xs text-rose-400/70">{error}</p>
                </div>
              )}

              {/* Results */}
              {review && !isLoading && (
                <>
                  {/* Bugs Category */}
                  {(activeTab === "all" || activeTab === "bugs") &&
                    review.bugs.length > 0 && (
                      <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 space-y-3 animate-fade-in">
                        <div className="flex items-center space-x-2 text-rose-400 font-medium text-xs">
                          <Bug className="w-4 h-4" />
                          <span>
                            Bugs &amp; Edge Cases ({review.bugs.length})
                          </span>
                        </div>
                        <ul className="space-y-2">
                          {review.bugs.map((item, idx) => (
                            <li
                              key={idx}
                              className="flex items-start space-x-2 text-xs text-zinc-300"
                            >
                              <ChevronRight className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {/* Security Category */}
                  {(activeTab === "all" || activeTab === "security") &&
                    review.security.length > 0 && (
                      <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 space-y-3 animate-fade-in">
                        <div className="flex items-center space-x-2 text-amber-400 font-medium text-xs">
                          <ShieldAlert className="w-4 h-4" />
                          <span>
                            Security Audit ({review.security.length})
                          </span>
                        </div>
                        <ul className="space-y-2">
                          {review.security.map((item, idx) => (
                            <li
                              key={idx}
                              className="flex items-start space-x-2 text-xs text-zinc-300"
                            >
                              <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {/* Performance & Quality */}
                  {activeTab === "all" &&
                    (review.performance.length > 0 ||
                      review.quality.length > 0) && (
                      <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4 space-y-3 animate-fade-in">
                        <div className="flex items-center space-x-2 text-indigo-400 font-medium text-xs">
                          <Zap className="w-4 h-4" />
                          <span>Performance &amp; Architecture</span>
                        </div>
                        <ul className="space-y-2">
                          {[...review.performance, ...review.quality].map(
                            (item, idx) => (
                              <li
                                key={idx}
                                className="flex items-start space-x-2 text-xs text-zinc-300"
                              >
                                <ChevronRight className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                                <span>{item}</span>
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    )}

                  {/* Quality-only (when not in "all" tab) */}
                  {activeTab === "all" && review.quality.length === 0 && review.performance.length === 0 && (
                    <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4 space-y-3 animate-fade-in">
                      <div className="flex items-center space-x-2 text-indigo-400 font-medium text-xs">
                        <Zap className="w-4 h-4" />
                        <span>Performance &amp; Architecture</span>
                      </div>
                      <p className="text-xs text-zinc-500 italic">
                        No performance or quality issues found — code looks solid.
                      </p>
                    </div>
                  )}

                  {/* Suggested Refactored Code */}
                  {(activeTab === "all" || activeTab === "code") &&
                    review.suggestedCode && (
                      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden animate-fade-in">
                        <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-900 border-b border-zinc-800">
                          <div className="flex items-center space-x-2 text-emerald-400 font-medium text-xs">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Optimized Code Solution</span>
                          </div>
                          <button
                            onClick={() =>
                              copyToClipboard(review.suggestedCode)
                            }
                            className="flex items-center space-x-1 px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-300 transition"
                          >
                            {copied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="text-emerald-400">
                                  Copied
                                </span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="p-4 font-mono text-[13px] text-emerald-300/90 overflow-x-auto leading-relaxed custom-scrollbar">
                          <code>{review.suggestedCode}</code>
                        </pre>
                      </div>
                    )}

                  {/* Action Buttons */}
                  {review && (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={handleReview}
                        disabled={isLoading}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-zinc-400 bg-zinc-900/80 border border-zinc-800 hover:text-zinc-200 hover:bg-zinc-800 transition"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Re-review
                      </button>
                      <button
                        onClick={handleCopyReview}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-zinc-400 bg-zinc-900/80 border border-zinc-800 hover:text-zinc-200 hover:bg-zinc-800 transition"
                      >
                        {reviewCopied ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {reviewCopied ? "Copied" : "Copy Report"}
                      </button>
                      <button
                        onClick={handleExport}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-zinc-400 bg-zinc-900/80 border border-zinc-800 hover:text-zinc-200 hover:bg-zinc-800 transition"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Export
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* Empty State */}
              {!review && !isLoading && !error && (
                <div className="h-full flex flex-col items-center justify-center border border-dashed border-zinc-800 rounded-xl p-8 text-center">
                  <Terminal className="w-8 h-8 text-zinc-600 mb-3" />
                  <p className="text-sm font-medium text-zinc-400">
                    No Review Generated Yet
                  </p>
                  <p className="text-xs text-zinc-600 max-w-xs mt-1">
                    Paste your code in the editor and click &quot;Run Agent Code
                    Review&quot; to get instant AI-powered feedback.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Copy Toast */}
      {showCopyToast && (
        <div className="animate-slide-in fixed bottom-6 left-1/2 -translate-x-1/2 rounded-xl bg-zinc-800 px-4 py-2.5 text-sm text-zinc-200 shadow-xl z-50">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-400" />
            Copied to clipboard
          </div>
        </div>
      )}
    </div>
  );
}
