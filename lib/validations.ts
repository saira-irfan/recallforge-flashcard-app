import { z } from "zod";
import { DECK_CATEGORIES, DIFFICULTY_LEVELS } from "./constants";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(80, "Name is too long."),
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .email("Please enter a valid email address.")
    .toLowerCase(),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters long.")
    .max(100, "Password is too long."),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .email("Please enter a valid email address.")
    .toLowerCase(),
  password: z.string().min(1, "Password is required."),
});

export const flashcardInputSchema = z.object({
  question: z
    .string()
    .trim()
    .min(5, "Question must be at least 5 characters.")
    .max(500, "Question is too long."),
  answer: z
    .string()
    .trim()
    .min(3, "Answer must be at least 3 characters.")
    .max(1500, "Answer is too long."),
  hint: z.string().trim().max(300).optional().default(""),
  tag: z.string().trim().max(50).optional().default("Concept"),
});

// Cover image: a built-in SVG or an image we uploaded to Cloudinary.
export const coverImageSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => v.startsWith("/images/decks/") || v.startsWith("https://res.cloudinary.com/"),
    "Cover image must be a built-in image or a Cloudinary upload."
  );

export const createDeckSchema = z.object({
  coverImage: coverImageSchema.optional(),
  title: z
    .string()
    .trim()
    .min(4, "Deck title must be at least 4 characters long.")
    .max(120, "Title is too long."),
  description: z
    .string()
    .trim()
    .min(15, "Description must be at least 15 characters.")
    .max(600, "Description is too long."),
  category: z.enum(DECK_CATEGORIES as [string, ...string[]]),
  difficulty: z.enum(DIFFICULTY_LEVELS as [string, ...string[]]),
  estimatedMinutes: z.coerce
    .number()
    .int()
    .min(1, "Estimated time must be at least 1 minute.")
    .max(120, "Estimated time must be at most 120 minutes."),
  isPublic: z.boolean().optional().default(false),
  tags: z.array(z.string().trim().min(1).max(30)).max(10).optional().default([]),
  cards: z
    .array(flashcardInputSchema)
    .min(2, "A deck needs at least 2 flashcards.")
    .max(100, "Maximum 100 cards per deck."),
});

export const updateDeckSchema = z.object({
  coverImage: coverImageSchema.optional(),
  title: z.string().trim().min(4).max(120).optional(),
  description: z.string().trim().min(15).max(600).optional(),
  category: z.enum(DECK_CATEGORIES as [string, ...string[]]).optional(),
  difficulty: z.enum(DIFFICULTY_LEVELS as [string, ...string[]]).optional(),
  estimatedMinutes: z.coerce.number().int().min(1).max(120).optional(),
  isPublic: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isOfficial: z.boolean().optional(),
  tags: z.array(z.string().trim().min(1).max(30)).max(10).optional(),
});

export const progressUpdateSchema = z.object({
  deckId: z.string().trim().min(1, "Deck ID is required."),
  cardId: z.string().trim().min(1, "Card ID is required."),
  status: z.enum(["KNOWN", "REVIEW"]),
});

export const dailyGoalSchema = z.object({
  dailyGoal: z.coerce
    .number()
    .int()
    .min(5, "Daily goal must be at least 5.")
    .max(100, "Daily goal must be at most 100."),
});

export const adminUpdateUserRoleSchema = z.object({
  role: z.enum(["USER", "INSTRUCTOR", "ADMIN"]),
});
