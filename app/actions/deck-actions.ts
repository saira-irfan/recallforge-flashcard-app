"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { deckInclude, mapPrismaDeck } from "@/lib/deck-service";
import { prisma } from "@/lib/prisma";
import {
  createDeckSchema,
  flashcardInputSchema,
  updateDeckSchema,
} from "@/lib/validations";
import { Deck } from "@/types/flashcard";

export interface DeckActionResult {
  success: boolean;
  error?: string;
  deck?: Deck;
}

export async function createDeckAction(payload: {
  title: string;
  description: string;
  category: string;
  difficulty: string;
  estimatedMinutes: number;
  isPublic?: boolean;
  coverImage?: string;
  tags: string[];
  cards: { question: string; answer: string; hint?: string; tag?: string }[];
}): Promise<DeckActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "You must be logged in to create a deck." };
  }

  const parsed = createDeckSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid deck input.",
    };
  }

  const {
    title,
    description,
    category,
    difficulty,
    estimatedMinutes,
    isPublic,
    coverImage,
    tags,
    cards,
  } = parsed.data;

  const slugBase = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const slug = `${slugBase || "deck"}-${Date.now().toString(36)}`;
  const isOfficial =
    session.user.role === "ADMIN" || session.user.role === "INSTRUCTOR";
  const resolvedTags = tags.length > 0 ? tags : [category];

  const created = await prisma.deck.create({
    data: {
      slug,
      title,
      description,
      category,
      difficulty,
      estimatedMinutes,
      coverImage: coverImage ?? "/images/decks/custom-deck.svg",
      isOfficial,
      isFeatured: false,
      isPublic: isOfficial ? true : Boolean(isPublic),
      authorId: session.user.id,
      tags: {
        connectOrCreate: resolvedTags.map((name) => ({
          where: { name },
          create: { name },
        })),
      },
      cards: {
        create: cards.map((card, index) => ({
          question: card.question,
          answer: card.answer,
          hint: card.hint || "Review the core concept from your notes.",
          tag: card.tag || "Concept",
          orderIndex: index,
        })),
      },
    },
    include: deckInclude,
  });

  revalidatePath("/");
  revalidatePath("/decks");
  revalidatePath("/dashboard");
  revalidatePath("/instructor");
  revalidatePath("/admin");

  return { success: true, deck: mapPrismaDeck(created) };
}

export async function updateDeckAction(
  deckId: string,
  formData: FormData
): Promise<DeckActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized." };
  }

  const existing = await prisma.deck.findUnique({
    where: { id: deckId },
    select: { id: true, authorId: true, slug: true },
  });
  if (!existing) {
    return { success: false, error: "Deck not found." };
  }

  if (
    existing.authorId !== session.user.id &&
    session.user.role !== "ADMIN"
  ) {
    return { success: false, error: "Forbidden. You do not own this deck." };
  }

  const parsed = updateDeckSchema.safeParse({
    title: formData.get("title") ?? undefined,
    description: formData.get("description") ?? undefined,
    category: formData.get("category") ?? undefined,
    difficulty: formData.get("difficulty") ?? undefined,
    estimatedMinutes: formData.get("estimatedMinutes") ?? undefined,
    coverImage: formData.get("coverImage") || undefined,
    isPublic: formData.has("isPublic")
      ? formData.get("isPublic") === "true" || formData.get("isPublic") === "on"
      : undefined,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid deck details.",
    };
  }

  const updated = await prisma.deck.update({
    where: { id: deckId },
    data: {
      ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
      ...(parsed.data.description !== undefined
        ? { description: parsed.data.description }
        : {}),
      ...(parsed.data.category !== undefined
        ? { category: parsed.data.category }
        : {}),
      ...(parsed.data.difficulty !== undefined
        ? { difficulty: parsed.data.difficulty }
        : {}),
      ...(parsed.data.estimatedMinutes !== undefined
        ? { estimatedMinutes: parsed.data.estimatedMinutes }
        : {}),
      ...(parsed.data.isPublic !== undefined
        ? { isPublic: parsed.data.isPublic }
        : {}),
      ...(parsed.data.coverImage !== undefined
        ? { coverImage: parsed.data.coverImage }
        : {}),
    },
    include: deckInclude,
  });

  revalidatePath("/decks");
  revalidatePath(`/decks/${existing.id}`);
  revalidatePath(`/decks/${existing.slug}`);
  revalidatePath("/dashboard");
  revalidatePath("/instructor");
  revalidatePath("/admin");

  return { success: true, deck: mapPrismaDeck(updated) };
}

