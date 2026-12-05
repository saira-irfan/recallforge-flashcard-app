import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { jsonError, requireSession, validationError } from "@/lib/api-helpers";
import { prisma, isObjectId } from "@/lib/prisma";
import { adminUpdateUserRoleSchema } from "@/lib/validations";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const { session, response } = await requireSession();
    if (response || !session) return response!;

    if (session.user.role !== "ADMIN") {
      return jsonError("Forbidden. Admin access required.", 403);
    }

    const { id } = await params;
    if (!isObjectId(id)) return jsonError("User not found", 404);
    const body = await request.json().catch(() => null);
    if (!body) {
      return jsonError("Invalid JSON request body.", 400);
    }

    const parsed = adminUpdateUserRoleSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error);
    }

    const existing = await prisma.user.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      return jsonError("User not found.", 404);
    }

    if (id === session.user.id && parsed.data.role !== "ADMIN") {
      return jsonError("You cannot remove your own ADMIN role.", 400);
    }

    const user = await prisma.user.update({
      where: { id },
      data: { role: parsed.data.role as Role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        dailyGoal: true,
      },
    });

    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/admin/users/[id] failed:", error);
    return jsonError("Internal server error while updating user role.", 500);
  }
}
