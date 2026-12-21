# Voltr Testing Strategy

## 1. Goals

Testing should protect the application's most important guarantees:

- Provider data is mapped correctly.
- Missing values are not fabricated.
- Invalid coordinates never become map markers.
- Search and filter behavior is predictable.
- Provider failures are not confused with empty results.
- API credentials remain server-side.
- The main user journey works across desktop and mobile.

Use a pragmatic test pyramid. Most tests should be fast unit tests; a smaller number should exercise route handlers and the browser workflow.

## 2. Test layers

### 2.1 Unit tests

Test pure functions and domain logic:
- Open Charge Map record normalization.
- Connector-type mapping.
- Operational status mapping.
- Address formatting.
- Coordinate validation.
- Haversine distance.
- Sorting.
- Connector filters.
- Power filters.
- Google Maps URL generation.

These tests should not call real external APIs.

### 2.2 API route tests

Test Route Handlers with mocked provider adapters or mocked `fetch`:
- Query validation.
- Missing API key.
- Successful provider response.
- Empty provider response.
- Upstream timeout.
- Upstream rate limit.
- Non-success upstream response.
- Invalid JSON.
- Malformed record.
- Partial record.
- Safe error mapping.
- Credential non-disclosure.

### 2.3 Component tests

Where practical, test:
- Selecting a charger card.
- Selecting a marker through a map interaction seam.
- Filters update visible results.
- Clearing filters restores results.
- Loading, empty, and error messages.
- Unknown values render correctly.

Avoid brittle tests that depend on MapLibre's internal DOM implementation. Test the integration boundary and key user-visible behavior.

### 2.4 End-to-end tests

At least one browser smoke test should cover:
1. Load the application.
2. Search a known test location or use a deterministic mocked geocoder.
3. Receive charger results.
4. Select a station.
5. Confirm details appear.
6. Apply a filter.
7. Open or verify the Google Maps navigation URL.

Use mocked external APIs for repeatable CI tests. A separate manual smoke test can verify real provider integration.

## 3. Important test cases

### Coordinates and query validation
- Valid latitude/longitude.
- Latitude above 90 or below -90.
- Longitude above 180 or below -180.
- Missing coordinate.
- Non-numeric coordinate.
- Infinite or NaN values.
- Zero, negative, and excessive radius.
- Invalid result limit.

### Normalization
- Full provider record.
- Missing station name.
- Missing operator.
- Partial address.
- Missing connector array.
- Unknown connector type.
- Multiple connectors with different power.
- Missing connector quantity.
- Missing power.
- Explicit operational status.
- Explicit non-operational status.
- Missing/unknown status.
- Invalid station coordinates.
- Missing provider ID.

### Filtering and sorting
- One selected connector.
- Multiple selected connectors (OR behavior).
- Station with multiple connector types.
- Unknown connector type.
- Minimum power threshold.
- Unknown power.
- Multiple connectors where only one meets the threshold.
- Distance ascending.
- Unknown distance sorts last.
- Stable ordering for equal distances.

### Provider failures
- Missing API key.
- Timeout.
- HTTP 429.
- HTTP 500.
- Invalid JSON.
- Unexpected response shape.
- Empty response.
- Provider response with partial records.

### Geolocation
- Success.
- Permission denied.
- Position unavailable.
- Timeout.
- API unavailable in browser.
- Invalid coordinates returned by mocked environment.

### Navigation
- Valid coordinates.
- Address fallback.
- Missing coordinates and address.
- URL encoding.
- Correct destination is selected station.

## 4. Test data

Maintain a small fixture set with cases for:
- Fully populated station.
- Partial station.
- Unknown status.
- Multiple connector types.
- Different power ratings.
- Invalid coordinates.
- Missing operator/address.

Fixtures must be labeled as test data and must never be silently used as production fallback data.

## 5. External integration tests

Real API tests should be optional and not required for every CI run because they can be rate-limited, unavailable, or nondeterministic.

A manual integration checklist should verify:
- API key configuration.
- Provider request works.
- Results contain expected real-world fields.
- Coordinates are plausible.
- Attribution is present.
- Nominatim requests follow policy.
- Map style and tiles load.

Do not commit a real API key to enable integration tests.

## 6. Tooling

Select tools compatible with the Next.js version and project conventions. A reasonable setup is:
- Vitest or Jest for unit tests.
- React Testing Library for component behavior.
- Playwright for browser end-to-end tests.

Do not install all tools automatically if a simpler configured test stack already exists.

## 7. Quality gates

Before merging a substantive change:
- Lint.
- Typecheck.
- Unit tests.
- Relevant route/component tests.
- Production build for significant changes.

CI should run deterministic tests without requiring external API credentials. A live API smoke test should be manual or separately configured with protected secrets.

## 8. Test reporting

When reporting test results:
- State exactly which commands were run.
- Report failures rather than hiding them.
- Distinguish tests not run from tests that passed.
- Do not claim live API integration works based only on mocked tests.

---

**Related:** [Index](README.md) · [IMPLEMENTATION_PLAN](IMPLEMENTATION_PLAN.md) · [DATA_MODEL](DATA_MODEL.md) · [API_SPEC](API_SPEC.md)
