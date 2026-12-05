"use client";

import Link from "next/link";
import React, { useActionState, useState } from "react";
import {
  StudyActionState,
  updateDailyGoalAction,
} from "@/app/actions/study-actions";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Modal } from "./Modal";
import { ProgressBar } from "./ProgressBar";
import { StatCard } from "./StatCard";
import { useStudy } from "./StudyProvider";

const INITIAL_GOAL_STATE: StudyActionState = {};

export function ProgressDashboard() {
  const {
    decks,
    progressByDeck,
    favoriteDeckIds,
    dailyGoal,
    setDailyGoal,
    resetDeckProgress,
    toggleFavoriteDeck,
  } = useStudy();

  const [activeTab, setActiveTab] = useState<"studied" | "saved">("studied");
  const [goalDraft, setGoalDraft] = useState(String(dailyGoal));
  const [deckToReset, setDeckToReset] = useState<string | null>(null);

  const [goalState, goalFormAction, isGoalPending] = useActionState(
    async (prev: StudyActionState, formData: FormData) => {
      const res = await updateDailyGoalAction(prev, formData);
      if (res.success) {
        const parsed = Number(formData.get("dailyGoal"));
        if (Number.isFinite(parsed)) {
          await setDailyGoal(parsed);
        }
      }
      return res;
    },
    INITIAL_GOAL_STATE
  );

  const totalCards = decks.reduce((sum, d) => sum + d.cards.length, 0);
  const totalKnown = Object.values(progressByDeck).reduce(
    (sum, p) => sum + p.knownIds.length,
    0
  );
  const totalReview = Object.values(progressByDeck).reduce(
    (sum, p) => sum + p.unknownIds.length,
    0
  );

  const studiedDecks = decks.filter((d) => {
    const p = progressByDeck[d.id];
    return p && (p.knownIds.length > 0 || p.unknownIds.length > 0);
  });

  const savedDecks = decks.filter((d) => favoriteDeckIds.includes(d.id));
  const shownDecks = activeTab === "studied" ? studiedDecks : savedDecks;

  return (
    <div className="space-y-8">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Cards Mastered"
          value={totalKnown}
          sublabel={`Out of ${totalCards} total cards`}
          accent="emerald"
        />
        <StatCard
          label="Needs Review"
          value={totalReview}
          sublabel="Flagged for extra practice"
          accent="amber"
        />
        <StatCard
          label="Saved Decks"
          value={savedDecks.length}
          sublabel="Bookmarked for quick access"
          accent="indigo"
        />
        <StatCard
          label="Daily Goal"
          value={`${totalKnown}/${dailyGoal}`}
          sublabel={
            totalKnown >= dailyGoal
              ? "Daily target reached!"
              : `${dailyGoal - totalKnown} more to reach goal`
          }
          accent="slate"
        />
      </div>

      {/* Daily Goal & Overall Progress */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
          <h2 className="text-base font-bold text-slate-900">
            Overall Library Mastery
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Every time you flip a card and mark it Known or Needs Review, your
            mastery persists to your account in the database.
          </p>
          <div className="mt-5 space-y-4">
            <ProgressBar
              value={totalKnown}
              max={totalCards}
              label={`Total Mastered (${totalKnown}/${totalCards} cards)`}
              tone="emerald"
            />
            <ProgressBar
              value={totalKnown}
              max={dailyGoal}
              label={`Today's Study Target (${totalKnown}/${dailyGoal} cards)`}
              tone="indigo"
            />
          </div>
        </div>

        <form
          action={goalFormAction}
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Adjust Daily Goal
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Choose how many cards you aim to master per day (5–100).
            </p>
            <div className="mt-4">
              <label
                htmlFor="daily-goal"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Cards per day
              </label>
              <input
                id="daily-goal"
                name="dailyGoal"
                type="number"
                min={5}
                max={100}
                value={goalDraft}
                onChange={(e) => setGoalDraft(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={isGoalPending}
              >
                {isGoalPending ? "Saving..." : "Update Goal"}
              </Button>
              {goalState.success && goalState.message && (
                <span className="text-xs font-semibold text-emerald-600">
                  {goalState.message}
                </span>
              )}
            </div>
            {goalState.error && (
              <p className="text-xs font-medium text-rose-600">
                {goalState.error}
              </p>
            )}
          </div>
        </form>
      </div>

      {/* Studied & Saved Decks Breakdown */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setActiveTab("studied")}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === "studied"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Active Study Decks ({studiedDecks.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("saved")}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === "saved"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Saved Decks ({savedDecks.length})
            </button>
          </div>

          <Button href="/decks" variant="outline" size="sm">
            Explore All {decks.length} Decks
          </Button>
        </div>

        {shownDecks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm font-semibold text-slate-800">
              {activeTab === "studied"
                ? "You haven't studied any decks yet."
                : "You have no saved decks yet."}
            </p>
            <div className="mt-3">
              <Button href="/decks" variant="primary" size="sm">
                Browse Study Decks
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {shownDecks.map((deck) => {
              const p = progressByDeck[deck.id] ?? {
                knownIds: [],
                unknownIds: [],
              };
              const isSaved = favoriteDeckIds.includes(deck.id);

              return (
                <div
                  key={deck.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Badge label={deck.category} tone="indigo" />
                        <Link
                          href={`/decks/${deck.id}`}
                          className="mt-2 block text-base font-bold text-slate-900 hover:text-indigo-600"
                        >
                          {deck.title}
                        </Link>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFavoriteDeck(deck.id)}
                        className="text-xs font-semibold text-slate-500 hover:text-amber-600 cursor-pointer"
                      >
                        {isSaved ? "Unsave" : "Save"}
                      </button>
                    </div>

                    <div className="mt-4">
                      <ProgressBar
                        value={p.knownIds.length}
                        max={deck.cards.length}
                        label={`${p.knownIds.length}/${deck.cards.length} known • ${p.unknownIds.length} to review`}
                        tone="emerald"
                        height="sm"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs text-slate-400">
                      {p.lastStudiedAt
                        ? `Last studied: ${p.lastStudiedAt}`
                        : "Ready to start"}
                    </span>
                    <div className="flex items-center gap-2">
                      {(p.knownIds.length > 0 || p.unknownIds.length > 0) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeckToReset(deck.id)}
                        >
                          Reset
                        </Button>
                      )}
                      <Button
                        href={`/decks/${deck.id}`}
                        variant="primary"
                        size="sm"
                      >
                        Study
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <Modal
        isOpen={deckToReset !== null}
        title="Reset deck progress?"
        description="Your known and review marks for this deck will be cleared."
        onClose={() => setDeckToReset(null)}
        confirmLabel="Confirm Reset"
        onConfirm={() => {
          if (deckToReset) void resetDeckProgress(deckToReset);
          setDeckToReset(null);
        }}
      />
    </div>
  );
}