export async function deleteDeckAction(formData: FormData): Promise<DeckActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized." };
  }

  const deckId = String(formData.get("deckId") ?? "").trim();
  if (!deckId) {
    return { success: false, error: "Deck ID is required." };
  }

  const existing = await prisma.deck.findUnique({
    where: { id: deckId },
    select: { id: true, authorId: true },
  });
  if (!existing) {
    return { success: false, error: "Deck not found." };
  }

  if (
    existing.authorId !== session.user.id &&
    session.user.role !== "ADMIN"
  ) {
    return { success: false, error: "Forbidden. You can only delete your own decks." };
  }

  await prisma.deck.delete({ where: { id: deckId } });

  revalidatePath("/");
  revalidatePath("/decks");
  revalidatePath("/dashboard");
  revalidatePath("/instructor");
  revalidatePath("/admin");

  return { success: true };
}

export async function addCardAction(formData: FormData): Promise<DeckActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized." };
  }

  const deckId = String(formData.get("deckId") ?? "").trim();
  const deck = await prisma.deck.findUnique({
    where: { id: deckId },
    select: { id: true, slug: true, authorId: true, _count: { select: { cards: true } } },
  });

  if (!deck) {
    return { success: false, error: "Deck not found." };
  }

  if (deck.authorId !== session.user.id && session.user.role !== "ADMIN") {
    return { success: false, error: "Forbidden. You can only edit your own decks." };
  }

  const parsed = flashcardInputSchema.safeParse({
    question: String(formData.get("question") ?? ""),
    answer: String(formData.get("answer") ?? ""),
    hint: String(formData.get("hint") ?? ""),
    tag: String(formData.get("tag") ?? "Concept"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid card fields.",
    };
  }

  await prisma.flashcard.create({
    data: {
      deckId: deck.id,
      question: parsed.data.question,
      answer: parsed.data.answer,
      hint: parsed.data.hint || "Review the core concept.",
      tag: parsed.data.tag || "Concept",
      orderIndex: deck._count.cards,
    },
  });

  revalidatePath(`/decks/${deck.id}`);
  revalidatePath(`/decks/${deck.slug}`);
  revalidatePath(`/dashboard/decks/${deck.id}`);

  return { success: true };
}

export async function deleteCardAction(formData: FormData): Promise<DeckActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized." };
  }

  const cardId = String(formData.get("cardId") ?? "").trim();
  const card = await prisma.flashcard.findUnique({
    where: { id: cardId },
    include: { deck: { select: { id: true, slug: true, authorId: true } } },
  });

  if (!card) {
    return { success: false, error: "Card not found." };
  }

  if (
    card.deck.authorId !== session.user.id &&
    session.user.role !== "ADMIN"
  ) {
    return { success: false, error: "Forbidden." };
  }

  const total = await prisma.flashcard.count({ where: { deckId: card.deck.id } });
  if (total <= 2) {
    return { success: false, error: "A deck must have at least 2 cards." };
  }

  await prisma.flashcard.delete({ where: { id: cardId } });

  revalidatePath(`/decks/${card.deck.id}`);
  revalidatePath(`/decks/${card.deck.slug}`);
  revalidatePath(`/dashboard/decks/${card.deck.id}`);

  return { success: true };
}
