# Voltr API Specification

**Status:** Proposed MVP contract  
**Base path:** `/api`

This document describes Voltr's browser-facing API. These endpoints are owned by the application and must remain stable even if an upstream provider changes.

## 1. General conventions

- JSON responses use `Content-Type: application/json`.
- Query parameters are validated server-side.
- Coordinates use decimal degrees.
- Internal distance calculations use kilometers.
- Power is represented in kilowatts (kW).
- Missing optional data is represented as `null`, not fabricated.
- The server must not return provider credentials.
- Error responses use a predictable shape.

### 1.1 Error response

```json
{
  "error": {
    "code": "UPSTREAM_UNAVAILABLE",
    "message": "Charger data is temporarily unavailable.",
    "retryable": true
  }
}
```

The `message` is safe for display. Do not expose stack traces, API keys, raw upstream error bodies, or internal implementation details.

Suggested error codes:
- `INVALID_QUERY`
- `MISSING_CONFIGURATION`
- `UPSTREAM_RATE_LIMITED`
- `UPSTREAM_UNAVAILABLE`
- `UPSTREAM_INVALID_RESPONSE`
- `NOT_FOUND`
- `INTERNAL_ERROR`

## 2. `GET /api/chargers`

Returns charging stations around a coordinate.

### 2.1 Query parameters

| Parameter | Required | Type | Rules |
|---|---:|---|---|
| `latitude` | Yes | number | Between -90 and 90 |
| `longitude` | Yes | number | Between -180 and 180 |
| `distance` | No | number | Search radius in km; default selected by product configuration; enforce a maximum |
| `maxResults` | No | integer | Positive bounded integer; use a conservative default |

The initial implementation should select and document a maximum radius and maximum result count based on Open Charge Map's current API capabilities and fair-use terms. Do not assume arbitrary large requests are acceptable.

Example:

```http
GET /api/chargers?latitude=38.9072&longitude=-77.0369&distance=10&maxResults=100
```

### 2.2 Successful response

```json
{
  "data": [
    {
      "id": "openchargemap:12345",
      "source": "openchargemap",
      "sourceId": 12345,
      "name": "Example Charging Location",
      "operator": "Example Operator",
      "location": {
        "latitude": 38.9072,
        "longitude": -77.0369,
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
          "quantity": 2,
          "powerKW": 150
        }
      ],
      "status": {
        "isOperational": true,
        "label": "Reported operational",
        "lastVerifiedAt": null
      },
      "distanceKm": 1.42,
      "sourceUrl": null
    }
  ],
  "meta": {
    "center": {
      "latitude": 38.9072,
      "longitude": -77.0369
    },
    "distanceKm": 10,
    "resultCount": 1,
    "source": "Open Charge Map",
    "retrievedAt": "2026-01-01T12:00:00.000Z"
  }
}
```

The example is illustrative only. The application must not display these sample values as real records. The implementation must map actual provider fields and use actual source identifiers.

### 2.3 Behavior

- Validate coordinates and limits before making an upstream request.
- Add the Open Charge Map API key server-side.
- Request only the fields and result volume needed.
- Validate upstream records before returning them.
- Skip or quarantine records with invalid coordinates rather than rendering invalid markers.
- Preserve records with partial details when their identity and coordinates are valid.
- Calculate `distanceKm` from the request center if a valid station coordinate is present.
- Return an empty `data` array with HTTP 200 when the upstream request succeeded but no records matched.
- Return an error status when the upstream service failed. Do not disguise upstream failure as zero results.

### 2.4 Suggested status mapping

Provider status values must be mapped carefully:

| Normalized value | Meaning |
|---|---|
| `true` | Provider explicitly reports operational |
| `false` | Provider explicitly reports non-operational |
| `null` | Unknown, absent, or not safely mappable |

The display label can be more descriptive, but it must not imply connector occupancy.

## 3. `GET /api/geocode`

