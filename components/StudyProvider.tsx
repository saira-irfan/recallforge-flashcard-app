"use client";

import React, { createContext, useContext, useState } from "react";
import { Deck, DeckProgress, UserRole } from "@/types/flashcard";

export interface SessionUserSummary {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface StudyProviderProps {
  children: React.ReactNode;
  sessionUser: SessionUserSummary | null;
  initialDecks: Deck[];
  initialProgressByDeck: Record<string, DeckProgress>;
  initialFavoriteDeckIds: string[];
  initialDailyGoal: number;
}

interface StudyContextValue {
  user: SessionUserSummary | null;
  isAuthenticated: boolean;
  decks: Deck[];
  progressByDeck: Record<string, DeckProgress>;
  favoriteDeckIds: string[];
  dailyGoal: number;
  setDailyGoal: (goal: number) => Promise<void>;
  markCardKnown: (deckId: string, cardId: string) => Promise<void>;
  markCardUnknown: (deckId: string, cardId: string) => Promise<void>;
  resetDeckProgress: (deckId: string) => Promise<void>;
  toggleFavoriteDeck: (deckId: string) => Promise<void>;
  addCustomDeck: (deck: Deck) => void;
}

const StudyContext = createContext<StudyContextValue | null>(null);

export function StudyProvider({
  children,
  sessionUser,
  initialDecks,
  initialProgressByDeck,
  initialFavoriteDeckIds,
  initialDailyGoal,
}: StudyProviderProps) {
  const [decks, setDecks] = useState<Deck[]>(initialDecks);
  const [progressByDeck, setProgressByDeck] = useState<
    Record<string, DeckProgress>
  >(initialProgressByDeck);
  const [favoriteDeckIds, setFavoriteDeckIds] = useState<string[]>(
    initialFavoriteDeckIds
  );
  const [dailyGoal, setDailyGoalState] = useState<number>(initialDailyGoal);

  const isAuthenticated = Boolean(sessionUser?.id);

  async function setDailyGoal(goal: number) {
    setDailyGoalState(goal);
    if (!isAuthenticated) return;
    await fetch("/api/progress", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dailyGoal: goal }),
    }).catch(() => null);
  }

  async function markCardKnown(deckId: string, cardId: string) {
    setProgressByDeck((prev) => {
      const current = prev[deckId] ?? { knownIds: [], unknownIds: [] };
      const knownIds = current.knownIds.includes(cardId)
        ? current.knownIds
        : [...current.knownIds, cardId];
      const unknownIds = current.unknownIds.filter((id) => id !== cardId);
      return {
        ...prev,
        [deckId]: {
          knownIds,
          unknownIds,
          lastStudiedAt: "Just now",
        },
      };
    });

    if (!isAuthenticated) return;
    await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deckId, cardId, status: "KNOWN" }),
    }).catch(() => null);
  }

  async function markCardUnknown(deckId: string, cardId: string) {
    setProgressByDeck((prev) => {
      const current = prev[deckId] ?? { knownIds: [], unknownIds: [] };
      const unknownIds = current.unknownIds.includes(cardId)
        ? current.unknownIds
        : [...current.unknownIds, cardId];
      const knownIds = current.knownIds.filter((id) => id !== cardId);
      return {
        ...prev,
        [deckId]: {
          knownIds,
          unknownIds,
          lastStudiedAt: "Just now",
        },
      };
    });

    if (!isAuthenticated) return;
    await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deckId, cardId, status: "REVIEW" }),
    }).catch(() => null);
  }

  async function resetDeckProgress(deckId: string) {
    setProgressByDeck((prev) => {
      const next = { ...prev };
      delete next[deckId];
      return next;
    });

    if (!isAuthenticated) return;
    await fetch(`/api/progress?deckId=${encodeURIComponent(deckId)}`, {
      method: "DELETE",
    }).catch(() => null);
  }

  async function toggleFavoriteDeck(deckId: string) {
    setFavoriteDeckIds((prev) =>
      prev.includes(deckId)
        ? prev.filter((id) => id !== deckId)
        : [...prev, deckId]
    );

    if (!isAuthenticated) return;
    await fetch("/api/saved-decks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deckId }),
    }).catch(() => null);
  }

  function addCustomDeck(deck: Deck) {
    setDecks((prev) => [deck, ...prev]);
  }

  return (
    <StudyContext.Provider
      value={{
        user: sessionUser,
        isAuthenticated,
        decks,
        progressByDeck,
        favoriteDeckIds,
        dailyGoal,
        setDailyGoal,
        markCardKnown,
        markCardUnknown,
        resetDeckProgress,
        toggleFavoriteDeck,
        addCustomDeck,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy(): StudyContextValue {
  const ctx = useContext(StudyContext);
  if (!ctx) {
    throw new Error("useStudy must be used within a StudyProvider");
  }
  return ctx;
}
