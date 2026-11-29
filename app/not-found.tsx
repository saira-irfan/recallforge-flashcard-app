import type { Metadata } from "next";
import { Button } from "@/components/Button";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The study deck or page you requested does not exist.",
};

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <span className="rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-indigo-700">
        404 &bull; Not Found
      </span>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
        We couldn&rsquo;t find that study deck or page
      </h1>
      <p className="mt-3 max-w-md text-base text-slate-600">
        The deck ID or route you requested doesn&rsquo;t exist in RecallForge.
        Head back to the deck library or create a new deck of your own.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button href="/decks" variant="primary" size="md">
          Browse All Decks
        </Button>
        <Button href="/" variant="outline" size="md">
          Back to Home
        </Button>
      </div>
    </section>
  );
}
