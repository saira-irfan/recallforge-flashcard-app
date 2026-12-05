"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { dailyGoalSchema } from "@/lib/validations";

export interface StudyActionState {
  success?: boolean;
  error?: string;
  message?: string;
}

export async function updateDailyGoalAction(
  _prevState: StudyActionState,
  formData: FormData
): Promise<StudyActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Please log in to update your daily goal." };
  }

  const parsed = dailyGoalSchema.safeParse({
    dailyGoal: formData.get("dailyGoal"),
  });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Goal must be between 5 and 100.",
    };
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { dailyGoal: parsed.data.dailyGoal },
  });

  revalidatePath("/progress");
  revalidatePath("/dashboard");

  return {
    success: true,
    message: `Daily goal updated to ${parsed.data.dailyGoal} cards.`,
  };
}

export async function resetDeckProgressAction(
  formData: FormData
): Promise<StudyActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized." };
  }

  const deckId = String(formData.get("deckId") ?? "").trim();
  if (!deckId) {
    return { success: false, error: "Deck ID is required." };
  }

  await prisma.cardProgress.deleteMany({
    where: {
      userId: session.user.id,
      deckId,
    },
  });

  revalidatePath("/progress");
  revalidatePath("/dashboard");
  revalidatePath(`/decks/${deckId}`);

  return { success: true, message: "Deck progress reset." };
}

export async function toggleSavedDeckAction(
  formData: FormData
): Promise<StudyActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized." };
  }

  const deckId = String(formData.get("deckId") ?? "").trim();
  const deck = await prisma.deck.findUnique({
    where: { id: deckId },
    select: { id: true, isPublic: true, authorId: true },
  });

  if (!deck) {
    return { success: false, error: "Deck not found." };
  }

  if (
    !deck.isPublic &&
    deck.authorId !== session.user.id &&
    session.user.role !== "ADMIN"
  ) {
    return { success: false, error: "Forbidden." };
  }

  const existing = await prisma.savedDeck.findUnique({
    where: {
      userId_deckId: { userId: session.user.id, deckId },
    },
  });

  if (existing) {
    await prisma.savedDeck.delete({ where: { id: existing.id } });
  } else {
    await prisma.savedDeck.create({
      data: { userId: session.user.id, deckId },
    });
  }

  revalidatePath("/decks");
  revalidatePath("/progress");
  revalidatePath("/dashboard");

  return { success: true };
}
