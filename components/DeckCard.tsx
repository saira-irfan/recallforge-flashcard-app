import Image from "next/image";
import Link from "next/link";
import React from "react";
import { Deck, DeckCategory, DifficultyLevel } from "@/types/flashcard";
import { Badge, BadgeTone } from "./Badge";
import { Button } from "./Button";
import { ProgressBar } from "./ProgressBar";

export interface DeckCardProps {
  deck: Deck;
  variant?: "featured" | "standard";
  knownCount?: number;
  unknownCount?: number;
  isFavorite?: boolean;
  onToggleFavorite?: (deckId: string) => void;
  onStudyCustomDeck?: (deck: Deck) => void;
}

const CATEGORY_TONE: Record<DeckCategory, BadgeTone> = {
  Cybersecurity: "sky",
  "Computer Science": "indigo",
  "Web Development": "emerald",
  Mathematics: "amber",
  "Databases & Cloud": "purple",
};

const DIFFICULTY_TONE: Record<DifficultyLevel, BadgeTone> = {
  Beginner: "emerald",
  Intermediate: "amber",
  Advanced: "rose",
};

export function DeckCard({
  deck,
  variant = "standard",
  knownCount = 0,
  unknownCount = 0,
  isFavorite = false,
  onToggleFavorite,
  onStudyCustomDeck,
}: DeckCardProps) {
  const totalCards = deck.cards.length;
  const studiedCount = knownCount + unknownCount;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        variant === "featured"
          ? "border-indigo-200 shadow-sm"
          : "border-slate-200 shadow-xs"
      }`}
    >
      <div className="relative aspect-16/9 w-full overflow-hidden bg-slate-100">
        <Image
          src={deck.coverImage}
          alt={`${deck.title} cover illustration`}
          width={640}
          height={360}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge label={deck.category} tone={CATEGORY_TONE[deck.category]} />
        </div>
        {onToggleFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(deck.id)}
            aria-label={
              isFavorite ? `Remove ${deck.title} from saved` : `Save ${deck.title}`
            }
            className={`absolute top-3 right-3 rounded-full p-2 shadow-sm transition-colors cursor-pointer ${
              isFavorite
                ? "bg-amber-400 text-slate-900"
                : "bg-white/90 text-slate-600 hover:bg-white hover:text-amber-500"
            }`}
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill={isFavorite ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
              />
            </svg>
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <Badge
            label={deck.difficulty}
            tone={DIFFICULTY_TONE[deck.difficulty]}
            size="sm"
          />
          <span className="text-xs font-medium text-slate-500">
            {totalCards} cards &bull; {deck.estimatedMinutes} min
          </span>
        </div>

        {deck.isCustom && onStudyCustomDeck ? (
          <button
            type="button"
            onClick={() => onStudyCustomDeck(deck)}
            className="mt-3 block text-left cursor-pointer"
          >
            <h3 className="text-lg font-bold text-slate-900 transition-colors group-hover:text-indigo-600">
              {deck.title}
            </h3>
          </button>
        ) : (
          <Link href={`/decks/${deck.id}`} className="mt-3 block">
            <h3 className="text-lg font-bold text-slate-900 transition-colors group-hover:text-indigo-600">
              {deck.title}
            </h3>
          </Link>
        )}

        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
          {deck.description}
        </p>

        {variant === "standard" && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {deck.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto pt-4">
          {studiedCount > 0 ? (
            <div className="mb-3">
              <ProgressBar
                value={knownCount}
                max={totalCards}
                label={`${knownCount}/${totalCards} mastered`}
                tone="emerald"
                height="sm"
              />
            </div>
          ) : (
            <p className="mb-3 text-xs text-slate-400">
              {variant === "featured"
                ? `Curated by ${deck.author}`
                : "Not studied yet"}
            </p>
          )}

          {deck.isCustom && onStudyCustomDeck ? (
            <Button
              variant={variant === "featured" ? "primary" : "outline"}
              size="sm"
              className="w-full"
              onClick={() => onStudyCustomDeck(deck)}
            >
              {studiedCount > 0 ? "Continue Custom Deck" : "Practice Custom Deck"}
            </Button>
          ) : (
            <Button
              href={`/decks/${deck.id}`}
              variant={variant === "featured" ? "primary" : "outline"}
              size="sm"
              className="w-full"
            >
              {studiedCount > 0 ? "Continue Studying" : "Start Deck"}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
