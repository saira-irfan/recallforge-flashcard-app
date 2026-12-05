import { DeckCategory, DifficultyLevel } from "@/types/flashcard";

export const DECK_CATEGORIES: DeckCategory[] = [
  "Cybersecurity",
  "Computer Science",
  "Web Development",
  "Mathematics",
  "Databases & Cloud",
];

export const DIFFICULTY_LEVELS: DifficultyLevel[] = [
  "Beginner",
  "Intermediate",
  "Advanced",
];

export const ROLE_HOME: Record<string, string> = {
  ADMIN: "/admin",
  INSTRUCTOR: "/instructor",
  USER: "/dashboard",
};
