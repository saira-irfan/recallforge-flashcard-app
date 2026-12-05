"use client";

import { RouteError } from "@/components/RouteError";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return <RouteError area="Admin" reset={reset} />;
}
