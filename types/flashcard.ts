export type DeckCategory =
  | "Cybersecurity"
  | "Computer Science"
  | "Web Development"
  | "Mathematics"
  | "Databases & Cloud";

export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  hint: string;
  tag: string;
}

export interface Deck {
  id: string;
  title: string;
  description: string;
  category: DeckCategory;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  author: string;
  coverImage: string;
  tags: string[];
  cards: Flashcard[];
  isCustom?: boolean;
}

export interface DeckProgress {
  knownIds: string[];
  unknownIds: string[];
  lastStudiedAt?: string;
}

export type SortOption = "recommended" | "alphabetical" | "most-cards" | "shortest-time";
