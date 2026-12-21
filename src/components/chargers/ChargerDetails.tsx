"use client";

import { useEffect, useRef } from "react";
import { StatusBadge } from "@/components/chargers/StatusBadge";
import {
  connectorLabel,
  formatAddress,
  formatDistance,
  formatName,
  formatOperator,
  formatPower,
  formatQuantity,
} from "@/lib/format";
import type { Charger } from "@/types/charger";

type Props = {
  charger: Charger;
  isSample: boolean;
  onClose: () => void;
};

export function ChargerDetails({ charger, isSample, onClose }: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move keyboard and screen-reader focus to the newly shown station.
  useEffect(() => headingRef.current?.focus(), [charger.id]);

  return (
    <article aria-labelledby="station-heading" className="flex flex-col gap-5 p-4">
      <button
        type="button"
        onClick={onClose}
        className="self-start rounded-md py-1 text-sm font-medium text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        ← Back to results
      </button>

      <header className="flex flex-col items-start gap-2">
        <h2
          id="station-heading"
          ref={headingRef}
          tabIndex={-1}
          className="text-xl font-semibold outline-none"
        >
          {formatName(charger.name)}
        </h2>
        <StatusBadge status={charger.status} />
        <p className="text-sm text-muted">
          Operational status is provider-reported and does not indicate whether a plug is
          currently free.
        </p>
      </header>

      <dl className="flex flex-col gap-3 text-sm">
        <Field label="Operator" value={formatOperator(charger.operator)} />
        <Field label="Address" value={formatAddress(charger.location.address)} />
        <Field
          label="Approximate straight-line distance"
          value={formatDistance(charger.distanceKm)}
        />
      </dl>

      <section aria-labelledby="connectors-heading" className="flex flex-col gap-2">
        <h3 id="connectors-heading" className="font-semibold">
          Connectors
        </h3>
        {charger.connectors.length === 0 ? (
          <p className="text-sm text-muted">Connector details unavailable</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {charger.connectors.map((connector) => (
              <li key={connector.id} className="rounded-lg border border-line p-3">
                <p className="font-medium">{connectorLabel(connector.type)}</p>
                <dl className="mt-1 grid grid-cols-2 gap-2 text-sm">
                  <Field label="Power" value={formatPower(connector.powerKW)} />
                  <Field label="Quantity" value={formatQuantity(connector.quantity)} />
                </dl>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="border-t border-line pt-3 text-xs text-muted">
        {isSample
          ? "Sample data for development. Not from Open Charge Map."
          : "Data from Open Charge Map"}
      </p>
    </article>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
