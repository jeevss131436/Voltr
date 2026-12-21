# Voltr Architecture

**Status:** Proposed MVP architecture  
**Architecture style:** Modular monolith / Next.js full-stack application

## 1. Architectural overview

Voltr is a browser-based application backed by Next.js Route Handlers. The browser renders the interface and map, manages temporary interaction state, and calls Voltr's own API routes. The server validates requests, communicates with external providers, normalizes provider data, and returns application-owned response contracts.

The MVP does not require a separate backend service, database, queue, or microservice deployment.

```mermaid
flowchart TD
    DRIVER[EV Driver / Browser]
    subgraph CLIENT[Next.js Client]
      APP[Application Shell]
      SEARCH[Location Search]
      MAP[MapLibre Map]
      LIST[Charger Results]
      DETAIL[Charger Details]
      STATE[Shared UI State]
      GEO[Browser Geolocation]
    end

    subgraph SERVER[Next.js Server]
      CHARGER_ROUTE[GET /api/chargers]
      GEOCODE_ROUTE[GET /api/geocode]
      VALIDATE[Validation]
      OCM_ADAPTER[Open Charge Map Adapter]
      NOMINATIM_ADAPTER[Nominatim Adapter]
      NORMALIZE[Provider Normalization]
    end

    OCM[Open Charge Map]
    NOMINATIM[Nominatim]
    TILES[OpenFreeMap Tiles / Styles]
    GOOGLE[Google Maps Directions]

    DRIVER --> APP
    APP --> SEARCH
    APP --> MAP
    APP --> LIST
    APP --> DETAIL
    SEARCH --> STATE
    MAP --> STATE
    LIST --> STATE
    DETAIL --> STATE
    GEO --> STATE
    STATE --> CHARGER_ROUTE
    SEARCH --> GEOCODE_ROUTE
    CHARGER_ROUTE --> VALIDATE
    VALIDATE --> OCM_ADAPTER
    OCM_ADAPTER --> OCM
    OCM_ADAPTER --> NORMALIZE
    NORMALIZE --> CHARGER_ROUTE
    GEOCODE_ROUTE --> VALIDATE
    VALIDATE --> NOMINATIM_ADAPTER
    NOMINATIM_ADAPTER --> NOMINATIM
    MAP --> TILES
    DETAIL --> GOOGLE
```

## 2. Core architectural principles

### 2.1 Modular monolith

Keep the application in one Next.js project with clear internal boundaries. This reduces deployment and operational complexity while preserving separation of concerns.

A modular monolith does not mean putting everything in one file. It means modules have clear responsibilities but are deployed together.

### 2.2 Provider isolation

Open Charge Map and Nominatim are external dependencies. Their raw response shapes must not leak into UI components or become the application's domain model.

The provider adapter owns:
- Building upstream requests.
- Adding server-side credentials.
- Handling upstream HTTP errors and timeouts.
- Parsing and validating external payloads.
- Mapping provider fields into Voltr types.

### 2.3 Server-side secrets

The Open Charge Map key is read only by server-side code. It must not use a `NEXT_PUBLIC_` prefix, be returned in JSON, or be included in logs.

### 2.4 Explicit uncertainty

External data is not always complete. A missing value remains missing. A provider-reported operational flag is not equivalent to real-time connector availability.

### 2.5 Smallest adequate infrastructure

The MVP uses:
- Next.js server runtime.
- External provider APIs.
- No database.
- No authentication.
- No background jobs.
- No persistent user-location storage.

## 3. Runtime responsibilities

### 3.1 Browser

The browser is responsible for:
- Rendering the user interface.
- Rendering the MapLibre map.
- Requesting location permission after explicit user action.
- Managing temporary search, filter, map viewport, and selected-station state.
- Calling Voltr API routes.
- Opening Google Maps navigation links.

The browser is not responsible for:
- Holding the Open Charge Map API key.
- Calling authenticated Open Charge Map endpoints directly.
- Normalizing raw provider payloads.
- Claiming live availability from station status fields.

