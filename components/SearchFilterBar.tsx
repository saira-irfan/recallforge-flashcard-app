"use client";

import React from "react";
import { DECK_CATEGORIES, DIFFICULTY_LEVELS } from "@/lib/constants";
import { DeckCategory, DifficultyLevel, SortOption } from "@/types/flashcard";

export interface SearchFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: DeckCategory | "All";
  onCategoryChange: (value: DeckCategory | "All") => void;
  selectedDifficulty: DifficultyLevel | "All";
  onDifficultyChange: (value: DifficultyLevel | "All") => void;
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
  onResetFilters: () => void;
  totalResults: number;
}

export function SearchFilterBar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedDifficulty,
  onDifficultyChange,
  sortBy,
  onSortChange,
  onResetFilters,
  totalResults,
}: SearchFilterBarProps) {
  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedCategory !== "All" ||
    selectedDifficulty !== "All" ||
    sortBy !== "recommended";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Search */}
        <div className="sm:col-span-2 lg:col-span-1">
          <label
            htmlFor="deck-search"
            className="mb-1 block text-xs font-semibold text-slate-600"
          >
            Search Decks
          </label>
          <input
            id="deck-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search topic, tag, or keyword..."
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          />
        </div>

        {/* Category Filter */}
        <div>
          <label
            htmlFor="category-filter"
            className="mb-1 block text-xs font-semibold text-slate-600"
          >
            Category
          </label>
          <select
            id="category-filter"
            value={selectedCategory}
            onChange={(e) =>
              onCategoryChange(e.target.value as DeckCategory | "All")
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          >
            <option value="All">All Categories</option>
            {DECK_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Difficulty Filter */}
        <div>
          <label
            htmlFor="difficulty-filter"
            className="mb-1 block text-xs font-semibold text-slate-600"
          >
            Difficulty
          </label>
          <select
            id="difficulty-filter"
            value={selectedDifficulty}
            onChange={(e) =>
              onDifficultyChange(e.target.value as DifficultyLevel | "All")
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          >
            <option value="All">All Levels</option>
            {DIFFICULTY_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <div>
          <label
            htmlFor="sort-decks"
            className="mb-1 block text-xs font-semibold text-slate-600"
          >
            Sort By
          </label>
          <select
            id="sort-decks"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          >
            <option value="recommended">Recommended Order</option>
            <option value="alphabetical">Title (A → Z)</option>
            <option value="most-cards">Most Cards</option>
            <option value="shortest-time">Shortest Study Time</option>
          </select>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <p className="text-xs font-medium text-slate-500">
          Showing <span className="font-bold text-slate-900">{totalResults}</span>{" "}
          study {totalResults === 1 ? "deck" : "decks"}
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            Reset all filters
          </button>
        )}
      </div>
    </div>
  );
}
