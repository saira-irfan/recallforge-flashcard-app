"use client";

import React, { createContext, useContext, useState } from "react";
import { INITIAL_DECKS } from "@/data/decks";
import { Deck, DeckProgress } from "@/types/flashcard";

interface StudyContextValue {
  decks: Deck[];
  progressByDeck: Record<string, DeckProgress>;
  favoriteDeckIds: string[];
  dailyGoal: number;
  setDailyGoal: (goal: number) => void;
  markCardKnown: (deckId: string, cardId: string) => void;
  markCardUnknown: (deckId: string, cardId: string) => void;
  resetDeckProgress: (deckId: string) => void;
  toggleFavoriteDeck: (deckId: string) => void;
  addCustomDeck: (deck: Deck) => void;
}

const StudyContext = createContext<StudyContextValue | null>(null);

const DEFAULT_PROGRESS: Record<string, DeckProgress> = {
  "network-security-essentials": {
    knownIds: ["ns-1", "ns-2", "ns-3"],
    unknownIds: ["ns-4"],
    lastStudiedAt: "Today",
  },
  "nextjs-app-router": {
    knownIds: ["nx-1", "nx-2", "nx-3", "nx-4"],
    unknownIds: [],
    lastStudiedAt: "Yesterday",
  },
  "data-structures-algorithms": {
    knownIds: ["ds-1", "ds-2"],
    unknownIds: ["ds-3", "ds-5"],
    lastStudiedAt: "2 days ago",
  },
};

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [customDecks, setCustomDecks] = useState<Deck[]>([]);
  const [progressByDeck, setProgressByDeck] =
    useState<Record<string, DeckProgress>>(DEFAULT_PROGRESS);
  const [favoriteDeckIds, setFavoriteDeckIds] = useState<string[]>([
    "network-security-essentials",
    "nextjs-app-router",
  ]);
  const [dailyGoal, setDailyGoal] = useState<number>(20);

  const decks = [...customDecks, ...INITIAL_DECKS];

  function markCardKnown(deckId: string, cardId: string) {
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
  }

  function markCardUnknown(deckId: string, cardId: string) {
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
  }

  function resetDeckProgress(deckId: string) {
    setProgressByDeck((prev) => {
      const next = { ...prev };
      delete next[deckId];
      return next;
    });
  }

  function toggleFavoriteDeck(deckId: string) {
    setFavoriteDeckIds((prev) =>
      prev.includes(deckId)
        ? prev.filter((id) => id !== deckId)
        : [...prev, deckId]
    );
  }

  function addCustomDeck(deck: Deck) {
    setCustomDecks((prev) => [deck, ...prev]);
    setFavoriteDeckIds((prev) => [deck.id, ...prev]);
  }

  return (
    <StudyContext.Provider
      value={{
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
