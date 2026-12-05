"use client";

import { CoverUpload } from "./CoverUpload";
import { useRouter } from "next/navigation";
import React, { useState, useTransition } from "react";
import {
  addCardAction,
  deleteCardAction,
  updateDeckAction,
} from "@/app/actions/deck-actions";
import { DECK_CATEGORIES, DIFFICULTY_LEVELS } from "@/lib/constants";
import { Deck } from "@/types/flashcard";
import { Badge } from "./Badge";
import { Button } from "./Button";

export function DeckEditorClient({ deck }: { deck: Deck }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleUpdateDeck(formData: FormData) {
    setStatusMessage(null);
    setErrorMessage(null);
    startTransition(async () => {
      const res = await updateDeckAction(deck.id, formData);
      if (!res.success) {
        setErrorMessage(res.error ?? "Failed to update deck.");
        return;
      }
      setStatusMessage("Deck details updated in database.");
      router.refresh();
    });
  }

  function handleAddCard(formData: FormData) {
    setStatusMessage(null);
    setErrorMessage(null);
    startTransition(async () => {
      const res = await addCardAction(formData);
      if (!res.success) {
        setErrorMessage(res.error ?? "Failed to add flashcard.");
        return;
      }
      setStatusMessage("New flashcard added to deck.");
      router.refresh();
    });
  }

  function handleDeleteCard(cardId: string) {
    setStatusMessage(null);
    setErrorMessage(null);
    const fd = new FormData();
    fd.set("cardId", cardId);
    startTransition(async () => {
      const res = await deleteCardAction(fd);
      if (!res.success) {
        setErrorMessage(res.error ?? "Failed to delete flashcard.");
        return;
      }
      setStatusMessage("Flashcard deleted.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-8">
      {statusMessage && (
        <div
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-800"
        >
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm font-semibold text-rose-800"
        >
          {errorMessage}
        </div>
      )}

      {/* Edit Deck Metadata */}
      <form
        action={handleUpdateDeck}
        className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <h2 className="text-lg font-bold text-slate-900">Deck Settings</h2>
          <Badge
            label={deck.isPublic ? "Public Deck" : "Private Deck"}
            tone={deck.isPublic ? "emerald" : "rose"}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <CoverUpload value={deck.coverImage} name="coverImage" />
          <div className="sm:col-span-2">
            <label
              htmlFor="edit-title"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Title
            </label>
            <input
              id="edit-title"
              name="title"
              defaultValue={deck.title}
              required
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="edit-category"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Category
            </label>
            <select
              id="edit-category"
              name="category"
              defaultValue={deck.category}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
            >
              {DECK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="edit-difficulty"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Difficulty
            </label>
            <select
              id="edit-difficulty"
              name="difficulty"
              defaultValue={deck.difficulty}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
            >
              {DIFFICULTY_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="edit-minutes"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Estimated Minutes
            </label>
            <input
              id="edit-minutes"
              name="estimatedMinutes"
              type="number"
              min={1}
              max={120}
              defaultValue={deck.estimatedMinutes}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
            />
          </div>

          <div className="flex items-end">
            <label className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm">
              <input
                type="checkbox"
                name="isPublic"
                value="true"
                defaultChecked={Boolean(deck.isPublic)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
              <span className="font-medium text-slate-700">
                Visible in public library
              </span>
            </label>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="edit-description"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Description
            </label>
            <textarea
              id="edit-description"
              name="description"
              rows={3}
              defaultValue={deck.description}
              required
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" size="md" disabled={isPending}>
            {isPending ? "Saving..." : "Save Deck Changes"}
          </Button>
        </div>
      </form>

      {/* Add Card Form */}
      <form
        action={handleAddCard}
        className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <input type="hidden" name="deckId" value={deck.id} />
        <h2 className="text-lg font-bold text-slate-900">Add a New Flashcard</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="new-q"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Question *
            </label>
            <input
              id="new-q"
              name="question"
              required
              placeholder="Front side prompt..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="new-a"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Answer *
            </label>
            <input
              id="new-a"
              name="answer"
              required
              placeholder="Back side answer..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="new-hint"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Hint
            </label>
            <input
              id="new-hint"
              name="hint"
              placeholder="Optional memory cue..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="new-tag"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Tag
            </label>
            <input
              id="new-tag"
              name="tag"
              defaultValue="Concept"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="outline" size="md" disabled={isPending}>
            + Add Flashcard
          </Button>
        </div>
      </form>

      {/* Existing Cards */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          Flashcards in Deck ({deck.cards.length})
        </h2>
        <div className="space-y-3">
          {deck.cards.map((card, index) => (
            <div
              key={card.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-start"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-400">
                    #{index + 1}
                  </span>
                  <Badge label={card.tag} tone="indigo" />
                </div>
                <p className="text-sm font-bold text-slate-900">
                  {card.question}
                </p>
                <p className="text-sm text-slate-600">{card.answer}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                disabled={isPending || deck.cards.length <= 2}
                onClick={() => handleDeleteCard(card.id)}
              >
                Delete
              </Button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
