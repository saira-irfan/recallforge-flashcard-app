"use client";

import { Button } from "@/components/Button";

// Friendly error screen for error.tsx files: no stack traces shown to users.
export function RouteError({ area, reset }: { area: string; reset: () => void }) {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <span className="rounded-full bg-rose-50 px-3.5 py-1 text-xs font-bold tracking-wider text-rose-700 uppercase">
        {area} Error
      </span>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">Something went wrong</h1>
      <p className="mt-3 max-w-md text-base text-slate-600">
        We could not load this page. Please try again in a moment.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button variant="primary" size="md" onClick={() => reset()}>Try Again</Button>
        <Button href="/" variant="outline" size="md">Go Home</Button>
      </div>
    </section>
  );
}
