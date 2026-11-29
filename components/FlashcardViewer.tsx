"use client";

import React, { useState } from "react";
import { Deck, Flashcard } from "@/types/flashcard";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Modal } from "./Modal";
import { ProgressBar } from "./ProgressBar";
import { useStudy } from "./StudyProvider";

export interface FlashcardViewerProps {
  deck: Deck;
}

export function FlashcardViewer({ deck }: FlashcardViewerProps) {
  const {
    progressByDeck,
    favoriteDeckIds,
    markCardKnown,
    markCardUnknown,
    resetDeckProgress,
    toggleFavoriteDeck,
  } = useStudy();

  const progress = progressByDeck[deck.id] ?? {
    knownIds: [],
    unknownIds: [],
  };
  const isFavorite = favoriteDeckIds.includes(deck.id);

  const [studyFilter, setStudyFilter] = useState<"all" | "review">("all");
  const [cardOrder, setCardOrder] = useState<Flashcard[]>(deck.cards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const visibleCards =
    studyFilter === "review"
      ? cardOrder.filter((c) => progress.unknownIds.includes(c.id))
      : cardOrder;

  const safeIndex =
    visibleCards.length === 0
      ? 0
      : Math.min(currentIndex, visibleCards.length - 1);
  const currentCard = visibleCards[safeIndex];

  const knownCount = progress.knownIds.length;
  const unknownCount = progress.unknownIds.length;
  const totalCount = deck.cards.length;
  const unseenCount = Math.max(0, totalCount - knownCount - unknownCount);

  function goToIndex(nextIdx: number) {
    setIsFlipped(false);
    setShowHint(false);
    setCurrentIndex(nextIdx);
  }

  function handleNext() {
    if (visibleCards.length === 0) return;
    goToIndex((safeIndex + 1) % visibleCards.length);
  }

  function handlePrev() {
    if (visibleCards.length === 0) return;
    goToIndex((safeIndex - 1 + visibleCards.length) % visibleCards.length);
  }

  function handleShuffle() {
    const shuffled = [...deck.cards];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setCardOrder(shuffled);
    goToIndex(0);
    setFeedbackBanner("Cards shuffled for a fresh study order.");
  }

  function handleMarkKnown() {
    if (!currentCard) return;
    markCardKnown(deck.id, currentCard.id);
    setFeedbackBanner(`Marked "${currentCard.tag}" card as Known.`);
    if (visibleCards.length > 1) {
      goToIndex((safeIndex + 1) % visibleCards.length);
    } else {
      setIsFlipped(false);
    }
  }

  function handleMarkUnknown() {
    if (!currentCard) return;
    markCardUnknown(deck.id, currentCard.id);
    setFeedbackBanner(`Added "${currentCard.tag}" card to Needs Review.`);
    if (visibleCards.length > 1) {
      goToIndex((safeIndex + 1) % visibleCards.length);
    } else {
      setIsFlipped(false);
    }
  }

  function handleConfirmReset() {
    resetDeckProgress(deck.id);
    setStudyFilter("all");
    goToIndex(0);
    setResetModalOpen(false);
    setFeedbackBanner("Deck progress reset to 0%.");
  }

  function getCardStatus(cardId: string): "known" | "unknown" | "unseen" {
    if (progress.knownIds.includes(cardId)) return "known";
    if (progress.unknownIds.includes(cardId)) return "unknown";
    return "unseen";
  }

  return (
    <div className="space-y-8">
      {/* Top Study Metrics & Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <ProgressBar
              value={knownCount}
              max={totalCount}
              label={`Deck Mastery (${knownCount} of ${totalCount} cards known)`}
              tone="emerald"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={isFavorite ? "warning" : "outline"}
              size="sm"
              onClick={() => toggleFavoriteDeck(deck.id)}
            >
              {isFavorite ? "Saved Deck" : "Save Deck"}
            </Button>
            <Button variant="outline" size="sm" onClick={handleShuffle}>
              Shuffle
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setResetModalOpen(true)}
            >
              Reset
            </Button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap gap-2">
            <Badge label={`${knownCount} Known`} tone="emerald" size="md" />
            <Badge
              label={`${unknownCount} Needs Review`}
              tone="amber"
              size="md"
            />
            <Badge label={`${unseenCount} Unseen`} tone="slate" size="md" />
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => {
                setStudyFilter("all");
                goToIndex(0);
              }}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                studyFilter === "all"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              All Cards ({cardOrder.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setStudyFilter("review");
                goToIndex(0);
              }}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                studyFilter === "review"
                  ? "bg-white text-amber-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Needs Review ({unknownCount})
            </button>
          </div>
        </div>
      </div>

      {feedbackBanner && (
        <div
          role="status"
          className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-medium text-indigo-800"
        >
          <span>{feedbackBanner}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Interactive 3D Flashcard Stage */}
      {currentCard ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm font-medium text-slate-500">
            <span>
              Card {safeIndex + 1} of {visibleCards.length}
            </span>
            <span className="text-xs text-slate-400">
              Click the card to flip between question &amp; answer
            </span>
          </div>

          <div className="perspective-1000">
            <div
              role="button"
              tabIndex={0}
              onClick={() => setIsFlipped((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setIsFlipped((prev) => !prev);
                }
              }}
              aria-label={
                isFlipped
                  ? "Flashcard answer side. Click to show question."
                  : "Flashcard question side. Click to reveal answer."
              }
              className={`relative min-h-[280px] sm:min-h-[320px] w-full cursor-pointer transition-transform duration-500 transform-style-3d ${
                isFlipped ? "rotate-y-180" : ""
              }`}
            >
              {/* Front (Question) */}
              <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-md sm:p-8">
                <div className="flex items-center justify-between gap-2">
                  <Badge label={`Question • ${currentCard.tag}`} tone="indigo" />
                  {getCardStatus(currentCard.id) === "known" && (
                    <Badge label="Known" tone="emerald" />
                  )}
                  {getCardStatus(currentCard.id) === "unknown" && (
                    <Badge label="Needs Review" tone="amber" />
                  )}
                </div>

                <div className="my-auto py-4 text-center">
                  <p className="text-xl font-bold leading-snug text-slate-900 sm:text-2xl">
                    {currentCard.question}
                  </p>
                  {showHint && (
                    <p className="mx-auto mt-4 max-w-xl rounded-xl bg-amber-50 px-4 py-2 text-sm text-amber-800">
                      <span className="font-semibold">Hint:</span>{" "}
                      {currentCard.hint}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Tap card or press Flip Answer</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowHint((prev) => !prev);
                    }}
                    className="font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                  >
                    {showHint ? "Hide Hint" : "Show Hint"}
                  </button>
                </div>
              </div>

              {/* Back (Answer) */}
              <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl border border-indigo-200 bg-indigo-950 p-6 text-white shadow-md sm:p-8">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-full bg-indigo-800/80 px-2.5 py-1 text-xs font-medium text-indigo-100">
                    Answer &bull; {currentCard.tag}
                  </span>
                  <span className="text-xs text-indigo-300">
                    Active Recall Check
                  </span>
                </div>

                <div className="my-auto py-4 text-center">
                  <p className="text-lg font-medium leading-relaxed text-indigo-50 sm:text-xl">
                    {currentCard.answer}
                  </p>
                </div>

                <div className="text-center text-xs text-indigo-300">
                  Did you recall this accurately? Mark below to update progress.
                </div>
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center justify-between gap-2 sm:justify-start">
              <Button variant="outline" size="sm" onClick={handlePrev}>
                &larr; Prev
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsFlipped((prev) => !prev)}
              >
                {isFlipped ? "Show Question" : "Flip Answer"}
              </Button>
              <Button variant="outline" size="sm" onClick={handleNext}>
                Next &rarr;
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex">
              <Button variant="warning" size="sm" onClick={handleMarkUnknown}>
                Needs Review
              </Button>
              <Button variant="success" size="sm" onClick={handleMarkKnown}>
                Mark Known
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
          <h3 className="text-lg font-bold text-emerald-900">
            No cards currently marked &ldquo;Needs Review&rdquo;
          </h3>
          <p className="mt-1 text-sm text-emerald-700">
            Switch back to All Cards to keep practicing or review mastered terms.
          </p>
          <div className="mt-4">
            <Button
              variant="primary"
              size="sm"
              onClick={() => setStudyFilter("all")}
            >
              Show All Cards
            </Button>
          </div>
        </div>
      )}

      {/* Full Card List Preview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            All Cards in This Deck ({deck.cards.length})
          </h2>
          <span className="text-xs text-slate-500">
            Click any card to jump directly to it
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {visibleCards.map((card, idx) => {
            const status = getCardStatus(card.id);
            const isSelected = currentCard?.id === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => goToIndex(idx)}
                className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? "border-indigo-500 bg-indigo-50/50 ring-1 ring-indigo-500"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500">
                    #{idx + 1} &bull; {card.tag}
                  </span>
                  {status === "known" ? (
                    <Badge label="Known" tone="emerald" />
                  ) : status === "unknown" ? (
                    <Badge label="Needs Review" tone="amber" />
                  ) : (
                    <Badge label="Unseen" tone="slate" />
                  )}
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {card.question}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <Modal
        isOpen={resetModalOpen}
        title="Reset deck progress?"
        description={`This will clear all ${knownCount} known and ${unknownCount} review marks for "${deck.title}".`}
        onClose={() => setResetModalOpen(false)}
        confirmLabel="Yes, Reset Progress"
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}
