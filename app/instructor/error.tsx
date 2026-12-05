"use client";

import { RouteError } from "@/components/RouteError";

export default function InstructorError({ reset }: { error: Error; reset: () => void }) {
  return <RouteError area="Instructor" reset={reset} />;
}
