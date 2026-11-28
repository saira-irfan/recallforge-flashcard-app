import type { Metadata } from "next";
import Image from "next/image";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { DeckCard } from "@/components/DeckCard";
import { StatCard } from "@/components/StatCard";
import { DECK_CATEGORIES, INITIAL_DECKS } from "@/data/decks";

export const metadata: Metadata = {
  title: "Home | RecallForge Flashcard Study App",
  description:
    "Explore 16+ curated CS & Cybersecurity flashcard decks, flip cards with active recall, and track mastery progress.",
};

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Pick a Focused Deck",
    description:
      "Filter 16+ structured study decks by subject, difficulty, or study duration.",
  },
  {
    step: "02",
    title: "Flip & Test Recall",
    description:
      "Read the prompt, check an optional hint, and flip the 3D card to verify your answer.",
  },
  {
    step: "03",
    title: "Track Known vs. Review",
    description:
      "Mark cards Known or Needs Review and focus your next pass strictly on weak concepts.",
  },
];

export default function HomePage() {
  const featuredDecks = INITIAL_DECKS.slice(0, 3);
  const totalCards = INITIAL_DECKS.reduce((sum, d) => sum + d.cards.length, 0);

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="border-b border-slate-200/80 bg-gradient-to-br from-white via-white to-indigo-50/60">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-14">
          <div className="lg:col-span-7">
            <Badge label="Active Recall Study Platform" tone="indigo" size="md" />
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Master tough concepts one{" "}
              <span className="text-indigo-600">flashcard</span> at a time.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              RecallForge organizes Cybersecurity, Computer Science, Web
              Development, Mathematics, and Database fundamentals into bite-sized
              interactive decks with live mastery tracking.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Button href="/decks" variant="primary" size="lg">
                Explore {INITIAL_DECKS.length} Study Decks
              </Button>
              <Button href="/create" variant="outline" size="lg">
                Create Custom Deck
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap gap-2">
              {DECK_CATEGORIES.map((category) => (
                <Badge key={category} label={category} tone="slate" size="md" />
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-indigo-100 bg-slate-900 p-3 shadow-lg">
              <Image
                src="/images/decks/hero.svg"
                alt="RecallForge flashcard decks preview"
                width={640}
                height={360}
                priority
                className="h-auto w-full rounded-2xl"
              />
              <div className="mt-3 flex items-center justify-between px-2 pb-1 text-xs text-slate-300">
                <span>Interactive 3D Card Flip</span>
                <span className="font-semibold text-emerald-400">
                  Known / Needs Review Tracking
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Library Stats */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Curated Decks"
            value={INITIAL_DECKS.length}
            sublabel="Across 5 core academic categories"
            accent="indigo"
          />
          <StatCard
            label="Total Flashcards"
            value={totalCards}
            sublabel="Includes hints, tags, and explanations"
            accent="emerald"
          />
          <StatCard
            label="Study Modes"
            value="All & Review"
            sublabel="Filter weak cards or shuffle anytime"
            accent="amber"
          />
        </div>
      </section>

      {/* Featured Decks (reusing DeckCard with variant="featured") */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Featured Study Decks
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Jump straight into high-yield decks curated for semester exams.
            </p>
          </div>
          <Button href="/decks" variant="ghost" size="sm">
            View all decks &rarr;
          </Button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredDecks.map((deck) => (
            <DeckCard key={deck.id} deck={deck} variant="featured" />
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            How RecallForge Works
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-100 bg-slate-50 p-5"
              >
                <span className="text-xs font-extrabold tracking-widest text-indigo-600">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
