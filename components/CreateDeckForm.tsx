"use client";

import { useRouter } from "next/navigation";
import React, { useState, useTransition } from "react";
import { createDeckAction } from "@/app/actions/deck-actions";
import { CoverUpload } from "./CoverUpload";
import { DECK_CATEGORIES, DIFFICULTY_LEVELS } from "@/lib/constants";
import { Deck, DeckCategory, DifficultyLevel } from "@/types/flashcard";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { useStudy } from "./StudyProvider";

interface CardDraft {
  id: string;
  question: string;
  answer: string;
  hint: string;
  tag: string;
}

interface FormErrors {
  title?: string;
  estimatedMinutes?: string;
  description?: string;
  cards?: Record<number, { question?: string; answer?: string }>;
  general?: string;
}

function makeEmptyCard(index: number): CardDraft {
  return {
    id: `draft-${Date.now()}-${index}`,
    question: "",
    answer: "",
    hint: "",
    tag: "Concept",
  };
}

export function CreateDeckForm() {
  const router = useRouter();
  const { addCustomDeck, user } = useStudy();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<DeckCategory>("Cybersecurity");
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("Intermediate");
  const [estimatedMinutes, setEstimatedMinutes] = useState("10");
  const [isPublic, setIsPublic] = useState(false);
  const [coverImage, setCoverImage] = useState("/images/decks/custom-deck.svg");
  const [description, setDescription] = useState("");
  const [tagsInput, setTagsInput] = useState("Active Recall, Exam Prep");
  const [cards, setCards] = useState<CardDraft[]>([
    makeEmptyCard(1),
    makeEmptyCard(2),
  ]);

  const [errors, setErrors] = useState<FormErrors>({});
  const [createdDeck, setCreatedDeck] = useState<Deck | null>(null);
  const [isPending, startTransition] = useTransition();

  function validateForm(): FormErrors {
    const nextErrors: FormErrors = {};

    if (title.trim().length < 4) {
      nextErrors.title = "Deck title must be at least 4 characters long.";
    }
    const mins = Number(estimatedMinutes);
    if (!Number.isFinite(mins) || mins < 1 || mins > 120) {
      nextErrors.estimatedMinutes =
        "Estimated study time must be between 1 and 120 minutes.";
    }
    if (description.trim().length < 15) {
      nextErrors.description =
        "Description must be at least 15 characters so learners know what is inside.";
    }

    const cardErrors: Record<number, { question?: string; answer?: string }> =
      {};
    cards.forEach((card, idx) => {
      const cErr: { question?: string; answer?: string } = {};
      if (card.question.trim().length < 5) {
        cErr.question = "Question must be at least 5 characters.";
      }
      if (card.answer.trim().length < 3) {
        cErr.answer = "Answer must be at least 3 characters.";
      }
      if (cErr.question || cErr.answer) {
        cardErrors[idx] = cErr;
      }
    });

    if (Object.keys(cardErrors).length > 0) {
      nextErrors.cards = cardErrors;
    }

    if (cards.length < 2) {
      nextErrors.general = "A deck needs at least 2 flashcards.";
    }

    return nextErrors;
  }

  function updateCard(index: number, field: keyof CardDraft, value: string) {
    setCards((prev) =>
      prev.map((card, i) => (i === index ? { ...card, [field]: value } : card))
    );
    if (errors.cards?.[index]) {
      setErrors((prev) => {
        const updatedCards = { ...(prev.cards ?? {}) };
        delete updatedCards[index];
        return { ...prev, cards: updatedCards };
      });
    }
  }

  function handleAddCard() {
    setCards((prev) => [...prev, makeEmptyCard(prev.length + 1)]);
  }

  function handleRemoveCard(index: number) {
    if (cards.length <= 2) return;
    setCards((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setCreatedDeck(null);
      return;
    }

    const parsedTags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    startTransition(async () => {
      const result = await createDeckAction({
        title: title.trim(),
        description: description.trim(),
        category,
        difficulty,
        estimatedMinutes: Number(estimatedMinutes),
        isPublic,
        coverImage,
        tags: parsedTags,
        cards: cards.map((card) => ({
          question: card.question.trim(),
          answer: card.answer.trim(),
          hint: card.hint.trim(),
          tag: card.tag.trim() || "Concept",
        })),
      });

      if (!result.success || !result.deck) {
        setErrors({ general: result.error ?? "Unable to save deck." });
        return;
      }

      addCustomDeck(result.deck);
      setCreatedDeck(result.deck);
      setErrors({});
      setTitle("");
      setDescription("");
      setCards([makeEmptyCard(1), makeEmptyCard(2)]);
      router.refresh();
    });
  }

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="space-y-6">
      {createdDeck && (
        <div
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 shadow-xs"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Badge label="Saved to Database" tone="emerald" size="md" />
              <h2 className="mt-2 text-lg font-bold text-emerald-950">
                &ldquo;{createdDeck.title}&rdquo; has been saved!
              </h2>
              <p className="mt-1 text-sm text-emerald-800">
                Persisted {createdDeck.cards.length} flashcards in{" "}
                <span className="font-semibold">{createdDeck.category}</span>{" "}
                ({createdDeck.isPublic ? "Public" : "Private to your account"}).
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button href={`/decks/${createdDeck.id}`} variant="success" size="sm">
                Study This Deck
              </Button>
              <Button
                href={`/dashboard/decks/${createdDeck.id}`}
                variant="outline"
                size="sm"
              >
                Edit Deck
              </Button>
              <Button href="/dashboard" variant="outline" size="sm">
                My Dashboard
              </Button>
            </div>
          </div>
        </div>
      )}

      {hasErrors && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800"
        >
          <p className="font-bold">Please fix the highlighted fields below:</p>
          <ul className="mt-1 list-inside list-disc space-y-0.5 text-xs">
            {errors.title && <li>{errors.title}</li>}
            {errors.estimatedMinutes && <li>{errors.estimatedMinutes}</li>}
            {errors.description && <li>{errors.description}</li>}
            {errors.cards && (
              <li>
                Complete all required question and answer fields in your
                flashcards.
              </li>
            )}
            {errors.general && <li>{errors.general}</li>}
          </ul>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Deck Title */}
          <div className="sm:col-span-2">
            <label
              htmlFor="deck-title"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              Deck Title <span className="text-rose-600">*</span>
            </label>
            <input
              id="deck-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
              }}
              placeholder="e.g., Digital Forensics & Incident Response"
              className={`w-full rounded-xl border px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                errors.title
                  ? "border-rose-400 bg-rose-50/40 focus:ring-rose-200"
                  : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-200"
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.title}
              </p>
            )}
          </div>

          {/* Category */}
          <div>
            <label
              htmlFor="deck-category"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              Category
            </label>
            <select
              id="deck-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as DeckCategory)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
            >
              {DECK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty */}
          <div>
            <label
              htmlFor="deck-difficulty"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              Difficulty Level
            </label>
            <select
              id="deck-difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
            >
              {DIFFICULTY_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Estimated Minutes */}
          <div>
            <label
              htmlFor="deck-minutes"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              Estimated Study Time (mins) <span className="text-rose-600">*</span>
            </label>
            <input
              id="deck-minutes"
              type="number"
              min={1}
              max={120}
              value={estimatedMinutes}
              onChange={(e) => {
                setEstimatedMinutes(e.target.value);
                if (errors.estimatedMinutes) {
                  setErrors((p) => ({ ...p, estimatedMinutes: undefined }));
                }
              }}
              className={`w-full rounded-xl border px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                errors.estimatedMinutes
                  ? "border-rose-400 bg-rose-50/40 focus:ring-rose-200"
                  : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-200"
              }`}
            />
            {errors.estimatedMinutes && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.estimatedMinutes}
              </p>
            )}
          </div>

          <CoverUpload value={coverImage} onChange={setCoverImage} />

          {/* Visibility */}
          <div className="flex flex-col justify-end">
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm">
              <input
                type="checkbox"
                checked={
                  user?.role === "ADMIN" || user?.role === "INSTRUCTOR"
                    ? true
                    : isPublic
                }
                disabled={user?.role === "ADMIN" || user?.role === "INSTRUCTOR"}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="font-medium text-slate-700">
                {user?.role === "ADMIN" || user?.role === "INSTRUCTOR"
                  ? "Publish to public curriculum library"
                  : "Make deck public (uncheck to keep private)"}
              </span>
            </label>
          </div>

          {/* Tags */}
          <div className="sm:col-span-2">
            <label
              htmlFor="deck-tags"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              Topic Tags (comma separated)
            </label>
            <input
              id="deck-tags"
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="e.g., Forensics, Memory Dump, Logs"
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
            />
          </div>

          {/* Description */}
          <div className="sm:col-span-2">
            <label
              htmlFor="deck-description"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              Deck Description <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="deck-description"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) {
                  setErrors((p) => ({ ...p, description: undefined }));
                }
              }}
              placeholder="Summarize what this deck covers and who it helps..."
              className={`w-full rounded-xl border px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                errors.description
                  ? "border-rose-400 bg-rose-50/40 focus:ring-rose-200"
                  : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-200"
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.description}
              </p>
            )}
          </div>
        </div>

        {/* Dynamic Cards Builder */}
        <div className="border-t border-slate-200 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Flashcards ({cards.length})
              </h3>
              <p className="text-xs text-slate-500">
                Minimum 2 cards required per deck.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={handleAddCard}>
              + Add Another Card
            </Button>
          </div>

          <div className="mt-4 space-y-4">
            {cards.map((card, index) => {
              const cardErr = errors.cards?.[index];
              return (
                <div
                  key={card.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Card #{index + 1}
                    </span>
                    {cards.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCard(index)}
                        className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                      >
                        Remove Card
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Question <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={card.question}
                        onChange={(e) =>
                          updateCard(index, "question", e.target.value)
                        }
                        placeholder="Front side prompt..."
                        className={`w-full rounded-xl border bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                          cardErr?.question
                            ? "border-rose-400 focus:ring-rose-200"
                            : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-200"
                        }`}
                      />
                      {cardErr?.question && (
                        <p className="mt-1 text-xs text-rose-600">
                          {cardErr.question}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Answer <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={card.answer}
                        onChange={(e) =>
                          updateCard(index, "answer", e.target.value)
                        }
                        placeholder="Back side explanation..."
                        className={`w-full rounded-xl border bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                          cardErr?.answer
                            ? "border-rose-400 focus:ring-rose-200"
                            : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-200"
                        }`}
                      />
                      {cardErr?.answer && (
                        <p className="mt-1 text-xs text-rose-600">
                          {cardErr.answer}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Optional Hint
                      </label>
                      <input
                        type="text"
                        value={card.hint}
                        onChange={(e) =>
                          updateCard(index, "hint", e.target.value)
                        }
                        placeholder="Memory cue..."
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Card Tag
                      </label>
                      <input
                        type="text"
                        value={card.tag}
                        onChange={(e) =>
                          updateCard(index, "tag", e.target.value)
                        }
                        placeholder="e.g., Protocol"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-5">
          <Button type="submit" variant="primary" size="lg" disabled={isPending}>
            {isPending ? "Saving Deck..." : "Create & Save Study Deck"}
          </Button>
        </div>
      </form>
    </div>
  );
}
