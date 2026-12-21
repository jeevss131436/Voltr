# Contributing to Voltr

Thanks for your interest in contributing to Voltr. The project aims to remain useful, approachable, and easy to maintain.

## 1. What the project is

Voltr is an open-source EV charging station finder. The MVP focuses on:
- Finding nearby charging stations.
- Searching by place or current location.
- Viewing chargers on a map and in a list.
- Filtering by connector type and charging power.
- Inspecting available station details.
- Opening navigation in Google Maps.

The MVP does not include accounts, payments, live plug occupancy, AI, or full EV route planning.

## 2. Before starting

For substantial work:
1. Check existing issues and pull requests.
2. Open an issue describing the problem or proposed feature.
3. Explain the user value and expected scope.
4. Identify any external API or data dependency.
5. Wait for discussion before investing in a large change.

Small documentation fixes and obvious bugs can be submitted directly.

## 3. Development setup

Prerequisites:
- Supported Node.js LTS version.
- npm.
- Open Charge Map API key for live charger data.

```bash
git clone https://github.com/<OWNER>/voltr.git
cd voltr
npm install
cp .env.example .env.local
```

Add your own API key to `.env.local`:

```dotenv
OPEN_CHARGE_MAP_API_KEY=your_api_key_here
```

Then run:

```bash
npm run dev
```

Never commit `.env.local` or any real API credentials.

## 4. Project conventions

- Use TypeScript.
- Follow the existing formatting and lint rules.
- Keep provider-specific code inside provider modules.
- Keep UI components focused.
- Reuse normalized domain types.
- Validate external data.
- Represent missing values explicitly.
- Avoid unrelated refactors.
- Avoid adding dependencies without a clear need.

See `CLAUDE.md` and the architecture/data model documents for more detailed engineering rules.

## 5. Data integrity expectations

Contributors must not:
- Invent charger availability.
- Treat operational status as plug occupancy.
- Guess missing connector types or power values.
- Convert unknown values to zero or false.
- Display mock fixtures as real charger records.
- Remove provider attribution requirements.

If a provider's field meaning is unclear, document the uncertainty and avoid making a stronger claim than the source supports.

## 6. External services

Changes involving Open Charge Map, Nominatim, OpenFreeMap, or Google Maps must consider:
- Current API documentation.
- Authentication requirements.
- Rate limits and fair-use policies.
- Attribution requirements.
- Data licensing and redistribution terms.
- Error and outage behavior.

Do not introduce high-frequency calls to public services. In particular, the public Nominatim service is not an unrestricted autocomplete backend.

## 7. Pull request expectations

A pull request should:
- Have a clear title and description.
- Explain the problem and solution.
- Link the relevant issue where applicable.
- Include screenshots for meaningful UI changes.
- Include tests for changed behavior.
- Update docs when behavior or contracts change.
- Avoid unrelated changes.

Before requesting review, run the available checks:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

The actual scripts may differ; use the scripts defined by the repository and document any missing check.

## 8. Commit guidance

Prefer concise, descriptive commit messages:
- `feat: add charger connector filters`
- `fix: handle missing station coordinates`
- `docs: clarify operational status semantics`
- `test: cover charger normalization`

## 9. Feature proposals

A feature proposal should answer:
1. What user problem does it solve?
2. Who benefits?
3. What data or API does it require?
4. What happens when the data is missing?
5. Does it expand the MVP scope?
6. How can it be tested?

Features that require live availability, vehicle range prediction, or route optimization need a credible data-source and accuracy plan before implementation.

## 10. Code of conduct

Be respectful, constructive, and welcoming. Critique code and ideas, not people. Assume good intent, explain disagreements, and keep discussions focused on improving the project.

A formal code of conduct may be added as the contributor community grows.

---

**Related:** [Index](README.md) · [PRODUCT_SPEC](PRODUCT_SPEC.md) · [TESTING_STRATEGY](TESTING_STRATEGY.md) · [SECURITY_PRIVACY](SECURITY_PRIVACY.md)
