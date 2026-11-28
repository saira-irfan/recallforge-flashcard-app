import React from "react";

export type BadgeTone =
  | "indigo"
  | "emerald"
  | "amber"
  | "rose"
  | "slate"
  | "sky"
  | "purple";

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  size?: "sm" | "md";
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  indigo: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  amber: "bg-amber-50 text-amber-800 ring-amber-600/20",
  rose: "bg-rose-50 text-rose-700 ring-rose-600/20",
  slate: "bg-slate-100 text-slate-700 ring-slate-500/20",
  sky: "bg-sky-50 text-sky-700 ring-sky-600/20",
  purple: "bg-purple-50 text-purple-700 ring-purple-600/20",
};

const SIZE_CLASSES: Record<"sm" | "md", string> = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-2.5 py-1 text-xs",
};

export function Badge({
  label,
  tone = "indigo",
  size = "sm",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ring-1 ring-inset ${TONE_CLASSES[tone]} ${SIZE_CLASSES[size]} ${className}`}
    >
      {label}
    </span>
  );
}
