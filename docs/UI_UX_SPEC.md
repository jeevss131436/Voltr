# Voltr UI/UX Specification

**Status:** Proposed MVP experience

## 1. Design objective

Voltr should feel like a focused utility, not a dashboard full of controls. The primary task is to find a suitable charger quickly.

The interface should make the map and nearby results the center of the experience. Search and filters should be easy to reach, while detailed station information should appear only when a station is selected.

The visual design should be polished but restrained:
- Clear hierarchy.
- Strong legibility.
- Minimal decoration.
- Consistent spacing and typography.
- Obvious selected and interactive states.
- Accessible contrast and focus indicators.
- Responsive behavior rather than a desktop-only layout.

## 2. Primary application layout

### Desktop

Recommended layout:
- Compact top header with Voltr identity and location search.
- Main content area split between results sidebar and map.
- Sidebar contains result count, filters, sorting, and station cards.
- Map occupies the remaining width.
- Selected station details appear in a panel within the sidebar or as a clearly integrated detail view.

The map should remain visually dominant, but the list must be usable without relying on map interaction.

### Mobile

Avoid shrinking the desktop two-column layout into unreadable columns.

Recommended mobile behavior:
- Header and search at the top.
- Map as the initial primary view.
- A bottom sheet or tab switcher for nearby stations and selected details.
- Filters accessible without covering the entire map permanently.
- Touch targets large enough for normal use.
- Navigation action prominent in station details.

**Chosen pattern:** below 768 px wide, a two-button switcher shows either the map (the default) or the list. Station details replace the list in the same area, with a "Back to results" control. At 768 px and wider, the list and map sit side by side.

## 3. Main screen regions

### 3.1 Header

Contains:
- Voltr wordmark/name.
- Location search field.
- Search submission control.
- Current-location control.
- Optional small settings/about entry if required.

Avoid filling the header with secondary actions.

### 3.2 Location search

Requirements:
- Placeholder example such as "Search city, address, or ZIP".
- Submit on Enter and search button.
- Show loading state while geocoding.
- Present multiple candidates when a query is ambiguous.
- Show a useful no-results state.
- Do not clear the current search center until a new location is successfully selected.
- Avoid unrestricted search-as-you-type requests to public Nominatim.

### 3.3 Map

Requirements:
- MapLibre map with OpenFreeMap style.
- Charger markers for valid records.
- Visually distinct selected marker.
- Pan and zoom controls.
- A current-location indicator when location permission succeeds.
- A visible indication of the active search area or radius where useful.
- Attribution required by the map style/data source.

Map interactions:
- Click marker → select charger.
- Select charger card → highlight marker and optionally pan map.
- Change search center → update map camera and charger query.
- Map movement alone does not need to trigger new data requests in the MVP.

### 3.4 Charger sidebar

Contains:
- Search center label.
- Result count.
- Sort control if additional sorting is implemented; otherwise show distance sorting as the default.
- Connector filters.
- Charging-power filter.
- Scrollable result list.

Each card should show a concise summary:
- Station name or fallback.
- Approximate distance.
- Operator when available.
- Connector summary.
- Maximum listed power when available.
- Reported status with careful wording when available.

Do not overload cards with every field. Details belong in the selected-station panel.

### 3.5 Charger detail panel

Show:
- Station name.
- Operator.
- Full available address.
- Connector types.
- Connector quantities when known.
- Power per connector where available.
- Provider-reported operational status.
- Source attribution.
- "Get directions" action.

Missing data should be rendered as "Not provided" or "Unknown", not omitted in a way that could imply the station has none.

### 3.6 Filters

Connector filters:
- Display understandable labels.
- Support multiple selections.
- Use OR semantics across selected connector types.
- Clearly show active filters.
- Provide a clear-all action.

Power filters:
- Use simple thresholds or bands selected during implementation.
- Apply only to known connector-level power values.
- Do not imply a station is capable of delivering a given power to every vehicle.

Filtering is client-side over the currently loaded result set for the MVP.

## 4. Interaction states

Every major component needs explicit states.

### Search
- Idle.
- Submitting.
- Results found.
- Multiple candidates.
- No matches.
- Provider error.
- Invalid input.

