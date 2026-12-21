# Voltr Data Model

**Status:** Proposed MVP domain model

## 1. Purpose

Voltr consumes data from external providers but should not make its UI and internal logic depend directly on provider-specific response formats.

This document defines the normalized domain objects used inside the application and the principles for mapping external data into them.

## 2. Design principles

1. **Provider independence:** UI components consume Voltr types, not Open Charge Map payloads.
2. **Preserve source identity:** every charger retains its provider and provider record ID.
3. **Represent uncertainty:** missing or untrusted values are `null` or explicitly unknown.
4. **Validate boundaries:** upstream JSON is untrusted and must be narrowed before use.
5. **Avoid premature detail:** model only fields required by current product behavior or necessary to preserve useful source information.
6. **Use explicit units:** power in kW, coordinates in decimal degrees, distance in km, timestamps in ISO 8601.

## 3. Core TypeScript types

The following is a proposed starting point. Adjust field names to match the final implementation, but preserve the semantics.

```typescript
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

export type GeocodedLocation = {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
  type: string | null;
};
```

The connector union is a Voltr vocabulary, not a claim that every provider uses exactly these names. The mapping layer must translate known provider values and preserve the original provider type string.

## 4. Identifier strategy

Use a stable, provider-qualified identifier for the application:

```text
openchargemap:<provider-record-id>
```

This reduces the risk of collisions if Voltr later adds another provider.

Keep both:
- `id`: Voltr's stable, provider-qualified string ID.
- `sourceId`: the original provider ID in its original safe representation.

Do not use array index as a charger ID.

Connector IDs may be derived from a stable provider connector ID when available. If none exists, use a deterministic record-local identifier based on the station and connector index. Do not imply that such an identifier is globally stable across provider updates.

## 5. Nullability and unknown values

Missing information is normal. The following rules are mandatory:

| Field | If absent |
|---|---|
| Name | `null`; UI may show "Unnamed charging station" |
| Operator | `null`; UI shows "Operator not provided" |
| Address | `null` or partial address fields |
| Connector type | `UNKNOWN` if a connector record exists but type cannot be mapped |
| Connector quantity | `null` |
| Power | `null` |
| Operational status | `null` |
| Last verified timestamp | `null` |
| Source URL | `null` |
| Distance | `null` if coordinates or center are invalid |

Never substitute:
- 0 kW for unknown power.
- 0 connectors for unknown quantity.
- `false` for unknown operational status.
- "Available" for unknown status.
- A guessed operator or address.

## 6. Connector normalization

Provider connector names may vary in spelling, capitalization, or taxonomy. Normalize only values that can be mapped with reasonable confidence.

Suggested mapping examples:
- CCS Type 1 → `CCS1`
- CCS Type 2 → `CCS2`
- CHAdeMO → `CHADEMO`
- Tesla/NACS → map to `NACS` only when the provider's value clearly denotes the NACS connector standard; preserve the provider's original name.
- Type 2 → `TYPE_2`
- Type 1 / J1772 → `TYPE_1` when the provider taxonomy supports that mapping.
- Unknown or ambiguous provider values → `OTHER` or `UNKNOWN`, with the original name retained.

Do not conflate a vehicle brand with a connector standard. "Tesla" can refer to a network, vehicle, connector, or legacy connector naming. Mapping must follow the provider's documented meaning.

The UI should use friendly labels while preserving technical accuracy.

## 7. Power normalization

- Store numeric power in kW.
- Accept only finite, non-negative numeric values that pass sensible validation.
- If a provider supplies watts, convert to kW only when the source unit is explicit.
- Do not infer power from connector type.
- Do not treat a station's maximum rated power as the power a specific vehicle will receive.

If a station has multiple connectors with different power values, retain connector-level values. A station-level summary may display the maximum known connector power, but it must be labeled as the maximum listed power and must not erase connector-level differences.

## 8. Operational status semantics

Use a tri-state representation:
- `true`: provider explicitly reports operational.
- `false`: provider explicitly reports non-operational.
- `null`: missing, unknown, or unmappable.

The interface should communicate that this is provider-reported operational status. It does not mean a connector is currently unoccupied, compatible with every vehicle, or guaranteed to work when the driver arrives.

Do not add a separate `isAvailable` field unless a source supplies real-time availability with clear semantics and timestamp/freshness information.

## 9. Distance calculation

Distance is measured from the active search center to the station coordinate using a great-circle calculation such as Haversine.

- Store in kilometers.
- Round only for display.
- Do not call it driving distance.
- Do not infer ETA from straight-line distance.
- If the station coordinate is invalid, distance is `null`.

## 10. Provider adapter boundary

Keep provider payloads separate from domain models.

Suggested types:

```typescript
type OpenChargeMapRawRecord = unknown;

function mapOpenChargeMapRecord(
  raw: OpenChargeMapRawRecord,
  searchCenter: Coordinate
): Charger | null;
```

The actual mapper should:
1. Validate that the payload is an object.
2. Validate provider record ID.
3. Validate station coordinates.
4. Safely read optional nested fields.
5. Map connector records.
6. Normalize status.
7. Build a provider-qualified ID.
8. Calculate distance when possible.
9. Return `null` for records that cannot safely be represented, especially those without valid coordinates or identity.

Do not cast arbitrary JSON directly to a trusted TypeScript interface.

## 11. Geocoding model

Nominatim results should be mapped into `GeocodedLocation` objects. Keep the minimum useful fields: a stable/request-local ID, display label, latitude, longitude, and optional result type.

Validate coordinate strings before conversion. Reject `NaN`, infinity, and out-of-range coordinates.

## 12. Filtering semantics

- Connector filter: a station matches when at least one known connector matches one of the selected connector types.
- Power filter: a station matches when at least one known connector has a power value meeting the selected threshold.
- Unknown connector/power values do not satisfy a positive filter.
- With no active filter, partial records remain visible.
- Filters should not mutate source records.

Decide whether multiple selected connector types use OR semantics (recommended: any selected connector type) and document that behavior in the UI.

## 13. Sorting semantics

Default sort is ascending straight-line distance from the active search center.

- Known distances sort before unknown distances.
- Use a stable secondary sort such as station name or provider ID.
- Do not sort unknown distances as zero.

## 14. Data provenance

Each charger should retain source identity. Where useful, display "Data from Open Charge Map" and link to the provider's record if a valid source URL is available.

External provider terms may impose attribution or display requirements. Verify them before release.

## 15. Example domain record

This example illustrates shape only. It is not real station data.

```json
{
  "id": "openchargemap:12345",
  "source": "openchargemap",
  "sourceId": 12345,
  "name": null,
  "operator": "Example Operator",
  "location": {
    "latitude": 38.9,
    "longitude": -77.0,
    "address": {
      "line1": null,
      "town": "Washington",
      "stateOrProvince": "DC",
      "postcode": null,
      "country": "United States",
      "formatted": "Washington, DC, United States"
    }
  },
  "connectors": [
    {
      "id": "openchargemap:12345:connector:0",
      "type": "CCS1",
      "providerTypeName": "Example provider connector label",
      "quantity": null,
      "powerKW": 150
    }
  ],
  "status": {
    "isOperational": null,
    "label": "Status unknown",
    "lastVerifiedAt": null
  },
  "distanceKm": 2.1,
  "sourceUrl": null
}
```

---

**Related:** [Index](README.md) · [API_SPEC](API_SPEC.md) · [ARCHITECTURE](ARCHITECTURE.md) · [TESTING_STRATEGY](TESTING_STRATEGY.md)
