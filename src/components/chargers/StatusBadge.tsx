import type { OperationalStatus } from "@/types/charger";

// A symbol and text accompany the color, so color is never the only indicator.
export function StatusBadge({ status }: { status: OperationalStatus }) {
  const [symbol, tone] =
    status.isOperational === true
      ? ["✓", "bg-positive-soft text-positive"]
      : status.isOperational === false
        ? ["✕", "bg-negative-soft text-negative"]
        : ["?", "bg-neutral-soft text-muted"];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${tone}`}
    >
      <span aria-hidden="true">{symbol}</span>
      {status.label}
    </span>
  );
}
