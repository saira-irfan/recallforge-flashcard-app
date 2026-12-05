import type { Metadata } from "next";
import Image from "next/image";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { DeckCard } from "@/components/DeckCard";
import { StatCard } from "@/components/StatCard";
import { DECK_CATEGORIES } from "@/lib/constants";
import { deckInclude, mapPrismaDeck } from "@/lib/deck-service";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Home | RecallForge Flashcard Study App",
  description:
    "Explore curated CS & Cybersecurity flashcard decks, flip cards with active recall, and persist mastery progress.",
};

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Pick a Focused Deck",
    description:
      "Filter curated and custom study decks by subject, difficulty, or study duration.",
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
      "Sign in to persist Known or Needs Review progress to your account across devices.",
  },
];

export default async function HomePage() {
  const [featuredRows, publicDeckCount, publicCardCount] = await Promise.all([
    prisma.deck.findMany({
      where: { isPublic: true },
      include: deckInclude,
      orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
      take: 3,
    }),
    prisma.deck.count({ where: { isPublic: true } }),
    prisma.flashcard.count({ where: { deck: { isPublic: true } } }),
  ]);

  const featuredDecks = featuredRows.map(mapPrismaDeck);

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-br from-white via-white to-indigo-50/60">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="animate-blob absolute -top-24 -left-16 h-80 w-80 rounded-full bg-indigo-300/40 blur-3xl" />
          <div className="animate-blob absolute top-10 right-0 h-72 w-72 rounded-full bg-fuchsia-300/40 blur-3xl [animation-delay:-5s]" />
          <div className="animate-blob absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl [animation-delay:-9s]" />
        </div>
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-14">
          <div className="lg:col-span-7">
            <Badge label="Full-Stack Active Recall Platform" tone="indigo" size="md" />
            <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-900 sm:text-6xl">
              Master tough concepts one{" "}
              <span className="text-gradient">flashcard</span> at a time.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              RecallForge organizes Cybersecurity, Computer Science, Web
              Development, Mathematics, and Database fundamentals into bite-sized
              interactive decks with persistent database mastery tracking.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Button href="/decks" variant="primary" size="lg">
                Explore {publicDeckCount} Study Decks
              </Button>
              <Button href="/create" variant="outline" size="lg">
                Create Custom Deck
              </Button>
            </div>

            <div className="mt-7 grid max-w-xl grid-cols-1 gap-2 sm:grid-cols-3">
              {[
                ["✨", "AI Study Tutor"],
                ["🔐", "Google Sign-in"],
                ["🖼️", "Custom Covers"],
              ].map(([icon, text]) => (
                <div key={text} className="glass flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm">
                  <span aria-hidden>{icon}</span> {text}
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {DECK_CATEGORIES.map((category) => (
                <Badge key={category} label={category} tone="slate" size="md" />
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="animate-float overflow-hidden rounded-3xl border border-indigo-200/60 bg-slate-900 p-3 shadow-2xl shadow-indigo-500/25 ring-1 ring-white/10">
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
                  Database-Backed Mastery Tracking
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
            label="Public Study Decks"
            value={publicDeckCount}
            sublabel="Across 5 core academic categories"
            accent="indigo"
          />
          <StatCard
            label="Total Flashcards"
            value={publicCardCount}
            sublabel="Stored in Prisma with hints & tags"
            accent="emerald"
          />
          <StatCard
            label="Role Workspaces"
            value="User • Instructor • Admin"
            sublabel="Protected by proxy.ts & server checks"
            accent="amber"
          />
        </div>
      </section>

      {/* Featured Decks */}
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
        <div className="glass rounded-3xl p-6 shadow-xl shadow-indigo-100/50 sm:p-10">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            How RecallForge Works
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="group rounded-2xl border border-slate-100 bg-gradient-to-br from-white to-indigo-50/60 p-5 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-100"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-fuchsia-500 text-sm font-black text-white shadow-md shadow-indigo-500/30 transition group-hover:scale-110">
                  {item.step}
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