Converts a user-entered place/address query into location candidates.

### 3.1 Query parameters

| Parameter | Required | Type | Rules |
|---|---:|---|---|
| `q` | Yes | string | Trimmed, non-empty, bounded length |
| `limit` | No | integer | Small bounded number of candidates |

Example:

```http
GET /api/geocode?q=Silver%20Spring%2C%20Maryland&limit=5
```

### 3.2 Successful response

```json
{
  "data": [
    {
      "id": "nominatim:example-result-id",
      "label": "Silver Spring, Maryland, United States",
      "latitude": 38.9907,
      "longitude": -77.0261,
      "type": "place"
    }
  ],
  "meta": {
    "resultCount": 1,
    "source": "Nominatim"
  }
}
```

The example is illustrative. Use the actual Nominatim result identifier where available, or a stable request-local identifier if the provider does not offer one.

### 3.3 Behavior

- Reject empty or excessively long queries.
- Do not forward arbitrary user-controlled parameters to Nominatim.
- Use a descriptive application User-Agent/contact identity as required by the provider policy.
- Respect rate limits and caching requirements.
- Do not implement unrestricted search-as-you-type.
- Return a small set of candidates.
- Validate latitude and longitude before returning results.
- Return an empty array for a successful query with no matches.
- Distinguish no matches from upstream failure.

## 4. HTTP status codes

| Status | Use |
|---:|---|
| `200` | Successful request, including valid empty results |
| `400` | Invalid query parameters |
| `404` | Optional use for a resource-specific lookup if introduced |
| `429` | Voltr's own rate limit has been exceeded, if rate limiting is implemented |
| `500` | Unexpected internal failure |
| `502` | Invalid or unsuccessful upstream response |
| `503` | Required configuration missing or upstream temporarily unavailable |
| `504` | Upstream request timed out |

Be consistent. Do not expose upstream status codes without mapping them to the Voltr contract.

## 5. Upstream request rules

### Open Charge Map

- Use the official API endpoint and documented query parameters.
- Supply the API key using the provider's supported server-side mechanism.
- Do not hardcode credentials.
- Request a bounded geographic radius and bounded number of results.
- Set a request timeout.
- Handle rate limits and non-2xx responses.
- Confirm current API terms, attribution requirements, and fair-use limits before deployment.

### Nominatim

- Use the public service only within its published usage policy.
- Do not treat the public endpoint as a free high-volume autocomplete backend.
- Identify the application appropriately.
- Keep request volume low and cache only in a policy-compliant way.
- Consider a different geocoding provider or self-hosted Nominatim if usage grows beyond the public service's permitted use.

## 6. Security requirements

- `OPEN_CHARGE_MAP_API_KEY` is server-only.
- Do not accept an upstream URL from the caller.
- Validate numeric input and clamp or reject out-of-range limits.
- Set upstream timeouts.
- Do not return raw upstream error content.
- Avoid logging precise coordinates unless necessary for debugging and appropriately protected.
- Do not allow arbitrary redirects or proxy behavior.

## 7. Versioning

The MVP can use unversioned `/api` paths while the application is small. If breaking external integrations become likely, introduce a version prefix deliberately. Do not add versioning ceremony without a consumer need.

## 8. Contract testing

Tests should cover:
- Valid coordinate request.
- Missing coordinates.
- Non-numeric coordinates.
- Out-of-range coordinates.
- Negative/zero/too-large radius.
- Invalid result limit.
- Empty successful result.
- Provider timeout.
- Provider rate limit.
- Provider malformed JSON.
- Partial station record.
- Invalid station coordinates.
- Missing API key.
- No leakage of provider credentials.
- Geocoder no-match and failure behavior.

---

**Related:** [Index](README.md) · [DATA_MODEL](DATA_MODEL.md) · [ARCHITECTURE](ARCHITECTURE.md) · [SECURITY_PRIVACY](SECURITY_PRIVACY.md)