### Geolocation
- Idle.
- Requesting permission/location.
- Success.
- Permission denied.
- Position unavailable.
- Timed out.
- Unsupported browser.

### Charger retrieval
- Initial loading.
- Refreshing.
- Success with results.
- Success with zero results.
- Provider error.
- Missing configuration.

Do not show an empty map/list as if there are no chargers when the API request failed.

### Selected station
- No selection.
- Selected station with complete details.
- Selected station with partial details.
- Selected station removed from current result set.

### Map
- Loading style/tiles.
- Ready.
- Tile/style error.
- No markers.
- Invalid coordinate record excluded.

## 5. Status and trust language

Use labels that reflect the underlying data:

| Data state | Suggested UI |
|---|---|
| Provider says operational | "Reported operational" |
| Provider says non-operational | "Reported non-operational" |
| Provider has no status | "Status unknown" |
| No connector data | "Connector details unavailable" |
| No power data | "Power not provided" |

Do not use:
- "Available now" unless a source provides current occupancy.
- "Guaranteed working".
- "Fast charging" without a clear power threshold and explanation.
- "Free" unless the price data explicitly supports it.

A short explanatory note can say: "Operational status is provider-reported and does not indicate whether a plug is currently free."

## 6. Navigation action

The selected station's navigation action should:
- Be visually prominent.
- Open Google Maps directions.
- Prefer validated latitude/longitude.
- Fall back to an address only when coordinates are unavailable and the address is usable.
- Use safe URL encoding.
- Open in a new browsing context when appropriate.

Do not claim the driver has begun navigation inside Voltr.

## 7. Accessibility

- Use semantic buttons, labels, headings, and lists.
- All controls must be keyboard reachable.
- Provide visible focus indicators.
- Do not use color as the only status indicator.
- Provide accessible names for map controls and icon-only buttons.
- Ensure text and controls meet reasonable contrast standards.
- Avoid trapping keyboard focus in map interactions.
- Ensure list results remain accessible even if the map is difficult to use with assistive technology.

## 8. Responsive behavior

Test at minimum:
- Narrow mobile viewport.
- Typical mobile viewport.
- Tablet viewport.
- Desktop viewport.
- Wide desktop viewport.

Check:
- Search field does not overflow.
- Filters remain reachable.
- Result list scrolls independently where appropriate.
- Detail panel does not cover critical controls.
- Map retains enough area to be useful.
- Touch targets remain usable.

## 9. Visual system

Establish a small set of design tokens rather than styling every component independently:
- Background and surface colors.
- Primary and secondary text.
- Border and divider.
- Accent color.
- Positive, warning, and negative semantic colors.
- Spacing scale.
- Border radius scale.
- Typography scale.
- Elevation/shadow rules.

A dark map-friendly visual theme is a reasonable direction, but readability and status clarity take priority over aesthetic novelty.

## 10. Performance and perceived speed

- Keep initial client bundle reasonable.
- Load MapLibre only in client-side code.
- Avoid rerendering the map on unrelated state changes.
- Bound result count.
- Use stable keys for list items and markers.
- Show loading feedback promptly.
- Avoid excessive upstream requests.
- Do not fetch the same charger set repeatedly because a component rerendered.

## 11. UI acceptance checklist

- [ ] A user can search for a place.
- [ ] A user can use browser geolocation.
- [ ] Map centers on the selected location.
- [ ] Valid charger records appear as markers.
- [ ] Result list is distance-sorted.
- [ ] Selecting a card selects its marker.
- [ ] Selecting a marker selects its card.
- [ ] Connector filters work.
- [ ] Power filters work.
- [ ] Partial/missing data is clear.
- [ ] Operational status is not presented as live occupancy.
- [ ] Google Maps handoff works.
- [ ] Search, geolocation, API, and map failures have useful states.
- [ ] Mobile layout is usable.
- [ ] Keyboard and screen-reader basics are covered.

---

**Related:** [Index](README.md) · [PRODUCT_SPEC](PRODUCT_SPEC.md) · [DATA_MODEL](DATA_MODEL.md) · [TESTING_STRATEGY](TESTING_STRATEGY.md)
