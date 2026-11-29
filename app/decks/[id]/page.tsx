import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/Badge";
import { FlashcardViewer } from "@/components/FlashcardViewer";
import { getDeckById, INITIAL_DECKS } from "@/data/decks";

interface DeckDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return INITIAL_DECKS.map((deck) => ({ id: deck.id }));
}

export async function generateMetadata({
  params,
}: DeckDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const deck = getDeckById(id);

  if (!deck) {
    return {
      title: "Deck Not Found",
      description: "The requested flashcard deck could not be found.",
    };
  }

  return {
    title: deck.title,
    description: `${deck.description} (${deck.cards.length} flashcards, ${deck.difficulty} level).`,
  };
}

export default async function DeckDetailPage({ params }: DeckDetailPageProps) {
  const { id } = await params;
  const deck = getDeckById(id);

  if (!deck) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        <Link href="/decks" className="font-medium hover:text-indigo-600">
          &larr; Back to All Decks
        </Link>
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
              </div>

              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {deck.title}
              </h1>

              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                {deck.description}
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

      {/* Interactive Study Session (Client Component) */}
      <FlashcardViewer deck={deck} />
    </div>
  );
}
