import { Prisma } from "@prisma/client";
import { prisma, idOrSlug as idOrSlugWhere } from "@/lib/prisma";
import {
  Deck,
  DeckCategory,
  DeckProgress,
  DifficultyLevel,
} from "@/types/flashcard";

export const deckInclude = {
  author: {
    select: {
      id: true,
      name: true,
      role: true,
    },
  },
  tags: {
    select: {
      name: true,
    },
  },
  cards: {
    orderBy: {
      orderIndex: "asc" as const,
    },
    select: {
      id: true,
      question: true,
      answer: true,
      hint: true,
      tag: true,
      orderIndex: true,
    },
  },
} satisfies Prisma.DeckInclude;

export type DeckWithRelations = Prisma.DeckGetPayload<{
  include: typeof deckInclude;
}>;

export function mapPrismaDeck(record: DeckWithRelations): Deck {
  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    description: record.description,
    category: record.category as DeckCategory,
    difficulty: record.difficulty as DifficultyLevel,
    estimatedMinutes: record.estimatedMinutes,
    author: record.author.name,
    authorId: record.authorId,
    coverImage: record.coverImage,
    tags: record.tags.map((t) => t.name),
    isCustom: !record.isOfficial,
    isPublic: record.isPublic,
    isOfficial: record.isOfficial,
    isFeatured: record.isFeatured,
    cards: record.cards.map((c) => ({
      id: c.id,
      question: c.question,
      answer: c.answer,
      hint: c.hint,
      tag: c.tag,
      orderIndex: c.orderIndex,
    })),
  };
}

export async function getVisibleDecksForUser(userId?: string, role?: string) {
  const where: Prisma.DeckWhereInput =
    role === "ADMIN"
      ? {}
      : userId
        ? {
            OR: [{ isPublic: true }, { authorId: userId }],
          }
        : { isPublic: true };

  const rows = await prisma.deck.findMany({
    where,
    include: deckInclude,
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
  });

  return rows.map(mapPrismaDeck);
}

export async function getDeckForViewer(
  idOrSlug: string,
  userId?: string,
  role?: string
): Promise<{ deck: Deck | null; forbidden: boolean }> {
  const record = await prisma.deck.findFirst({
    where: idOrSlugWhere(idOrSlug),
    include: deckInclude,
  });

  if (!record) {
    return { deck: null, forbidden: false };
  }

  const canView =
    record.isPublic || role === "ADMIN" || (userId && record.authorId === userId);

  if (!canView) {
    return { deck: null, forbidden: true };
  }

  return { deck: mapPrismaDeck(record), forbidden: false };
}

export async function getUserStudySnapshot(userId: string) {
  const [user, progressRows, savedRows] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { dailyGoal: true },
    }),
    prisma.cardProgress.findMany({
      where: { userId },
      select: {
        deckId: true,
        cardId: true,
        status: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.savedDeck.findMany({
      where: { userId },
      select: { deckId: true },
    }),
  ]);

  const progressByDeck: Record<string, DeckProgress> = {};
  for (const row of progressRows) {
    if (!progressByDeck[row.deckId]) {
      progressByDeck[row.deckId] = {
        knownIds: [],
        unknownIds: [],
        lastStudiedAt: row.updatedAt.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
      };
    }
    if (row.status === "KNOWN") {
      progressByDeck[row.deckId].knownIds.push(row.cardId);
    } else {
      progressByDeck[row.deckId].unknownIds.push(row.cardId);
    }
  }

  return {
    dailyGoal: user?.dailyGoal ?? 20,
    progressByDeck,
    favoriteDeckIds: savedRows.map((r) => r.deckId),
  };
}
