"use client";

import React, { useState } from "react";
import { DeckCategory, DifficultyLevel, SortOption } from "@/types/flashcard";
import { Button } from "./Button";
import { DeckCard } from "./DeckCard";
import { SearchFilterBar } from "./SearchFilterBar";
import { useStudy } from "./StudyProvider";

export interface DeckExplorerProps {
  initialCategory?: DeckCategory | "All";
}

export function DeckExplorer({ initialCategory = "All" }: DeckExplorerProps) {
  const { decks, progressByDeck, favoriteDeckIds, toggleFavoriteDeck } =
    useStudy();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    DeckCategory | "All"
  >(initialCategory);
  const [selectedDifficulty, setSelectedDifficulty] = useState<
    DifficultyLevel | "All"
  >("All");
  const [sortBy, setSortBy] = useState<SortOption>("recommended");

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredDecks = decks
    .filter((deck) => {
      if (selectedCategory !== "All" && deck.category !== selectedCategory) {
        return false;
      }
      if (
        selectedDifficulty !== "All" &&
        deck.difficulty !== selectedDifficulty
      ) {
        return false;
      }
      if (!normalizedQuery) return true;

      const haystack = [
        deck.title,
        deck.description,
        deck.category,
        deck.author,
        ...deck.tags,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    })
    .sort((a, b) => {
      if (sortBy === "alphabetical") {
        return a.title.localeCompare(b.title);
      }
      if (sortBy === "most-cards") {
        return b.cards.length - a.cards.length;
      }
      if (sortBy === "shortest-time") {
        return a.estimatedMinutes - b.estimatedMinutes;
      }
      return 0;
    });

  function handleResetFilters() {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedDifficulty("All");
    setSortBy("recommended");
  }

  return (
    <div className="space-y-6">
      <SearchFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        selectedDifficulty={selectedDifficulty}
        onDifficultyChange={setSelectedDifficulty}
        sortBy={sortBy}
        onSortChange={setSortBy}
        onResetFilters={handleResetFilters}
        totalResults={filteredDecks.length}
      />

      {filteredDecks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <h3 className="text-base font-bold text-slate-900">
            No matching study decks found
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Try clearing your search term or switching category and difficulty
            filters.
          </p>
          <div className="mt-4">
            <Button variant="outline" size="sm" onClick={handleResetFilters}>
              Clear Filters
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredDecks.map((deck) => {
            const progress = progressByDeck[deck.id];
            return (
              <DeckCard
                key={deck.id}
                deck={deck}
                variant="standard"
                knownCount={progress?.knownIds.length ?? 0}
                unknownCount={progress?.unknownIds.length ?? 0}
                isFavorite={favoriteDeckIds.includes(deck.id)}
                onToggleFavorite={toggleFavoriteDeck}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
