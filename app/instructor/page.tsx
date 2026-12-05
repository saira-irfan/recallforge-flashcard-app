import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { deleteDeckAction } from "@/app/actions/deck-actions";
import { auth } from "@/auth";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { StatCard } from "@/components/StatCard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Instructor Studio",
  description: "Instructor workspace for managing official curriculum flashcard decks.",
};

export default async function InstructorPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/instructor");
  }
  if (session.user.role !== "INSTRUCTOR" && session.user.role !== "ADMIN") {
    redirect("/forbidden");
  }

  const authoredDecks = await prisma.deck.findMany({
    where: { authorId: session.user.id },
    include: {
      _count: {
        select: {
          cards: true,
          progress: true,
          savedBy: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const totalCards = authoredDecks.reduce((sum, d) => sum + d._count.cards, 0);
  const totalEngagements = authoredDecks.reduce(
    (sum, d) => sum + d._count.progress,
    0
  );

  async function handleDelete(formData: FormData) {
    "use server";
    await deleteDeckAction(formData);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge label="Instructor Curriculum Studio" tone="purple" size="md" />
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            Curriculum Deck Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Instructors can publish official decks to the public library and
            manage only the decks they authored.
          </p>
        </div>

        <Button href="/create" variant="primary" size="md">
          + Publish Official Deck
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Authored Decks"
          value={authoredDecks.length}
          sublabel="Owned by you"
          accent="indigo"
        />
        <StatCard
          label="Published Cards"
          value={totalCards}
          sublabel="Across your curriculum decks"
          accent="emerald"
        />
        <StatCard
          label="Student Card Reviews"
          value={totalEngagements}
          sublabel="Total study records logged"
          accent="amber"
        />
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-bold text-slate-900">
            Your Curriculum Decks
          </h2>
        </div>

        {authoredDecks.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            You haven&rsquo;t authored any official decks yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Deck</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Cards</th>
                  <th className="px-6 py-3">Bookmarks</th>
                  <th className="px-6 py-3">Study Marks</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {authoredDecks.map((deck) => (
                  <tr key={deck.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      <Link
                        href={`/decks/${deck.id}`}
                        className="hover:text-indigo-600"
                      >
                        {deck.title}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{deck.category}</td>
                    <td className="px-6 py-4 text-slate-600">
                      {deck._count.cards}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {deck._count.savedBy}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {deck._count.progress}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          href={`/dashboard/decks/${deck.id}`}
                          variant="outline"
                          size="sm"
                        >
                          Edit
                        </Button>
                        <form action={handleDelete}>
                          <input type="hidden" name="deckId" value={deck.id} />
                          <button
                            type="submit"
                            className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                          >
                            Delete
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
