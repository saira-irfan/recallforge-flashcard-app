import { NextResponse } from "next/server";
import { jsonError, requireSession } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const { session, response } = await requireSession();
    if (response || !session) return response!;

    if (session.user.role !== "ADMIN") {
      return jsonError("Forbidden. Admin access required.", 403);
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        dailyGoal: true,
        createdAt: true,
        _count: {
          select: {
            decks: true,
            progress: true,
            savedDecks: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ users }, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/users failed:", error);
    return jsonError("Internal server error while fetching users.", 500);
  }
}
