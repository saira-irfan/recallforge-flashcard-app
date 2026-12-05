export type DeckCategory =
  | "Cybersecurity"
  | "Computer Science"
  | "Web Development"
  | "Mathematics"
  | "Databases & Cloud";

export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";

export type UserRole = "USER" | "INSTRUCTOR" | "ADMIN";

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  hint: string;
  tag: string;
  orderIndex?: number;
}

export interface Deck {
  id: string;
  slug?: string;
  title: string;
  description: string;
  category: DeckCategory;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  author: string;
  authorId?: string;
  coverImage: string;
  tags: string[];
  cards: Flashcard[];
  isCustom?: boolean;
  isPublic?: boolean;
  isOfficial?: boolean;
  isFeatured?: boolean;
}

export interface DeckProgress {
  knownIds: string[];
  unknownIds: string[];
  lastStudiedAt?: string;
}

export type SortOption =
  | "recommended"
  | "alphabetical"
  | "most-cards"
  | "shortest-time";
