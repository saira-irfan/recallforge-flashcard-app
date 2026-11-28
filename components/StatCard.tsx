import React from "react";

export interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  accent?: "indigo" | "emerald" | "amber" | "slate";
}

const ACCENT_BORDER: Record<NonNullable<StatCardProps["accent"]>, string> = {
  indigo: "border-t-indigo-600",
  emerald: "border-t-emerald-600",
  amber: "border-t-amber-500",
  slate: "border-t-slate-700",
};

export function StatCard({
  label,
  value,
  sublabel,
  accent = "indigo",
}: StatCardProps) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 border-t-4 ${ACCENT_BORDER[accent]} bg-white p-5 shadow-sm`}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
        {value}
      </p>
      {sublabel && <p className="mt-1 text-sm text-slate-600">{sublabel}</p>}
    </div>
  );
}
