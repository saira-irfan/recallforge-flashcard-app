import type { Metadata } from "next";
import { ProgressDashboard } from "@/components/ProgressDashboard";

export const metadata: Metadata = {
  title: "Study Progress",
  description:
    "Track cards mastered, cards needing review, saved decks, and your daily active-recall study goal.",
};

export default function ProgressPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Study Progress &amp; Mastery
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
          Monitor your active-recall progress across decks, adjust your daily
          target, and revisit saved decks.
        </p>
      </div>

      <ProgressDashboard />
    </div>
  );
}
