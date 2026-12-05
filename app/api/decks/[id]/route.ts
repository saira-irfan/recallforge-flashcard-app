import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { jsonError, requireSession, validationError } from "@/lib/api-helpers";
import { deckInclude, mapPrismaDeck } from "@/lib/deck-service";
import { prisma, idOrSlug as idOrSlugWhere } from "@/lib/prisma";
import { updateDeckSchema } from "@/lib/validations";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function findDeckByIdOrSlug(idOrSlug: string) {
  return prisma.deck.findFirst({
    where: idOrSlugWhere(idOrSlug),
    include: deckInclude,
  });
}

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;
    const session = await auth();
    const record = await findDeckByIdOrSlug(id);

    if (!record) {
      return jsonError("Deck not found.", 404);
    }

    if (!record.isPublic) {
      if (!session?.user?.id) {
        return jsonError("Unauthorized. Please log in to view this deck.", 401);
      }
      if (
        record.authorId !== session.user.id &&
        session.user.role !== "ADMIN"
      ) {
        return jsonError(
          "Forbidden. You do not have permission to view another user's private deck.",
          403
        );
      }
    }

    return NextResponse.json({ deck: mapPrismaDeck(record) }, { status: 200 });
  } catch (error) {
    console.error("GET /api/decks/[id] failed:", error);
    return jsonError("Internal server error while fetching deck.", 500);
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const { session, response } = await requireSession();
    if (response || !session) return response!;

    const { id } = await params;
    const existing = await findDeckByIdOrSlug(id);
    if (!existing) {
      return jsonError("Deck not found.", 404);
    }

    const isOwner = existing.authorId === session.user.id;
    const isAdmin = session.user.role === "ADMIN";
    if (!isOwner && !isAdmin) {
      return jsonError(
        "Forbidden. You can only modify your own decks.",
        403
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return jsonError("Invalid JSON request body.", 400);
    }

    const parsed = updateDeckSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }

    const {
      title,
      description,
      category,
      difficulty,
      estimatedMinutes,
      isPublic,
      isFeatured,
      isOfficial,
      tags,
    } = parsed.data;

    if ((isFeatured !== undefined || isOfficial !== undefined) && !isAdmin) {
      return jsonError(
        "Forbidden. Only admins can change featured or official status.",
        403
      );
    }

    const updated = await prisma.deck.update({
      where: { id: existing.id },
      data: {
        ...(title !== undefined ? { title } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(category !== undefined ? { category } : {}),
        ...(difficulty !== undefined ? { difficulty } : {}),
        ...(estimatedMinutes !== undefined ? { estimatedMinutes } : {}),
        ...(isPublic !== undefined ? { isPublic } : {}),
        ...(isFeatured !== undefined && isAdmin ? { isFeatured } : {}),
        ...(isOfficial !== undefined && isAdmin ? { isOfficial } : {}),
        ...(tags !== undefined
          ? {
              tags: {
                set: [],
                connectOrCreate: tags.map((name) => ({
                  where: { name },
                  create: { name },
                })),
              },
            }
          : {}),
      },
      include: deckInclude,
    });

    return NextResponse.json({ deck: mapPrismaDeck(updated) }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/decks/[id] failed:", error);
    return jsonError("Internal server error while updating deck.", 500);
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const { session, response } = await requireSession();
    if (response || !session) return response!;

    const { id } = await params;
    const existing = await findDeckByIdOrSlug(id);
    if (!existing) {
      return jsonError("Deck not found.", 404);
    }

    const isOwner = existing.authorId === session.user.id;
    const isAdmin = session.user.role === "ADMIN";
    if (!isOwner && !isAdmin) {
      return jsonError(
        "Forbidden. You can only delete your own decks.",
        403
      );
    }

    await prisma.deck.delete({ where: { id: existing.id } });
    return NextResponse.json(
      { message: "Deck deleted successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE /api/decks/[id] failed:", error);
    return jsonError("Internal server error while deleting deck.", 500);
  }
}
