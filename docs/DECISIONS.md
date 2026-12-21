# Voltr Architecture Decision Records

This document records important decisions and their rationale. It is intentionally lightweight; add an entry when a decision materially affects architecture, product scope, data semantics, or contributor expectations.

## ADR-001: Use Next.js as the full-stack application

**Status:** Accepted

**Decision:** Use Next.js App Router for the browser application and server-side API routes.

**Context:** The MVP needs a web interface and a small server-side layer for external API calls and secret protection. A separate backend would add deployment and maintenance overhead.

**Consequences:**
- One application and deployment.
- Provider keys remain server-side.
- Domain logic must still be separated into modules.
- If the backend later needs independent scaling or non-web consumers, revisit the decision.

## ADR-002: Use Open Charge Map as the initial charger data provider

**Status:** Accepted for MVP

**Decision:** Integrate Open Charge Map first.

**Context:** It offers public charging-station data suitable for a discovery MVP.

**Consequences:**
- Provider coverage and data quality determine what Voltr can show.
- Provider-specific response fields must be normalized.
- Usage terms, attribution, API limits, and freshness must be reviewed.
- The application should not claim live connector availability unless the data source explicitly supplies it.

## ADR-003: Use Nominatim for initial geocoding

**Status:** Accepted for initial development; production use subject to policy review

**Decision:** Use Nominatim for explicit place/address lookup.

**Context:** Open Charge Map charger lookup is coordinate-based; the app needs a way to turn a user-entered location into coordinates.

**Consequences:**
- Search is explicit-submit, not unrestricted autocomplete.
- Usage policy and rate limits must be respected.
- If usage grows, evaluate a hosted provider or self-hosting.

## ADR-004: Use MapLibre and OpenFreeMap

**Status:** Accepted for MVP

**Decision:** Use MapLibre GL JS for rendering and OpenFreeMap for the initial map style/tile source.

**Context:** The project needs an interactive map without implementing map rendering itself.

**Consequences:**
- Map style and tile availability are external dependencies.
- Attribution and usage terms must be respected.
- Map failure must not make the list view unusable.

## ADR-005: No database in the MVP

**Status:** Accepted

**Decision:** Do not introduce a database initially.

**Context:** The MVP retrieves provider records for a user-selected search area and does not require accounts, saved favorites, or persistent user data.

**Consequences:**
- No database migrations or operational database work.
- No persistent search history or user preferences.
- Add persistence only when a concrete feature requires it.

## ADR-006: Normalize external provider data

**Status:** Accepted

**Decision:** Create Voltr-owned TypeScript domain types and map provider responses at the server boundary.

**Context:** UI components should not be coupled to an external provider's response schema.

**Consequences:**
- A mapper and provider-level types are required.
- Tests can cover partial and malformed provider payloads.
- Future providers can be integrated without rewriting the UI.

## ADR-007: Operational status is not availability

**Status:** Accepted

**Decision:** Voltr will not label a station "available now" based only on an operational-status field.

**Context:** Station/equipment status and real-time connector occupancy are different concepts.

**Consequences:**
- UI uses "Reported operational", "Reported non-operational", or "Status unknown".
- Live occupancy is out of scope unless a provider supplies it with reliable semantics and freshness.

## ADR-008: DC metro is the initial test region, not a product restriction

**Status:** Accepted

**Decision:** Use the Washington, DC metropolitan area as the default/manual QA region while keeping all application logic geographically general.

**Context:** A familiar bounded region makes it easier to test searches and inspect data quality.

**Consequences:**
- Default map center may be in the DC area.
- Search and charger API must accept arbitrary valid coordinates.
- No region-specific assumptions in domain types or API contracts.

## ADR-009: Route planning is future scope

**Status:** Accepted

**Decision:** Do not include vehicle-specific route planning in the initial MVP.

**Context:** Route planning requires additional assumptions and data, including vehicle efficiency, battery state, route distance, elevation, weather, charging curves, and compatible station selection.

**Consequences:**
- README and UI must not imply route planning exists.
- Data model should not add speculative battery fields.
- Revisit after charger discovery is complete and reliable.

## ADR-010: Show distances in miles

**Status:** Accepted

**Decision:** Display distances in miles. Calculations and API values stay in kilometers.

**Context:** The initial test region is the Washington, DC area.

**Consequences:**
- Conversion happens only in presentation formatting.
- There is no unit preference setting in the MVP.

## Open decisions

These are not settled. The values are proposals; confirm one, then move it into an ADR and the owning document.

| Question | Proposed default | Owner once decided |
|---|---|---|
| Search radius | 10 km default, 50 km maximum | API_SPEC |
| Result count | 50 default, 100 maximum | API_SPEC |
| Power filter thresholds | Any, 50+ kW, 150+ kW | UI_UX_SPEC |
| HTTP status for `UPSTREAM_RATE_LIMITED` | 503, retryable (429 is reserved for Voltr's own limit) | API_SPEC |
| License | MIT, pending owner confirmation and a `LICENSE` file | README |

---

**Related:** [Index](README.md) · [ARCHITECTURE](ARCHITECTURE.md) · [PRODUCT_SPEC](PRODUCT_SPEC.md)
