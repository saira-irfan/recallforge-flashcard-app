"use server";

import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { adminUpdateUserRoleSchema } from "@/lib/validations";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }
  if (session.user.role !== "ADMIN") {
    throw new Error("Forbidden: Admin role required");
  }
  return session;
}

export async function updateUserRoleAction(formData: FormData) {
  const session = await requireAdmin();
  const userId = String(formData.get("userId") ?? "").trim();
  const parsed = adminUpdateUserRoleSchema.safeParse({
    role: formData.get("role"),
  });

  if (!userId || !parsed.success) {
    return;
  }

  if (userId === session.user.id && parsed.data.role !== "ADMIN") {
    return;
  }

  await prisma.user.update({
    where: { id: userId },
    data: { role: parsed.data.role as Role },
  });

  revalidatePath("/admin");
}

export async function toggleDeckFeaturedAction(formData: FormData) {
  await requireAdmin();
  const deckId = String(formData.get("deckId") ?? "").trim();
  if (!deckId) return;

  const deck = await prisma.deck.findUnique({
    where: { id: deckId },
    select: { isFeatured: true },
  });
  if (!deck) return;

  await prisma.deck.update({
    where: { id: deckId },
    data: { isFeatured: !deck.isFeatured },
  });

  revalidatePath("/");
  revalidatePath("/decks");
  revalidatePath("/admin");
}

export async function toggleDeckOfficialAction(formData: FormData) {
  await requireAdmin();
  const deckId = String(formData.get("deckId") ?? "").trim();
  if (!deckId) return;

  const deck = await prisma.deck.findUnique({
    where: { id: deckId },
    select: { isOfficial: true },
  });
  if (!deck) return;

  const nextOfficial = !deck.isOfficial;
  await prisma.deck.update({
    where: { id: deckId },
    data: {
      isOfficial: nextOfficial,
      ...(nextOfficial ? { isPublic: true } : {}),
    },
  });

  revalidatePath("/decks");
  revalidatePath("/admin");
}
