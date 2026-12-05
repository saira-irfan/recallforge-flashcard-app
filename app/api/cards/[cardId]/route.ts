import { NextResponse } from "next/server";
import { jsonError, requireSession, validationError } from "@/lib/api-helpers";
import { prisma, isObjectId } from "@/lib/prisma";
import { flashcardInputSchema } from "@/lib/validations";

interface RouteContext {
  params: Promise<{ cardId: string }>;
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const { session, response } = await requireSession();
    if (response || !session) return response!;

    const { cardId } = await params;
    if (!isObjectId(cardId)) return jsonError("Card not found", 404);
    const existing = await prisma.flashcard.findUnique({
      where: { id: cardId },
      include: { deck: { select: { authorId: true } } },
    });

    if (!existing) {
      return jsonError("Flashcard not found.", 404);
    }

    if (
      existing.deck.authorId !== session.user.id &&
      session.user.role !== "ADMIN"
    ) {
      return jsonError("Forbidden. You can only edit cards in your own decks.", 403);
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return jsonError("Invalid JSON request body.", 400);
    }

    const parsed = flashcardInputSchema.partial().safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }

    const updated = await prisma.flashcard.update({
      where: { id: cardId },
      data: parsed.data,
    });

    return NextResponse.json({ card: updated }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/cards/[cardId] failed:", error);
    return jsonError("Internal server error while updating flashcard.", 500);
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const { session, response } = await requireSession();
    if (response || !session) return response!;

    const { cardId } = await params;
    if (!isObjectId(cardId)) return jsonError("Card not found", 404);
    const existing = await prisma.flashcard.findUnique({
      where: { id: cardId },
      include: { deck: { select: { id: true, authorId: true } } },
    });

    if (!existing) {
      return jsonError("Flashcard not found.", 404);
    }

    if (
      existing.deck.authorId !== session.user.id &&
      session.user.role !== "ADMIN"
    ) {
      return jsonError("Forbidden. You can only delete cards in your own decks.", 403);
    }

    const count = await prisma.flashcard.count({
      where: { deckId: existing.deck.id },
    });
    if (count <= 2) {
      return jsonError("A deck must keep at least 2 flashcards.", 400);
    }

    await prisma.flashcard.delete({ where: { id: cardId } });
    return NextResponse.json({ message: "Flashcard deleted." }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/cards/[cardId] failed:", error);
    return jsonError("Internal server error while deleting flashcard.", 500);
  }
}
