import { google } from "@ai-sdk/google";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { z } from "zod";
import { jsonError, requireSession } from "@/lib/api-helpers";
import { getDeckForViewer } from "@/lib/deck-service";

// Request body: the deck being studied and the chat so far.
const chatSchema = z.object({
  deckId: z.string().trim().min(1).max(200),
  messages: z.array(z.any()).min(1).max(30),
});

// POST /api/ai/chat — AI study tutor that answers questions about one deck.
// Logged-in users only, and only for decks they are allowed to view.
export async function POST(request: Request) {
  try {
    const { session, response } = await requireSession();
    if (!session) return response;

    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      return jsonError("The AI tutor is not configured on this server.", 503);
    }

    const parsed = chatSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return jsonError("Invalid chat request.", 400);
    }

    const { deck, forbidden } = await getDeckForViewer(
      parsed.data.deckId,
      session.user.id,
      session.user.role
    );
    if (forbidden) return jsonError("You do not have access to this deck.", 403);
    if (!deck) return jsonError("Deck not found", 404);

    // The deck's cards are the tutor's knowledge base.
    const cardList = deck.cards
      .map((c, i) => `${i + 1}. Q: ${c.question}\n   A: ${c.answer}`)
      .join("\n");

    const result = streamText({
      model: google("gemini-3.5-flash"),
      system: `You are RecallForge's friendly study tutor for the deck "${deck.title}" (${deck.category}, ${deck.difficulty}).
Help the student understand these flashcards. Explain simply, give short examples, and can quiz them when asked.
Keep answers under 150 words. If a question is unrelated to studying, gently steer back to the deck.

Flashcards:
${cardList}`,
      messages: await convertToModelMessages(parsed.data.messages as UIMessage[]),
    });

    return result.toUIMessageStreamResponse();
  } catch {
    return jsonError("The AI tutor is unavailable right now.", 500);
  }
}
