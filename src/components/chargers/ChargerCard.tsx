import { StatusBadge } from "@/components/chargers/StatusBadge";
import {
  connectorSummary,
  formatDistance,
  formatName,
  formatOperator,
  maxPowerSummary,
} from "@/lib/format";
import type { Charger } from "@/types/charger";

type Props = {
  charger: Charger;
  autoFocus: boolean;
  onSelect: (id: string) => void;
};

export function ChargerCard({ charger, autoFocus, onSelect }: Props) {
  return (
    <button
      type="button"
      autoFocus={autoFocus}
      onClick={() => onSelect(charger.id)}
      className="flex w-full flex-col items-start gap-1.5 rounded-xl border border-line bg-surface p-4 text-left transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span className="flex w-full items-start justify-between gap-3">
        <span className="font-semibold">{formatName(charger.name)}</span>
        <span className="shrink-0 text-sm font-medium tabular-nums">
          {formatDistance(charger.distanceKm)}
        </span>
      </span>
      <span className="text-sm text-muted">{formatOperator(charger.operator)}</span>
      <span className="text-sm">{connectorSummary(charger.connectors)}</span>
      <span className="text-sm">{maxPowerSummary(charger.connectors)}</span>
      <StatusBadge status={charger.status} />
    </button>
  );
}
