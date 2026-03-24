interface StatusBadgeProps {
  status: "pending" | "paid" | "excluded";
}

const config: Record<
  StatusBadgeProps["status"],
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className:
      "bg-amber-500/15 text-amber-400 border border-amber-500/25",
  },
  paid: {
    label: "Paid",
    className:
      "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25",
  },
  excluded: {
    label: "Excluded",
    className:
      "bg-red-500/15 text-red-400 border border-red-500/25",
  },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const { label, className } = config[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium ${className}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === "pending"
            ? "bg-amber-400"
            : status === "paid"
            ? "bg-emerald-400"
            : "bg-red-400"
        }`}
      />
      {label}
    </span>
  );
}
