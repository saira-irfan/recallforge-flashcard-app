import Image from "next/image";
import React from "react";

export interface FooterProps {
  brandName?: string;
}

export function Footer({ brandName = "RecallForge" }: FooterProps) {
  return (
    <footer className="sticky bottom-0 z-30 mt-auto border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative h-10 w-16 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-slate-900">
            <Image
              src="/images/decks/custom-deck.svg"
              alt="RecallForge study deck artwork"
              fill
              sizes="64px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold leading-tight text-white">{brandName}</p>
            <p className="mt-0.5 truncate text-xs text-slate-400">
              Active-recall study tools for clearer learning
            </p>
          </div>
        </div>
        <p className="hidden shrink-0 border-l border-white/15 pl-4 text-xs text-slate-400 sm:block">
          Built with Next.js &amp; React
        </p>
      </div>
    </footer>
  );
}
