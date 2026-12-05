import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  toggleDeckFeaturedAction,
  toggleDeckOfficialAction,
  updateUserRoleAction,
} from "@/app/actions/admin-actions";
import { deleteDeckAction } from "@/app/actions/deck-actions";
import { auth } from "@/auth";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { StatCard } from "@/components/StatCard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "Admin control center for managing users, roles, and all study decks.",
};

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/admin");
  }
  if (session.user.role !== "ADMIN") {
    redirect("/forbidden");
  }

  const [users, decks, totalCards, totalProgress] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: {
          select: { decks: true, progress: true },
        },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.deck.findMany({
      include: {
        author: { select: { name: true, email: true } },
        _count: { select: { cards: true, progress: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.flashcard.count(),
    prisma.cardProgress.count(),
  ]);

  async function handleDeleteDeck(formData: FormData) {
    "use server";
    await deleteDeckAction(formData);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge label="Admin Control Center" tone="rose" size="md" />
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            Platform Administration
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage user roles, feature top decks on the homepage, and moderate
            all public and private decks.
          </p>
        </div>

        <Button href="/create" variant="primary" size="md">
          + Create Official Deck
        </Button>
      </div>

      {/* Platform KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Registered Users"
          value={users.length}
          sublabel="USER, INSTRUCTOR, ADMIN"
          accent="indigo"
        />
        <StatCard
          label="Total Decks"
          value={decks.length}
          sublabel="Includes official & custom decks"
          accent="emerald"
        />
        <StatCard
          label="Total Flashcards"
          value={totalCards}
          sublabel="Stored in Prisma database"
          accent="amber"
        />
        <StatCard
          label="Study Records"
          value={totalProgress}
          sublabel="Known + Needs Review marks"
          accent="slate"
        />
      </div>

      {/* Users & Role Management */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">
            Users &amp; Role Permissions ({users.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Decks</th>
                <th className="px-6 py-3">Study Marks</th>
                <th className="px-6 py-3">Role</th>
                <th className="px-6 py-3 text-right">Update Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/60">
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    {u.name}
                  </td>
                  <td className="px-6 py-4 text-slate-600">{u.email}</td>
                  <td className="px-6 py-4 text-slate-600">{u._count.decks}</td>
                  <td className="px-6 py-4 text-slate-600">
                    {u._count.progress}
                  </td>
                  <td className="px-6 py-4">
                    <Badge
                      label={u.role}
                      tone={
                        u.role === "ADMIN"
                          ? "rose"
                          : u.role === "INSTRUCTOR"
                            ? "purple"
                            : "indigo"
                      }
                    />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <form
                      action={updateUserRoleAction}
                      className="inline-flex items-center gap-2"
                    >
                      <input type="hidden" name="userId" value={u.id} />
                      <select
                        name="role"
                        defaultValue={u.role}
                        aria-label={`Role for ${u.email}`}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800"
                      >
                        <option value="USER">USER</option>
                        <option value="INSTRUCTOR">INSTRUCTOR</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                      <button
                        type="submit"
                        className="cursor-pointer rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        Save
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* All Decks Moderation */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">
            All Study Decks Moderation ({decks.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Deck</th>
                <th className="px-6 py-3">Author</th>
                <th className="px-6 py-3">Visibility</th>
                <th className="px-6 py-3">Cards</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {decks.map((deck) => (
                <tr key={deck.id} className="hover:bg-slate-50/60">
                  <td className="px-6 py-4">
                    <Link
                      href={`/decks/${deck.id}`}
                      className="font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {deck.title}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {deck.category} &bull; {deck.difficulty}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-600">
                    <p className="font-medium text-slate-800">
                      {deck.author.name}
                    </p>
                    <p>{deck.author.email}</p>
                  </td>
                  <td className="px-6 py-4">
                    <Badge
                      label={deck.isPublic ? "Public" : "Private"}
                      tone={deck.isPublic ? "emerald" : "rose"}
                    />
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {deck._count.cards}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {deck.isFeatured && (
                        <Badge label="Featured" tone="amber" />
                      )}
                      {deck.isOfficial && (
                        <Badge label="Official" tone="indigo" />
                      )}
                      {!deck.isFeatured && !deck.isOfficial && (
                        <Badge label="Custom" tone="slate" />
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <form action={toggleDeckFeaturedAction}>
                        <input type="hidden" name="deckId" value={deck.id} />
                        <button
                          type="submit"
                          className="cursor-pointer rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          {deck.isFeatured ? "Unfeature" : "Feature"}
                        </button>
                      </form>
                      <form action={toggleDeckOfficialAction}>
                        <input type="hidden" name="deckId" value={deck.id} />
                        <button
                          type="submit"
                          className="cursor-pointer rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          {deck.isOfficial ? "Mark Custom" : "Mark Official"}
                        </button>
                      </form>
                      <Button
                        href={`/dashboard/decks/${deck.id}`}
                        variant="outline"
                        size="sm"
                      >
                        Edit
                      </Button>
                      <form action={handleDeleteDeck}>
                        <input type="hidden" name="deckId" value={deck.id} />
                        <button
                          type="submit"
                          className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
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
      </section>
    </div>
  );
}
