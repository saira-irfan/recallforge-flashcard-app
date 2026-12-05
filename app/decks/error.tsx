"use client";

import React from "react";
import { Button } from "@/components/Button";

export default function DecksError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <span className="rounded-full bg-rose-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-rose-700">
        Deck Loading Error
      </span>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
        Unable to load study decks
      </h1>
      <p className="mt-3 max-w-md text-base text-slate-600">
        Please retry loading the flashcard library or head back to the home
        page.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button variant="primary" size="md" onClick={() => reset()}>
          Retry
        </Button>
        <Button href="/" variant="outline" size="md">
          Home
        </Button>
      </div>
    </section>
  );
}
