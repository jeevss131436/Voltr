// Presentation formatting. Unknown values are always stated, never turned into zero.
import type { Address, ChargerConnector, ConnectorType } from "@/types/charger";

const MILES_PER_KM = 0.621371;

const CONNECTOR_LABELS: Record<ConnectorType, string> = {
  TYPE_1: "Type 1 (J1772)",
  TYPE_2: "Type 2",
  CCS1: "CCS1",
  CCS2: "CCS2",
  CHADEMO: "CHAdeMO",
  NACS: "NACS",
  TESLA: "Tesla",
  GB_T: "GB/T",
  OTHER: "Other connector",
  UNKNOWN: "Unknown connector type",
};

export function formatName(name: string | null): string {
  return name ?? "Unnamed charging station";
}

export function formatOperator(operator: string | null): string {
  return operator ?? "Operator not provided";
}

export function formatDistance(distanceKm: number | null): string {
  if (distanceKm === null) return "Distance unknown";
  const miles = distanceKm * MILES_PER_KM;
  return miles < 0.1 ? "< 0.1 mi" : `${miles.toFixed(1)} mi`;
}

export function formatAddress(address: Address | null): string {
  if (address === null) return "Address not provided";
  if (address.formatted !== null) return address.formatted;
  const parts = [
    address.line1,
    address.town,
    address.stateOrProvince,
    address.postcode,
    address.country,
  ].filter((part) => part !== null);
  return parts.length > 0 ? parts.join(", ") : "Address not provided";
}

export function connectorLabel(type: ConnectorType): string {
  return CONNECTOR_LABELS[type];
}

export function connectorSummary(connectors: ChargerConnector[]): string {
  if (connectors.length === 0) return "Connector details unavailable";
  const labels = connectors.map((connector) => connectorLabel(connector.type));
  return [...new Set(labels)].join(", ");
}

export function formatPower(powerKW: number | null): string {
  return powerKW === null ? "Power not provided" : `${powerKW} kW`;
}

export function formatQuantity(quantity: number | null): string {
  return quantity === null ? "Not provided" : String(quantity);
}

export function maxPowerSummary(connectors: ChargerConnector[]): string {
  const known = connectors.flatMap((c) => (c.powerKW === null ? [] : [c.powerKW]));
  return known.length === 0
    ? "Power not provided"
    : `Max listed ${Math.max(...known)} kW`;
}
