import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireSession, validationError } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";

const toggleSchema = z.object({
  deckId: z.string().trim().min(1, "Deck ID is required."),
});

export async function GET() {
  try {
    const { session, response } = await requireSession();
    if (response || !session) return response!;

    const saved = await prisma.savedDeck.findMany({
      where: { userId: session.user.id },
      select: { deckId: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ savedDecks: saved }, { status: 200 });
  } catch (error) {
    console.error("GET /api/saved-decks failed:", error);
    return jsonError("Internal server error while loading saved decks.", 500);
  }
}

export async function POST(request: Request) {
  try {
    const { session, response } = await requireSession();
    if (response || !session) return response!;

    const body = await request.json().catch(() => null);
    if (!body) {
      return jsonError("Invalid JSON request body.", 400);
    }

    const parsed = toggleSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }

    const deck = await prisma.deck.findUnique({
      where: { id: parsed.data.deckId },
      select: { id: true, isPublic: true, authorId: true },
    });

    if (!deck) {
      return jsonError("Deck not found.", 404);
    }

    if (
      !deck.isPublic &&
      deck.authorId !== session.user.id &&
      session.user.role !== "ADMIN"
    ) {
      return jsonError("Forbidden. You cannot save another user's private deck.", 403);
    }

    const existing = await prisma.savedDeck.findUnique({
      where: {
        userId_deckId: {
          userId: session.user.id,
          deckId: deck.id,
        },
      },
    });

    if (existing) {
      await prisma.savedDeck.delete({ where: { id: existing.id } });
      return NextResponse.json({ saved: false, deckId: deck.id }, { status: 200 });
    }

    await prisma.savedDeck.create({
      data: { userId: session.user.id, deckId: deck.id },
    });
    return NextResponse.json({ saved: true, deckId: deck.id }, { status: 201 });
  } catch (error) {
    console.error("POST /api/saved-decks failed:", error);
    return jsonError("Internal server error while toggling saved deck.", 500);
  }
}
