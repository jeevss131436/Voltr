// SAMPLE DATA for UI development and tests only. None of these stations exist.
// The page loads them only in development; never use them as a production fallback.
import type { Charger } from "@/types/charger";

export const sampleChargers: Charger[] = [
  {
    id: "openchargemap:sample-1",
    source: "openchargemap",
    sourceId: "sample-1",
    name: "Sample Station: complete record",
    operator: "Example Operator",
    location: {
      latitude: 38.9072,
      longitude: -77.0369,
      address: {
        line1: "100 Example Street",
        town: "Washington",
        stateOrProvince: "DC",
        postcode: "00000",
        country: "United States",
        formatted: "100 Example Street, Washington, DC 00000, United States",
      },
    },
    connectors: [
      {
        id: "openchargemap:sample-1:connector:0",
        type: "CCS1",
        providerTypeName: "Sample CCS Type 1",
        quantity: 4,
        powerKW: 150,
      },
      {
        id: "openchargemap:sample-1:connector:1",
        type: "CHADEMO",
        providerTypeName: "Sample CHAdeMO",
        quantity: 1,
        powerKW: 50,
      },
    ],
    status: {
      isOperational: true,
      label: "Reported operational",
      lastVerifiedAt: null,
    },
    distanceKm: 0.6,
    sourceUrl: null,
  },
  {
    id: "openchargemap:sample-2",
    source: "openchargemap",
    sourceId: "sample-2",
    name: "Sample Station: reported non-operational",
    operator: "Example Network",
    location: {
      latitude: 38.915,
      longitude: -77.04,
      address: {
        line1: null,
        town: "Washington",
        stateOrProvince: "DC",
        postcode: null,
        country: "United States",
        formatted: null,
      },
    },
    connectors: [
      {
        id: "openchargemap:sample-2:connector:0",
        type: "TYPE_1",
        providerTypeName: "Sample J1772",
        quantity: 2,
        powerKW: 7.2,
      },
    ],
    status: {
      isOperational: false,
      label: "Reported non-operational",
      lastVerifiedAt: null,
    },
    distanceKm: 1.4,
    sourceUrl: null,
  },
  {
    id: "openchargemap:sample-3",
    source: "openchargemap",
    sourceId: "sample-3",
    name: null,
    operator: null,
    location: { latitude: 38.89, longitude: -77.02, address: null },
    connectors: [
      {
        id: "openchargemap:sample-3:connector:0",
        type: "UNKNOWN",
        providerTypeName: null,
        quantity: null,
        powerKW: null,
      },
    ],
    status: { isOperational: null, label: "Status unknown", lastVerifiedAt: null },
    distanceKm: 2.3,
    sourceUrl: null,
  },
  {
    id: "openchargemap:sample-4",
    source: "openchargemap",
    sourceId: "sample-4",
    name: "Sample Station: no connector data",
    operator: "Example Operator",
    location: {
      latitude: 38.88,
      longitude: -77.0,
      address: {
        line1: "200 Example Avenue",
        town: "Washington",
        stateOrProvince: "DC",
        postcode: null,
        country: "United States",
        formatted: null,
      },
    },
    connectors: [],
    status: { isOperational: null, label: "Status unknown", lastVerifiedAt: null },
    distanceKm: 4.4,
    sourceUrl: null,
  },
];
