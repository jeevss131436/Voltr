// Voltr's normalized domain types. See docs/DATA_MODEL.md, which owns these shapes.

export type Coordinate = {
  latitude: number;
  longitude: number;
};

export type Address = {
  line1: string | null;
  town: string | null;
  stateOrProvince: string | null;
  postcode: string | null;
  country: string | null;
  formatted: string | null;
};

export type ConnectorType =
  | "TYPE_1"
  | "TYPE_2"
  | "CCS1"
  | "CCS2"
  | "CHADEMO"
  | "NACS"
  | "TESLA"
  | "GB_T"
  | "OTHER"
  | "UNKNOWN";

export type ChargerConnector = {
  id: string;
  type: ConnectorType;
  providerTypeName: string | null;
  quantity: number | null;
  powerKW: number | null;
};

export type OperationalStatus = {
  isOperational: boolean | null;
  label: string;
  lastVerifiedAt: string | null;
};

export type Charger = {
  id: string;
  source: "openchargemap";
  sourceId: string | number;
  name: string | null;
  operator: string | null;
  location: Coordinate & {
    address: Address | null;
  };
  connectors: ChargerConnector[];
  status: OperationalStatus;
  distanceKm: number | null;
  sourceUrl: string | null;
};
