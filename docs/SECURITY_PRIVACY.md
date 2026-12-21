# Voltr Security and Privacy Notes

## 1. Scope

Voltr is a location-aware web application that queries external data providers. The MVP does not require accounts or store user location history.

This document defines baseline security and privacy expectations. It is not a substitute for a formal security audit or legal review.

## 2. Secrets management

- Store the Open Charge Map API key in a server-only environment variable.
- Do not prefix it with `NEXT_PUBLIC_`.
- Do not return it from Route Handlers.
- Do not log it.
- Do not commit `.env.local`.
- Provide `.env.example` with placeholder values only.
- Configure production secrets through the deployment platform's secret/environment configuration.

If a key is accidentally committed, revoke/rotate it. Removing it from the latest commit is not sufficient if it remains in repository history.

## 3. Input validation

Treat all browser input as untrusted.

Validate:
- Latitude and longitude ranges.
- Radius and result limits.
- Search query length.
- Geocoder result identifiers.
- Provider response IDs.
- Connector power and quantity.
- Address and coordinate fields.
- URLs before rendering them as links.

Never accept an arbitrary upstream URL from the browser. The server should call only known provider hosts.

## 4. Upstream requests

- Set timeouts.
- Bound response sizes where practical.
- Handle redirects deliberately.
- Do not expose raw provider error responses.
- Avoid unbounded retries.
- Respect rate limits.
- Do not proxy arbitrary user-selected hosts.
- Validate response payloads before use.

## 5. Browser location privacy

- Request location only after an explicit user action.
- Explain why location permission is requested.
- Do not request location on page load.
- Do not persist precise coordinates in the MVP.
- Do not send coordinates to analytics or third-party telemetry unless separately disclosed and justified.
- Avoid logging precise coordinates.
- Allow manual location search when permission is denied.

The browser's location permission is controlled by the user and browser. Voltr should not imply it can bypass or override that permission.

## 6. Geocoding policy

Nominatim's public service has usage requirements. The application must:
- Identify itself appropriately.
- Respect rate limits.
- Avoid unrestricted autocomplete.
- Avoid bulk geocoding.
- Cache only in a way consistent with policy.
- Reassess the provider if traffic grows.

A public API being reachable without a key does not mean it can be used without limits.

## 7. Cross-site behavior and links

- Encode Google Maps URL parameters.
- Use safe external-link behavior when opening a new tab.
- Do not render arbitrary HTML from provider fields.
- Treat provider-provided names and addresses as text.
- Validate source URLs before rendering clickable links.

## 8. Data accuracy and safety

Voltr is informational. It cannot guarantee:
- A station is currently operational.
- A connector is unoccupied.
- The charger supports a particular vehicle in every circumstance.
- Advertised power will be delivered.
- A station is accessible to the public at the time of arrival.

Use clear caveats where relevant. Avoid language that could lead a driver to believe a charge is guaranteed.

## 9. Logging and monitoring

For the MVP:
- Log server errors without secrets.
- Avoid logging precise location data.
- Do not log full provider payloads by default.
- Keep error messages safe for public display.
- Add monitoring only with an appropriate privacy review.

## 10. Reporting vulnerabilities

A repository should provide a private contact channel for reporting security issues before public release. Do not ask reporters to post API keys, personal location data, or exploit details in public issues.

---

**Related:** [Index](README.md) · [ARCHITECTURE](ARCHITECTURE.md) · [API_SPEC](API_SPEC.md) · [CONTRIBUTING](CONTRIBUTING.md)
