"use client";

import { RouteError } from "@/components/RouteError";

export default function ProgressError({ reset }: { error: Error; reset: () => void }) {
  return <RouteError area="Progress" reset={reset} />;
}
