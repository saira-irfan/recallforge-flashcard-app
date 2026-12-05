import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { jsonError, requireSession, validationError } from "@/lib/api-helpers";
import { deckInclude, mapPrismaDeck } from "@/lib/deck-service";
import { prisma } from "@/lib/prisma";
import { createDeckSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    const { searchParams } = request.nextUrl;

    const q = (searchParams.get("q") ?? "").trim();
    const category = (searchParams.get("category") ?? "").trim();
    const difficulty = (searchParams.get("difficulty") ?? "").trim();
    const mine = searchParams.get("mine") === "true";
    const pageRaw = Number(searchParams.get("page") ?? "1");
    const limitRaw = Number(searchParams.get("limit") ?? "12");

    const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;
    const limit =
      Number.isFinite(limitRaw) && limitRaw >= 1 && limitRaw <= 50
        ? Math.floor(limitRaw)
        : 12;

    if (mine && !session?.user?.id) {
      return jsonError("Unauthorized. Log in to view your custom decks.", 401);
    }

    const visibilityFilter: Prisma.DeckWhereInput = mine
      ? { authorId: session!.user.id }
      : session?.user?.role === "ADMIN"
        ? {}
        : session?.user?.id
          ? { OR: [{ isPublic: true }, { authorId: session.user.id }] }
          : { isPublic: true };

    const where: Prisma.DeckWhereInput = {
      AND: [
        visibilityFilter,
        category && category !== "All" ? { category } : {},
        difficulty && difficulty !== "All" ? { difficulty } : {},
        q
          ? {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { description: { contains: q, mode: "insensitive" } },
                { category: { contains: q, mode: "insensitive" } },
                { tags: { some: { name: { contains: q, mode: "insensitive" } } } },
              ],
            }
          : {},
      ],
    };

    const [total, rows] = await Promise.all([
      prisma.deck.count({ where }),
      prisma.deck.findMany({
        where,
        include: deckInclude,
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return NextResponse.json(
      {
        decks: rows.map(mapPrismaDeck),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/decks failed:", error);
    return jsonError("Internal server error while loading decks.", 500);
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

    const parsed = createDeckSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }

    const { title, description, category, difficulty, estimatedMinutes, isPublic, tags, cards } =
      parsed.data;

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
        coverImage: "/images/decks/custom-deck.svg",
        isOfficial,
        isFeatured: false,
        isPublic: isOfficial ? true : isPublic,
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

    return NextResponse.json({ deck: mapPrismaDeck(created) }, { status: 201 });
  } catch (error) {
    console.error("POST /api/decks failed:", error);
    return jsonError("Internal server error while creating deck.", 500);
  }
}
