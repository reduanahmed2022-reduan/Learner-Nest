type BadgeStyle = {
  label: string;
  chip: string;
  dot: string;
};

const BADGES: Record<string, BadgeStyle> = {
  pending: {
    label: "Pending",
    chip: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
  },
  approved: {
    label: "Approved",
    chip: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  rejected: {
    label: "Rejected",
    chip: "bg-rose-50 text-rose-700 ring-rose-200",
    dot: "bg-rose-500",
  },
  accepted: {
    label: "Accepted",
    chip: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  active: {
    label: "Active",
    chip: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    dot: "bg-indigo-500",
  },
  closed: {
    label: "Closed",
    chip: "bg-stone-100 text-stone-600 ring-stone-200",
    dot: "bg-stone-400",
  },
  free: {
    label: "Free",
    chip: "bg-stone-100 text-stone-600 ring-stone-200",
    dot: "bg-stone-400",
  },
  pro: {
    label: "Pro",
    chip: "bg-[#FF6B5C]/10 text-[#D9483C] ring-[#FF6B5C]/30",
    dot: "bg-[#FF6B5C]",
  },
  student: {
    label: "Student",
    chip: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    dot: "bg-indigo-500",
  },
  instructor: {
    label: "Instructor",
    chip: "bg-violet-50 text-violet-700 ring-violet-200",
    dot: "bg-violet-500",
  },
  admin: {
    label: "Admin",
    chip: "bg-[#FF6B5C]/10 text-[#D9483C] ring-[#FF6B5C]/30",
    dot: "bg-[#FF6B5C]",
  },
  paid: {
    label: "Paid",
    chip: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  confirmed: {
    label: "Confirmed",
    chip: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    dot: "bg-indigo-500",
  },
  completed: {
    label: "Completed",
    chip: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  failed: {
    label: "Failed",
    chip: "bg-rose-50 text-rose-700 ring-rose-200",
    dot: "bg-rose-500",
  },
  refunded: {
    label: "Refunded",
    chip: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
  },
  inactive: {
    label: "Inactive",
    chip: "bg-stone-100 text-stone-600 ring-stone-200",
    dot: "bg-stone-400",
  },
};

export type StatusBadgeProps = {
  status: string;
  label?: string;
  className?: string;
};

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function StatusBadge({ status, label, className = "" }: StatusBadgeProps) {
  const key = String(status ?? "").trim().toLowerCase();
  const style: BadgeStyle = BADGES[key] ?? {
    label: key ? titleCase(key) : "Unknown",
    chip: "bg-stone-100 text-stone-600 ring-stone-200",
    dot: "bg-stone-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${style.chip} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {label ?? style.label}
    </span>
  );
}
