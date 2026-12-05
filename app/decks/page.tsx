import type { Metadata } from "next";
import { Button } from "@/components/Button";
import { DeckExplorer } from "@/components/DeckExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Study Decks",
  description:
    "Browse, search, filter, and sort flashcard study decks across Cybersecurity, CS, Web Dev, Math, and Databases.",
};

export default function DecksPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Flashcard Deck Library
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
            Search by keyword, filter by subject or difficulty, and launch an
            active-recall study session.
          </p>
        </div>

        <Button href="/create" variant="primary" size="md">
          + Create Custom Deck
        </Button>
      </div>

      <DeckExplorer />
    </div>
  );
}
