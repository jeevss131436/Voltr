# CLAUDE.md — Voltr Engineering Guide

@AGENTS.md

This file defines project-specific instructions for AI coding assistants and contributors. It is a working engineering contract, not a substitute for the detailed specifications in `docs/`.

## 1. Product context

Voltr is an open-source EV charging station finder. Its MVP answers:

1. Where are charging stations near a selected location?
2. Which stations appear compatible with the driver's connector needs?
3. What operator, address, connector, power, and reported operational information is available?
4. How can the driver navigate to a selected station?

The MVP is charger discovery, not a complete EV travel-planning system.

### Documentation map

Read the documents that cover your task before changing anything. Each topic has one owning document; if two disagree, the owner wins and the other gets fixed.

| When you are working on | Read | Owns |
|---|---|---|
| Product behavior or scope | [PRODUCT_SPEC](docs/PRODUCT_SPEC.md) | Requirements, non-goals, acceptance criteria |
| Module boundaries, data flow, state | [ARCHITECTURE](docs/ARCHITECTURE.md) | System structure |
| Types, provider mapping, filtering, sorting | [DATA_MODEL](docs/DATA_MODEL.md) | Domain objects and their semantics |
| API routes | [API_SPEC](docs/API_SPEC.md) | Endpoint contracts and errors |
| Components, layout, wording | [UI_UX_SPEC](docs/UI_UX_SPEC.md) | Interface states and status language |
| Choosing what to build next | [IMPLEMENTATION_PLAN](docs/IMPLEMENTATION_PLAN.md) | Phase order and definition of done |
| Tests | [TESTING_STRATEGY](docs/TESTING_STRATEGY.md) | Test layers and quality gates |
| Secrets, location, external requests | [SECURITY_PRIVACY](docs/SECURITY_PRIVACY.md) | Security and privacy rules |
| Why something was decided | [DECISIONS](docs/DECISIONS.md) | Decision records and open decisions |
| Pull requests and commits | [CONTRIBUTING](docs/CONTRIBUTING.md) | Contribution process |

If your task depends on an item under "Open decisions", ask before choosing.

## 2. Non-goals

Do not add the following unless explicitly requested and specified:

- Authentication or user accounts.
- Payments, reservations, or charging-session initiation.
- Live connector occupancy unless a provider explicitly supplies it.
- AI chat or LLM agents.
- Vehicle-specific range prediction or route planning.
- A database, Redis, background workers, microservices, or a separate Go service.
- Analytics or location tracking beyond what is required for the requested feature.

Do not turn a small feature into a generalized framework.

## 3. Technology and architecture

- Use Next.js App Router and TypeScript.
- Use Next.js Route Handlers for server-side provider integration.
- Use MapLibre GL JS for map rendering.
- Use Tailwind CSS for styling.
- Use Open Charge Map as the initial charger data provider.
- Use Nominatim for geocoding, respecting its usage policy.
- Use OpenFreeMap as the initial map tile/style source.
- Use Google Maps URLs for navigation handoff.

Keep provider credentials server-side. Browser code must never receive the Open Charge Map API key.

Keep external provider response types separate from Voltr's normalized domain types. Convert provider data at the integration boundary. UI components should consume Voltr types, not raw Open Charge Map objects.

## 4. Code quality rules

- TypeScript strictness should remain enabled.
- Avoid `any`. If provider payloads are uncertain, accept `unknown` at the boundary and validate/narrow it.
- Prefer explicit types for API inputs, outputs, and domain entities.
- Keep functions focused and small.
- Use descriptive names; avoid clever abbreviations.
- Reuse components when they represent a real repeated concept, not merely to reduce line count.
- Avoid premature generic abstractions.
- Keep data fetching out of presentational components.
- Handle loading, empty, error, and partial-data states.
- Preserve unknown values as `null` or an explicit unknown state.
- Do not silently convert missing values to zero, false, or fabricated text.
- Avoid broad `try/catch` blocks that hide failures.
- Do not log API keys, precise user coordinates, or full provider payloads containing unnecessary personal/location data.

## 5. Data integrity

- Never claim that a station has a free connector unless the data source explicitly provides current connector availability.
- Distinguish station/equipment operational status from real-time occupancy.
- Do not infer price, access permission, connector quantity, or power if absent.
- Keep provider identifiers and source attribution available.
- If a field is missing, display an appropriate unknown/unavailable state.
- Treat external API responses as untrusted input. Validate coordinates, IDs, numeric values, URLs, and arrays before use.

## 6. API and provider rules

- Validate all query parameters on the server.
- Enforce sensible maximum search radii and result counts.
- Use timeouts for external requests.
- Return predictable error responses.
- Do not expose raw provider error bodies to users.
- Do not allow arbitrary proxy URLs or user-controlled upstream hosts.
- Respect provider rate limits and terms. Do not implement aggressive polling.
- Cache only where permitted by the provider's terms and with an explicit expiration policy.
- Avoid search-as-you-type requests to Nominatim; use explicit submission or a compliant debounce/interaction pattern only if policy permits.

## 7. Map rules

- Do not recreate the map instance on every React render.
- Initialize and destroy MapLibre resources in effects with correct cleanup.
- Keep map event handlers and marker lifecycle predictable.
- Avoid one React component per marker if the number of markers makes that approach unnecessarily expensive; choose a marker strategy appropriate to the expected result cap.
- Keep selected charger state synchronized between the list and map.
- Never assume a marker's display coordinates are valid without validation.
- Provide a usable list-based experience when the map fails to load.

## 8. UX rules

- The main workflow should be understandable without onboarding.
- Make the current search area and search radius visible.
- Show when results are stale, incomplete, or unavailable.
- Filters must be understandable and must not imply unsupported precision.
- Connector labels should be consistent and human-readable.
- Do not visually equate unknown status with operational or unavailable status.
- Keep mobile layouts usable: map, list, and detail views need a deliberate responsive behavior.
- Include keyboard focus states and accessible labels.

## 9. Testing expectations

For changes affecting behavior:

- Add or update unit tests for normalization, filtering, sorting, and validation.
- Add route-handler tests for query validation and provider failures.
- Test missing and malformed provider fields.
- Test that API keys are not included in browser responses.
- Test selected charger synchronization where practical.
- Run lint, typecheck, tests, and production build before declaring work complete.

Do not claim commands passed unless they were actually run and their exit status was successful.

## 10. Working method

Before editing:

1. Inspect the existing repository and package scripts.
2. Read the relevant documentation.
3. Identify the smallest coherent change.
4. State any assumptions if a requirement is ambiguous.

While editing:

- Avoid unrelated refactors.
- Preserve existing conventions unless they conflict with these specifications.
- Keep changes scoped and reviewable.
- Update documentation when contracts or user-visible behavior change.

After editing:

1. Run relevant tests.
2. Run lint and typecheck if configured.
3. Run a production build for substantial changes.
4. Summarize files changed, behavior added, commands run, and known limitations.

If a requirement conflicts with the current implementation or provider capabilities, explain the conflict instead of inventing a solution.
