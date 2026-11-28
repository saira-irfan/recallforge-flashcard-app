import type { Metadata } from "next";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";

export const metadata: Metadata = {
  title: "About RecallForge",
  description:
    "Learn about RecallForge's active-recall design and Next.js 16 architecture.",
};

const ARCHITECTURE_HIGHLIGHTS = [
  {
    title: "Server-First App Router",
    detail:
      "All display pages (/ , /decks, /decks/[id], /progress, /create, /about) remain Server Components exporting SEO metadata and passing typed mock data down.",
  },
  {
    title: "Focused Client Boundaries",
    detail:
      "Only interactive islands — Navbar mobile toggle, DeckExplorer filters, 3D FlashcardViewer, CreateDeckForm validation, and ProgressDashboard — use 'use client'.",
  },
  {
    title: "Typed Mock Data & State",
    detail:
      "16 curated decks (96 flashcards) live in data/decks.ts with strict TypeScript interfaces, while StudyProvider coordinates live Known/Review state across routes.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <Badge label="About the Project" tone="indigo" size="md" />
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          About RecallForge
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          RecallForge is a frontend flashcard study application designed around{" "}
          <strong className="font-semibold text-slate-800">Active Recall</strong>
          . Instead of passively re-reading notes, students test themselves with
          two-sided flip cards, flag weak cards as{" "}
          <strong className="font-semibold text-amber-700">Needs Review</strong>,
          and track mastery progress across subjects.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button href="/decks" variant="primary" size="md">
            Start Studying
          </Button>
          <Button href="/create" variant="outline" size="md">
            Build a Deck
          </Button>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Technical Architecture
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {ARCHITECTURE_HIGHLIGHTS.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <h3 className="text-base font-bold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