### 3.2 Next.js server

The server is responsible for:
- Validating query parameters.
- Calling external APIs.
- Enforcing result and radius limits.
- Normalizing data.
- Returning stable Voltr API responses.
- Translating provider failures into safe, predictable errors.

### 3.3 External services

**Open Charge Map**
- Source of charger location and equipment information.
- May provide operator, address, connectors, power, and status fields.
- Data completeness and freshness vary.

**Nominatim**
- Converts user-entered place/address text to coordinates.
- Must be used according to its published usage policy.
- Not suitable for unrestricted autocomplete or high-volume geocoding.

**OpenFreeMap**
- Provides map style/tile infrastructure for MapLibre.
- Review its current usage terms and attribution requirements before production deployment.

**Google Maps URLs**
- Receives a destination coordinate/address and opens directions.
- Voltr does not need to call a Google Maps Directions API for simple navigation handoff.

## 4. Suggested source layout

The exact layout can evolve, but responsibilities should remain clear.

```text
src/
  app/
    api/
      chargers/
        route.ts
      geocode/
        route.ts
    layout.tsx
    page.tsx
    globals.css

  components/
    layout/
      AppHeader.tsx
      AppShell.tsx
    map/
      MapView.tsx
      ChargerMarker.tsx
    chargers/
      ChargerSidebar.tsx
      ChargerCard.tsx
      ChargerDetails.tsx
      ChargerFilters.tsx
    search/
      LocationSearch.tsx
    ui/

  hooks/
    useChargers.ts
    useGeolocation.ts

  lib/
    providers/
      open-charge-map/
        client.ts
        mapper.ts
        schemas.ts
      nominatim/
        client.ts
        mapper.ts
    map/
      google-maps-url.ts
      distance.ts
    validation/
      query-params.ts

  types/
    charger.ts
    location.ts
    api.ts
```

Do not create empty modules simply to match this tree. Add files when there is implementation to put in them.

## 5. Request and data flows

### 5.1 Search by place

1. User enters a city, address, or ZIP/postal code.
2. Client submits an explicit search to `GET /api/geocode?q=...`.
3. Server validates the query length and allowed parameters.
4. Nominatim adapter sends a compliant geocoding request.
5. Server maps provider results into a small `GeocodedLocation` response.
6. Client displays candidates or selects a result.
7. Chosen coordinates become the active search center.
8. Client requests `GET /api/chargers` with coordinates and radius.

### 5.2 Use current location

1. User clicks the current-location control.
2. Browser requests permission using `navigator.geolocation`.
3. On success, client validates the returned coordinate values.
4. Coordinates become the active search center.
5. Client requests nearby chargers.
6. If permission is denied or unavailable, show a useful error and retain manual search.

The MVP should not persist coordinates beyond the current application session.

### 5.3 Charger retrieval

1. Client requests Voltr's charger endpoint.
2. Route Handler validates latitude, longitude, radius, and optional result limit.
3. Server calls Open Charge Map with the API key.
4. Adapter validates the upstream response shape.
5. Mapper converts valid records to the normalized `Charger` model.
6. Route Handler returns the normalized records and response metadata.
7. Client updates list and map from the same result set.

### 5.4 Selecting a charger

1. User selects a list card or map marker.
2. Shared state stores the selected Voltr charger ID.
3. Map and list derive selected styling from that ID.
4. Detail panel renders the selected normalized record.
5. Navigation URL is generated from validated coordinates or address.

## 6. State ownership

Use a single shared owner for state that must stay synchronized across multiple components.

| State | Suggested owner | Notes |
|---|---|---|
| Active search center | Page-level state or a focused search hook | Coordinates and display label |
| Search radius | Page-level state | Explicitly show the active radius |
| Charger records | `useChargers` | Include loading/error state |
| Selected charger ID | Page-level state | Shared by map, list, detail |
| Filters | Page-level state or `useChargerFilters` | Avoid duplicating filter values |
| Search input text | Search component | Draft query can be local |
| Geolocation request state | `useGeolocation` | Permission/loading/error |
| Map viewport | Map component | Keep transient map camera state local |

