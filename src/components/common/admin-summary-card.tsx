import type { ReactNode } from "react";
import { Card, CardTitle } from "@/components/ui/card";

type Accent = "rose" | "green" | "amber" | "purple";

const accentStyles: Record<Accent, string> = {
  rose: "bg-rose-50 text-rose-700",
  green: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  purple: "bg-purple-50 text-purple-700",
};

export function AdminSummaryCard({
  label,
  value,
  detail,
  icon,
  accent = "rose",
  heading = false,
  valueClassName = "mt-3 font-heading text-2xl font-bold",
}: {
  label: string;
  value: string | number;
  detail: string;
  icon: ReactNode;
  accent?: Accent;
  heading?: boolean;
  valueClassName?: string;
}) {
  return (
    <Card className="gap-2 rounded-2xl border-stone-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-2">
        {heading ? (
          <CardTitle className="text-xs font-semibold text-stone-500 sm:text-sm">
            {label}
          </CardTitle>
        ) : (
          <p className="text-xs font-semibold text-stone-500 sm:text-sm">
            {label}
          </p>
        )}
        <span
          className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${accentStyles[accent]}`}
        >
          {icon}
        </span>
      </div>
      <p className={valueClassName}>{value}</p>
      <p className="mt-1 text-[10px] text-stone-400 sm:text-xs">{detail}</p>
    </Card>
  );
}
