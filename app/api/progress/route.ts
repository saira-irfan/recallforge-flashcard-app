import { NextRequest, NextResponse } from "next/server";
import { jsonError, requireSession, validationError } from "@/lib/api-helpers";
import { getUserStudySnapshot } from "@/lib/deck-service";
import { prisma } from "@/lib/prisma";
import { dailyGoalSchema, progressUpdateSchema } from "@/lib/validations";

export async function GET() {
  try {
    const { session, response } = await requireSession();
    if (response || !session) return response!;

    const snapshot = await getUserStudySnapshot(session.user.id);
    return NextResponse.json(snapshot, { status: 200 });
  } catch (error) {
    console.error("GET /api/progress failed:", error);
    return jsonError("Internal server error while loading progress.", 500);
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

    const parsed = progressUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }

    const { deckId, cardId, status } = parsed.data;
    const card = await prisma.flashcard.findUnique({
      where: { id: cardId },
      include: { deck: { select: { id: true, isPublic: true, authorId: true } } },
    });

    if (!card || card.deck.id !== deckId) {
      return jsonError("Flashcard or deck not found.", 404);
    }

    if (
      !card.deck.isPublic &&
      card.deck.authorId !== session.user.id &&
      session.user.role !== "ADMIN"
    ) {
      return jsonError("Forbidden. You cannot record progress on a private deck.", 403);
    }

    const progress = await prisma.cardProgress.upsert({
      where: {
        userId_cardId: {
          userId: session.user.id,
          cardId,
        },
      },
      update: { status },
      create: {
        userId: session.user.id,
        deckId,
        cardId,
        status,
      },
    });

    return NextResponse.json({ progress }, { status: 200 });
  } catch (error) {
    console.error("POST /api/progress failed:", error);
    return jsonError("Internal server error while saving progress.", 500);
  }
}

export async function PATCH(request: Request) {
  try {
    const { session, response } = await requireSession();
    if (response || !session) return response!;

    const body = await request.json().catch(() => null);
    if (!body) {
      return jsonError("Invalid JSON request body.", 400);
    }

    const parsed = dailyGoalSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }

    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: { dailyGoal: parsed.data.dailyGoal },
      select: { id: true, dailyGoal: true },
    });

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/progress failed:", error);
    return jsonError("Internal server error while updating daily goal.", 500);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { session, response } = await requireSession();
    if (response || !session) return response!;

    const deckId = request.nextUrl.searchParams.get("deckId")?.trim();
    if (!deckId) {
      return jsonError("Query parameter deckId is required.", 400);
    }

    await prisma.cardProgress.deleteMany({
      where: {
        userId: session.user.id,
        deckId,
      },
    });

    return NextResponse.json(
      { message: "Deck progress reset successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE /api/progress failed:", error);
    return jsonError("Internal server error while resetting progress.", 500);
  }
}
