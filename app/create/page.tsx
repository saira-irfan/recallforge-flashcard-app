import type { Metadata } from "next";
import { CreateDeckForm } from "@/components/CreateDeckForm";

export const metadata: Metadata = {
  title: "Create Study Deck",
  description:
    "Create a custom flashcard deck with validated questions, answers, hints, and tags in React state.",
};

export default function CreateDeckPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Create a Custom Flashcard Deck
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
          Add a new study deck to your session library. Client-side validation
          ensures every card has a clear prompt and answer.
        </p>
      </div>

      <CreateDeckForm />
    </div>
  );
}
