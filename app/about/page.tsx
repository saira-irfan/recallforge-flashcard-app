import type { Metadata } from "next";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";

export const metadata: Metadata = {
  title: "About RecallForge",
  description:
    "Learn about RecallForge's active-recall design and full-stack Next.js 16 architecture.",
};

const ARCHITECTURE_HIGHLIGHTS = [
  {
    title: "Server-First App Router",
    detail:
      "Pages read directly from Prisma on the server, while mutations run through validated Server Actions ('use server') and RESTful Route Handlers under app/api/.",
  },
  {
    title: "Auth & Role-Based Security",
    detail:
      "Passwords are hashed with bcryptjs, sessions are managed via Auth.js v5, proxy.ts guards protected routes, and every server handler checks session, role, and ownership.",
  },
  {
    title: "Relational Persistence",
    detail:
      "6 Prisma models (User, Deck, Flashcard, Tag, SavedDeck, CardProgress) persist custom decks, bookmarks, daily goals, and card mastery across refreshes.",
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
          RecallForge is a full-stack flashcard study application designed
          around{" "}
          <strong className="font-semibold text-slate-800">Active Recall</strong>
          . Students test themselves with two-sided flip cards, flag weak cards
          as{" "}
          <strong className="font-semibold text-amber-700">Needs Review</strong>,
          create private or public study decks, and persist their mastery
          progress across sessions.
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
          Full-Stack Architecture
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
