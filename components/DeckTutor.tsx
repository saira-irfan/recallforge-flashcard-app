"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import Link from "next/link";
import { useState } from "react";

const SUGGESTIONS = ["Explain the hardest card simply", "Quiz me with 3 questions", "Give me a memory trick"];

// Floating AI tutor (Vercel AI SDK + Gemini) for the deck on screen.
export function DeckTutor({ deckId, deckTitle, loggedIn }: { deckId: string; deckTitle: string; loggedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: "/api/ai/chat", body: { deckId } }),
  });
  const busy = status === "submitted" || status === "streaming";

  function send(text: string) {
    const value = text.trim();
    if (!value || busy) return;
    sendMessage({ text: value });
    setInput("");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="fixed right-5 bottom-5 z-40 flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-bold text-white shadow-xl shadow-indigo-500/30 hover:-translate-y-0.5 hover:shadow-2xl"
        aria-expanded={open}
      >
        <span aria-hidden>✨</span> {open ? "Close Tutor" : "AI Tutor"}
      </button>

      {open && (
        <div className="animate-rise fixed right-5 bottom-20 z-40 flex h-[32rem] w-[min(24rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl border border-white/60 bg-white/90 shadow-2xl shadow-indigo-900/20 backdrop-blur-xl">
          <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-4 text-white">
            <p className="text-xs font-semibold tracking-wider uppercase opacity-80">AI Study Tutor</p>
            <p className="truncate font-bold">{deckTitle}</p>
          </div>

          {!loggedIn ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center text-sm text-slate-600">
              <p>Log in to chat with the AI tutor about this deck.</p>
              <Link href="/login" className="rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">
                Log in
              </Link>
            </div>
          ) : (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {messages.length === 0 && (
                  <div className="space-y-2">
                    <p className="text-sm text-slate-600">Ask me anything about this deck. Try:</p>
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => send(s)}
                        className="block w-full rounded-xl border border-indigo-100 bg-indigo-50/60 px-3 py-2 text-left text-sm text-indigo-800 hover:bg-indigo-100"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
                {messages.map((m) => (
                  <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm whitespace-pre-wrap ${
                        m.role === "user" ? "rounded-br-sm bg-indigo-600 text-white" : "rounded-bl-sm bg-slate-100 text-slate-800"
                      }`}
                    >
                      {m.parts.map((p, i) => (p.type === "text" ? <span key={i}>{p.text}</span> : null))}
                    </div>
                  </div>
                ))}
                {status === "submitted" && <p className="animate-pulse text-xs text-slate-400">Tutor is thinking…</p>}
                {error && <p className="text-xs font-medium text-rose-600">The tutor could not answer. Please try again.</p>}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
                className="flex gap-2 border-t border-slate-100 p-3"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={500}
                  placeholder="Ask about this deck…"
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={busy || !input.trim()}
                  className="rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  Send
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </>
  );
}
