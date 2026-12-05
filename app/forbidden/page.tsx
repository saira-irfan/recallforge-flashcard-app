import type { Metadata } from "next";
import { Button } from "@/components/Button";

export const metadata: Metadata = {
  title: "403 Forbidden",
  description: "You do not have permission to access this page or resource.",
};

export default function ForbiddenPage() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <span className="rounded-full bg-rose-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-rose-700">
        403 &bull; Access Denied
      </span>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
        You do not have permission to view this page
      </h1>
      <p className="mt-3 max-w-md text-base text-slate-600">
        This area or study deck is restricted based on your account role or
        ownership permissions.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button href="/dashboard" variant="primary" size="md">
          Go to My Dashboard
        </Button>
        <Button href="/decks" variant="outline" size="md">
          Browse Public Decks
        </Button>
      </div>
    </section>
  );
}