Avoid Redux or a global state library until there is a demonstrated need.

## 7. Map architecture

MapLibre is an imperative map library; React is declarative. Keep the integration boundary deliberate.

- Initialize the map in a client component.
- Store the map instance in a ref.
- Initialize after the container exists.
- Clean up the map instance and event listeners on unmount.
- Update the camera when the active search center changes.
- Update markers when charger data or selected ID changes.
- Avoid recreating the entire map when React state changes.
- Use stable IDs for marker-to-charger mapping.
- Provide a list fallback if map initialization or tile loading fails.

For a small bounded result set, DOM markers may be acceptable and easy to implement. If marker count becomes large, use a GeoJSON source and symbol/circle layers with clustering. Choose based on actual performance, not speculation.

## 8. Distance calculations

The API provider may or may not return a useful distance for the active center. Voltr can calculate straight-line distance from the search center to each valid station coordinate using the Haversine formula.

This is **not driving distance**. Label it as approximate distance or straight-line distance where confusion is possible. Do not present it as route distance or travel time.

Store calculations in a consistent internal unit, preferably kilometers. Format for display at the presentation boundary.

## 9. Caching and rate limits

The MVP should avoid aggressive polling and repeated identical requests.

Potential policy:
- Debounce or explicitly submit charger searches.
- Cache provider responses only where Open Charge Map terms permit.
- Use short-lived in-memory caching only if it is safe for the chosen deployment model.
- Do not assume in-memory cache is shared across serverless instances.
- Respect Nominatim's usage policy; do not use it as a high-frequency autocomplete service.
- Expose upstream rate limiting as a clear user-facing retry state.

Caching behavior and TTLs should be documented once selected. Do not add Redis solely for caching in the MVP.

## 10. Error boundaries

Expected failures include:
- Missing API key.
- Invalid request parameters.
- Upstream timeout.
- Upstream rate limit.
- Upstream non-success response.
- Invalid or unexpected provider payload.
- No stations found.
- Geocoding no match.
- Browser location permission denied.
- Map style/tile failure.

Each should have a controlled UI state. A provider failure must not be rendered as an empty result set, because "no chargers found" and "charger search failed" mean different things.

## 11. Security and privacy

- Keep provider secrets on the server.
- Validate all user input.
- Bound result count and search radius.
- Never create an arbitrary URL proxy.
- Do not log API keys.
- Avoid logging exact user coordinates.
- Request geolocation only after explicit action.
- Do not persist location history in the MVP.
- Encode Google Maps URL parameters.
- Treat all upstream data as untrusted.

See `SECURITY_PRIVACY.md` for additional requirements.

## 12. Deployment model

The application can be deployed as a single Next.js application on a platform that supports the required server runtime and environment variables.

Deployment requirements:
- Configure `OPEN_CHARGE_MAP_API_KEY` as a server-side environment variable.
- Configure the production origin and allowed host behavior as needed.
- Verify map style/tile attribution.
- Review Open Charge Map and Nominatim terms for production traffic.
- Add basic error monitoring only when the deployment warrants it.
- Do not assume local development behavior proves production rate-limit compliance.

## 13. Future extension points

The architecture leaves room for:
- Additional charger providers behind a common provider interface.
- Local persistence for favorites.
- Vehicle profiles.
- Route planning and charging-stop selection.
- More detailed status sources.

These are extension points, not reasons to build abstractions now. Introduce a provider interface when a second provider is actually implemented or when testing clearly benefits from it.

---

**Related:** [Index](README.md) · [DATA_MODEL](DATA_MODEL.md) · [API_SPEC](API_SPEC.md) · [SECURITY_PRIVACY](SECURITY_PRIVACY.md) · [DECISIONS](DECISIONS.md)
