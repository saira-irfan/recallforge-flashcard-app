import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { FlashcardViewer } from "@/components/FlashcardViewer";
import { getDeckForViewer } from "@/lib/deck-service";
import { DeckTutor } from "@/components/DeckTutor";

export const dynamic = "force-dynamic";

interface DeckDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: DeckDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const session = await auth();
  const { deck } = await getDeckForViewer(
    id,
    session?.user?.id,
    session?.user?.role
  );

  if (!deck) {
    return {
      title: "Deck Unavailable",
      description: "The requested flashcard deck is unavailable.",
    };
  }

  return {
    title: deck.title,
    description: `${deck.description} (${deck.cards.length} flashcards, ${deck.difficulty} level).`,
  };
}

export default async function DeckDetailPage({ params }: DeckDetailPageProps) {
  const { id } = await params;
  const session = await auth();
  const { deck, forbidden } = await getDeckForViewer(
    id,
    session?.user?.id,
    session?.user?.role
  );

  if (forbidden) {
    return (
      <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
        <span className="rounded-full bg-rose-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-rose-700">
          403 &bull; Private Deck
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
          You do not have access to this deck
        </h1>
        <p className="mt-3 max-w-md text-base text-slate-600">
          This custom flashcard deck is private to its creator. You can only
          open public decks or decks you own.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href="/decks" variant="primary" size="md">
            Browse Public Decks
          </Button>
          <Button href="/dashboard" variant="outline" size="md">
            My Dashboard
          </Button>
        </div>
      </section>
    );
  }

  if (!deck) {
    notFound();
  }

  const isOwnerOrAdmin =
    Boolean(session?.user?.id) &&
    (deck.authorId === session?.user?.id || session?.user?.role === "ADMIN");

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center justify-between text-sm text-slate-500"
      >
        <Link href="/decks" className="font-medium hover:text-indigo-600">
          &larr; Back to All Decks
        </Link>
        {isOwnerOrAdmin && (
          <Button
            href={`/dashboard/decks/${deck.id}`}
            variant="outline"
            size="sm"
          >
            Edit Deck &amp; Cards
          </Button>
        )}
      </nav>

      {/* Deck Header Card (Server Rendered) */}
      <header className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="relative aspect-16/10 bg-slate-100 md:col-span-5 md:aspect-auto">
            <Image
              src={deck.coverImage}
              alt={`${deck.title} cover illustration`}
              width={640}
              height={360}
              priority
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-between p-6 md:col-span-7 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge label={deck.category} tone="indigo" size="md" />
                <Badge label={deck.difficulty} tone="amber" size="md" />
                <Badge
                  label={`${deck.cards.length} cards • ${deck.estimatedMinutes} min`}
                  tone="slate"
                  size="md"
                />
                {deck.isPublic === false && (
                  <Badge label="Private" tone="rose" size="md" />
                )}
              </div>

              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {deck.title}
              </h1>

              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                {deck.description}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">
                Created by {deck.author}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
              {deck.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </header>

      {!session?.user && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 px-5 py-3.5 text-sm text-indigo-900">
          <span>
            Want your <strong>Known</strong> &amp; <strong>Needs Review</strong>{" "}
            progress saved to your account?
          </span>
          <Button href={`/login?callbackUrl=/decks/${deck.id}`} variant="primary" size="sm">
            Log in to Save Progress
          </Button>
        </div>
      )}

      {/* Interactive Study Session (Client Component) */}
      <FlashcardViewer deck={deck} />
      <DeckTutor deckId={deck.id} deckTitle={deck.title} loggedIn={Boolean(session?.user)} />
    </div>
  );
}
