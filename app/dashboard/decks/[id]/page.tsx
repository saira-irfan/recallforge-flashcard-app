import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { Button } from "@/components/Button";
import { DeckEditorClient } from "@/components/DeckEditorClient";
import { deckInclude, mapPrismaDeck } from "@/lib/deck-service";
import { prisma, idOrSlug as idOrSlugWhere } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Deck",
  description: "Edit your custom flashcard deck and manage cards.",
};

export default async function EditDeckPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/dashboard");
  }

  const { id } = await params;
  const record = await prisma.deck.findFirst({
    where: idOrSlugWhere(id),
    include: deckInclude,
  });

  if (!record) {
    notFound();
  }

  const isOwnerOrAdmin =
    record.authorId === session.user.id || session.user.role === "ADMIN";

  if (!isOwnerOrAdmin) {
    return (
      <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
        <span className="rounded-full bg-rose-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-rose-700">
          403 &bull; Ownership Required
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
          You cannot edit another user&rsquo;s deck
        </h1>
        <p className="mt-3 max-w-md text-base text-slate-600">
          Only the owner of this deck (or an Admin) has permission to edit its
          settings or flashcards.
        </p>
        <div className="mt-8 flex gap-3">
          <Button href="/dashboard" variant="primary" size="md">
            Back to Dashboard
          </Button>
          <Button href="/decks" variant="outline" size="md">
            Browse Decks
          </Button>
        </div>
      </section>
    );
  }

  const deck = mapPrismaDeck(record);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/dashboard"
            className="text-sm font-medium text-slate-500 hover:text-indigo-600"
          >
            &larr; Back to Dashboard
          </Link>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            Edit: {deck.title}
          </h1>
        </div>
        <Button href={`/decks/${deck.id}`} variant="outline" size="sm">
          Open Study View
        </Button>
      </div>

      <DeckEditorClient deck={deck} />
    </div>
  );
}
