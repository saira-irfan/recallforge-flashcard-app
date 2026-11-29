import React from "react";

export interface ProgressBarProps {
  value: number;
  max: number;
  label?: string;
  showPercentage?: boolean;
  tone?: "indigo" | "emerald" | "amber";
  height?: "sm" | "md";
}

const BAR_COLORS = {
  indigo: "bg-indigo-600",
  emerald: "bg-emerald-600",
  amber: "bg-amber-500",
};

export function ProgressBar({
  value,
  max,
  label,
  showPercentage = true,
  tone = "indigo",
  height = "md",
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 1;
  const pct = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));

  return (
    <div className="w-full">
      {(label || showPercentage) && (
        <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-600">
          <span>{label ?? "Progress"}</span>
          <span className="tabular-nums text-slate-800">{pct}%</span>
        </div>
      )}
      <div
        className={`w-full overflow-hidden rounded-full bg-slate-200 ${
          height === "sm" ? "h-2" : "h-2.5"
        }`}
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${BAR_COLORS[tone]}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
