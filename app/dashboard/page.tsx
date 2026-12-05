import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { deleteDeckAction } from "@/app/actions/deck-actions";
import { auth } from "@/auth";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { StatCard } from "@/components/StatCard";
import { getUserStudySnapshot } from "@/lib/deck-service";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Dashboard",
  description: "Manage your custom flashcard decks, saved decks, and study goals.",
};

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/dashboard");
  }

  const [myDecks, snapshot] = await Promise.all([
    prisma.deck.findMany({
      where: { authorId: session.user.id },
      include: {
        _count: { select: { cards: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    getUserStudySnapshot(session.user.id),
  ]);

  const totalKnown = Object.values(snapshot.progressByDeck).reduce(
    (sum, p) => sum + p.knownIds.length,
    0
  );
  const totalReview = Object.values(snapshot.progressByDeck).reduce(
    (sum, p) => sum + p.unknownIds.length,
    0
  );

  async function handleDeleteDeck(formData: FormData) {
    "use server";
    await deleteDeckAction(formData);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge label={`${session.user.role} Workspace`} tone="indigo" />
          </div>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            Welcome, {session.user.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your personal flashcard decks, track mastery, and launch
            study sessions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button href="/create" variant="primary" size="md">
            + Create New Deck
          </Button>
          <Button href="/progress" variant="outline" size="md">
            View Study Progress
          </Button>
          {session.user.role === "INSTRUCTOR" && (
            <Button href="/instructor" variant="secondary" size="md">
              Instructor Studio
            </Button>
          )}
          {session.user.role === "ADMIN" && (
            <Button href="/admin" variant="secondary" size="md">
              Admin Panel
            </Button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="My Created Decks"
          value={myDecks.length}
          sublabel="Owned by your account"
          accent="indigo"
        />
        <StatCard
          label="Cards Mastered"
          value={totalKnown}
          sublabel="Persisted in database"
          accent="emerald"
        />
        <StatCard
          label="Needs Review"
          value={totalReview}
          sublabel="Queued for active recall"
          accent="amber"
        />
        <StatCard
          label="Saved Decks"
          value={snapshot.favoriteDeckIds.length}
          sublabel={`Daily goal: ${snapshot.dailyGoal} cards`}
          accent="slate"
        />
      </div>

      {/* My Custom Decks */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            My Flashcard Decks ({myDecks.length})
          </h2>
          <Link
            href="/decks"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Browse Full Library &rarr;
          </Link>
        </div>

        {myDecks.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <h3 className="text-base font-bold text-slate-900">
              You haven&rsquo;t created any custom decks yet
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Create your first private or public study deck in seconds.
            </p>
            <div className="mt-4">
              <Button href="/create" variant="primary" size="md">
                Create Custom Deck
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {myDecks.map((deck) => (
              <div
                key={deck.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge label={deck.category} tone="indigo" />
                      <Badge label={deck.difficulty} tone="amber" />
                      <Badge
                        label={deck.isPublic ? "Public" : "Private"}
                        tone={deck.isPublic ? "emerald" : "rose"}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-500">
                      {deck._count.cards} cards
                    </span>
                  </div>

                  <Link
                    href={`/decks/${deck.id}`}
                    className="mt-3 block text-lg font-bold text-slate-900 hover:text-indigo-600"
                  >
                    {deck.title}
                  </Link>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                    {deck.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <div className="flex gap-2">
                    <Button href={`/decks/${deck.id}`} variant="primary" size="sm">
                      Study
                    </Button>
                    <Button
                      href={`/dashboard/decks/${deck.id}`}
                      variant="outline"
                      size="sm"
                    >
                      Edit
                    </Button>
                  </div>

                  <form action={handleDeleteDeck}>
                    <input type="hidden" name="deckId" value={deck.id} />
                    <button
                      type="submit"
                      className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      Delete
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
