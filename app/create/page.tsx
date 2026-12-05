import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { CreateDeckForm } from "@/components/CreateDeckForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create Study Deck",
  description:
    "Create a custom flashcard deck persisted in the database with server-side validation.",
};

export default async function CreateDeckPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/create");
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Create a Custom Flashcard Deck
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
          Build a new study deck and persist it to your RecallForge account via
          Server Actions.
        </p>
      </div>

      <CreateDeckForm />
    </div>
  );
}
