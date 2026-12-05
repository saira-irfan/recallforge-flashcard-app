import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { jsonError, requireSession, validationError } from "@/lib/api-helpers";
import { prisma, idOrSlug as idOrSlugWhere } from "@/lib/prisma";
import { flashcardInputSchema } from "@/lib/validations";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;
    const session = await auth();

    const deck = await prisma.deck.findFirst({
      where: idOrSlugWhere(id),
      select: {
        id: true,
        isPublic: true,
        authorId: true,
        cards: { orderBy: { orderIndex: "asc" } },
      },
    });

    if (!deck) {
      return jsonError("Deck not found.", 404);
    }

    if (!deck.isPublic) {
      if (!session?.user?.id) {
        return jsonError("Unauthorized. Please log in to view cards.", 401);
      }
      if (deck.authorId !== session.user.id && session.user.role !== "ADMIN") {
        return jsonError("Forbidden. You cannot access this private deck.", 403);
      }
    }

    return NextResponse.json({ cards: deck.cards }, { status: 200 });
  } catch (error) {
    console.error("GET /api/decks/[id]/cards failed:", error);
    return jsonError("Internal server error while fetching cards.", 500);
  }
}

export async function POST(request: Request, { params }: RouteContext) {
  try {
    const { session, response } = await requireSession();
    if (response || !session) return response!;

    const { id } = await params;
    const deck = await prisma.deck.findFirst({
      where: idOrSlugWhere(id),
      select: { id: true, authorId: true, _count: { select: { cards: true } } },
    });

    if (!deck) {
      return jsonError("Deck not found.", 404);
    }

    if (deck.authorId !== session.user.id && session.user.role !== "ADMIN") {
      return jsonError(
        "Forbidden. Only the deck owner or an admin can add flashcards.",
        403
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return jsonError("Invalid JSON request body.", 400);
    }

    const parsed = flashcardInputSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }

    const card = await prisma.flashcard.create({
      data: {
        deckId: deck.id,
        question: parsed.data.question,
        answer: parsed.data.answer,
        hint: parsed.data.hint || "Review the key concept.",
        tag: parsed.data.tag || "Concept",
        orderIndex: deck._count.cards,
      },
    });

    return NextResponse.json({ card }, { status: 201 });
  } catch (error) {
    console.error("POST /api/decks/[id]/cards failed:", error);
    return jsonError("Internal server error while adding flashcard.", 500);
  }
}
