# Voltr Implementation Plan

**Status:** Proposed delivery plan  
**Approach:** Small vertical slices, each ending in a working application

## 1. Delivery strategy

Build Voltr in thin, testable phases. Prefer a working end-to-end slice over building every frontend component first and integrating everything at the end.

The order below follows the product's dependency graph:
1. Establish a working project.
2. Build the interface with typed local fixtures.
3. Integrate the map.
4. Add real charger data through a server route.
5. Add geocoding and geolocation.
6. Add filters and navigation.
7. Test, polish, document, and release.

The implementation should not add AI, accounts, payments, route planning, or infrastructure not needed by the MVP.

## 2. Phase 0 — Repository foundation

### Work
- Inspect existing repository and preserve useful files.
- Confirm project name is Voltr.
- Scaffold Next.js App Router with TypeScript.
- Configure Tailwind.
- Configure linting and formatting.
- Add basic package scripts.
- Add `.gitignore`.
- Add `.env.example`.
- Add MIT license text if the project owner confirms MIT.
- Add initial source and docs directories.

### Acceptance criteria
- `npm install` succeeds.
- Development server starts.
- TypeScript check succeeds.
- Lint succeeds.
- Production build succeeds.
- No secret is committed.

## 3. Phase 1 — Product shell and typed fixtures

### Work
- Implement application shell.
- Implement header and location search visual structure.
- Implement sidebar.
- Implement charger card.
- Implement detail panel.
- Define normalized `Charger` and related types.
- Add clearly labeled development fixtures for UI work only.
- Add empty/loading/error states.

### Acceptance criteria
- Main screen renders at desktop and mobile sizes.
- Fixture data is visibly identified as development/sample data during development.
- Selecting a card updates the detail panel.
- No fixture is mistaken for real provider data in production.
- Components consume normalized domain types.

## 4. Phase 2 — MapLibre integration

### Work
- Install and configure MapLibre GL JS.
- Add a client-only map component.
- Configure OpenFreeMap style URL.
- Render valid charger fixture markers.
- Implement selected-marker state.
- Synchronize marker and card selection.
- Add map cleanup and error handling.
- Add required map attribution.

### Acceptance criteria
- Map renders without hydration errors.
- Map instance is not recreated on ordinary state changes.
- Markers match fixture coordinates.
- Selected card and marker remain synchronized.
- Map failure does not make the results list unusable.

## 5. Phase 3 — Open Charge Map integration

### Work
- Obtain an Open Charge Map API key.
- Add `OPEN_CHARGE_MAP_API_KEY` to local environment.
- Add server-only provider client.
- Add provider payload validation and mapping.
- Implement `GET /api/chargers`.
- Validate coordinate, radius, and result-limit parameters.
- Add request timeout and upstream error mapping.
- Replace fixtures with real data in normal application mode.

### Acceptance criteria
- API key is never returned to the browser.
- Valid searches return normalized charger records.
- Invalid coordinates are rejected.
- Invalid station records are safely excluded.
- Partial records remain usable where safe.
- Upstream failure is distinct from zero results.
- Missing provider fields remain unknown.
- Provider attribution is retained.

## 6. Phase 4 — Search and geolocation

### Work
- Implement `GET /api/geocode`.
- Add Nominatim adapter and policy-compliant request identity.
- Implement explicit search submission.
- Display multiple geocoding candidates.
- Add browser geolocation hook.
- Add permission, timeout, unsupported, and unavailable states.
- Update active search center only after a successful selection.

### Acceptance criteria
- Search by city/address/ZIP works.
- Ambiguous results can be selected.
- Geocoding no-match is distinct from upstream failure.
- Current location works where permission is granted.
- Denied permission does not break manual search.
- No continuous Nominatim autocomplete behavior is introduced.

## 7. Phase 5 — Filtering, sorting, and distance

### Work
- Implement Haversine distance helper.
- Sort results by straight-line distance.
- Implement connector filters.
- Implement power thresholds.
- Implement clear-all filters.
- Display active filters and filtered result count.

### Acceptance criteria
- Distance ordering is correct for known coordinates.
- Unknown distances sort last.
- Connector filters use normalized types.
- Power filters ignore unknown power values.
- Filters do not mutate source data.
- No-results-after-filtering is clearly distinguished from no stations returned by the provider.

## 8. Phase 6 — Station details and navigation

### Work
- Complete detail panel.
- Display connector-level power and quantity.
- Display operator and address.
- Display careful operational status wording.
- Add source attribution.
- Generate Google Maps directions URLs.
- Add fallback behavior for missing coordinates.

### Acceptance criteria
- All available fields display accurately.
- Missing fields show unknown/not-provided states.
- Status never implies plug-level occupancy.
- Navigation opens the selected station's destination.
- URL parameters are encoded safely.

## 9. Phase 7 — Quality, accessibility, and release

### Work
- Unit tests for normalization and utility functions.
- API route tests for validation and failures.
- Component tests for selection/filter interactions where practical.
- End-to-end smoke test for primary user flow.
- Accessibility review.
- Responsive layout review.
- Error-state review.
- README and contributor docs verification.
- Production build and deployment check.

### Acceptance criteria
- Lint passes.
- Typecheck passes.
- Tests pass.
- Production build passes.
- No secrets appear in source or client bundle.
- Core user journey works with live provider data.
- Known data and provider limitations are documented.

## 10. Dependency order

```mermaid
flowchart TD
    A[Repository Foundation] --> B[Typed UI and Fixtures]
    B --> C[MapLibre Integration]
    C --> D[Open Charge Map Adapter and API]
    D --> E[Search and Geolocation]
    E --> F[Filters and Distance]
    F --> G[Details and Navigation]
    G --> H[Testing, Accessibility, Release]
```

Some work can be parallelized, but provider integration should not precede the normalized data contract.

## 11. Definition of done

A feature is complete when:
- Its behavior matches the product specification.
- Inputs are validated.
- Loading, empty, and error states are handled.
- Missing data is represented honestly.
- Tests cover important logic and failure paths.
- Documentation is updated if a contract or behavior changed.
- Lint, typecheck, and relevant tests pass.
- The implementation does not introduce unrelated complexity.

## 12. Scope control

When considering a new feature, ask:
1. Does it directly improve charger discovery?
2. Does the required data source actually provide the information?
3. Can it be implemented without introducing disproportionate infrastructure?
4. Does it fit the normalized data model?
5. Can it be tested?

If the answer is no, defer it. The MVP should be a reliable charger finder, not a partially implemented travel platform.

---

**Related:** [Index](README.md) · [PRODUCT_SPEC](PRODUCT_SPEC.md) · [TESTING_STRATEGY](TESTING_STRATEGY.md) · [DECISIONS](DECISIONS.md)
