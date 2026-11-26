import type { LucideIcon } from "lucide-react";

export type StatTone = "indigo" | "coral" | "rose" | "emerald" | "amber" | "slate";

const TONES: Record<StatTone, { icon: string; accent: string }> = {
  indigo: { icon: "bg-indigo-50 text-indigo-600", accent: "bg-indigo-500" },
  coral: { icon: "bg-[#FF6B5C]/10 text-[#D9483C]", accent: "bg-[#FF6B5C]" },
  rose: { icon: "bg-rose-50 text-rose-600", accent: "bg-rose-500" },
  emerald: { icon: "bg-emerald-50 text-emerald-600", accent: "bg-emerald-500" },
  amber: { icon: "bg-amber-50 text-amber-600", accent: "bg-amber-500" },
  slate: { icon: "bg-stone-100 text-stone-600", accent: "bg-stone-400" },
};

export type StatCardProps = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: StatTone;
  hint?: string;
};

export default function StatCard({
  label,
  value,
  icon: Icon,
  tone = "indigo",
  hint,
}: StatCardProps) {
  const palette = TONES[tone] ?? TONES.indigo;

  return (
    <article className="relative overflow-hidden rounded-2xl border border-[#ECE6DA] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <span
        className={`absolute inset-x-0 top-0 h-0.5 ${palette.accent}`}
        aria-hidden="true"
      />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8A8175]">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#2F2A24]">{value}</p>
          {hint ? <p className="mt-1 text-xs text-[#8A8175]">{hint}</p> : null}
        </div>
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${palette.icon}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}
