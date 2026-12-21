# Voltr

**Find an EV charger that works for your car, then get there.**

Voltr is an open-source electric-vehicle charging station finder. It helps drivers discover nearby public charging stations, check connector compatibility and charging power, compare options, and open directions in Google Maps.

The initial release focuses on charger discovery in a clean, map-first interface. Voltr is designed to be useful across geographic regions, with the Washington, DC metropolitan area serving as the initial development and testing region.

> **Project status:** Early development. The interface layout exists and runs on made-up sample data in development. The map, live charger data, search and filters have not been built yet, so the features below describe the planned MVP. Features, data coverage, and operational behavior may change. Do not rely on Voltr as the sole source of truth when planning a trip or deciding whether a charger is available.

## What Voltr does

- Find charging stations around a searched location or the user's current location.
- Display stations on an interactive map.
- Browse a distance-sorted list of nearby stations.
- Filter by connector type and charging power.
- Inspect station details, including operator, address, connectors, power, and reported operational status.
- Open a selected station in Google Maps for navigation.

## What Voltr does not do yet

The MVP does not provide live plug-level availability, payments, user accounts, charger reservations, vehicle-specific battery predictions, or end-to-end EV route planning. These may be explored later, but they are not implied by the current feature set.

A station marked operational is not necessarily unoccupied. Provider-reported operational status describes the reported condition of a station or equipment, not whether a connector is free at this moment.

## Data and services

Voltr initially uses:

- [Open Charge Map](https://openchargemap.org/site/develop/api) for charging-station records.
- [Nominatim](https://nominatim.org/release-docs/latest/api/Overview/) for place and address geocoding, subject to its usage policy.
- [OpenFreeMap](https://openfreemap.org/) for map tiles and styles.
- [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) to render the interactive map.
- [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started) to hand off navigation.

External data can be incomplete, stale, duplicated, or inconsistent. Voltr preserves unknown values as unknown rather than inventing details.

## Technology

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- MapLibre GL JS
- Open Charge Map API
- Nominatim
- OpenFreeMap

The initial architecture is a modular Next.js application. Next.js Route Handlers act as a small backend-for-frontend, keeping provider credentials on the server and translating provider responses into Voltr's internal data model.

## Getting started

### Prerequisites

- Node.js 22 or newer (see `.nvmrc`).
- npm.
- An Open Charge Map API key for live charger data.

### Setup

```bash
git clone https://github.com/<OWNER>/voltr.git
cd voltr
npm install
```

Create `.env.local` in the repository root:

```dotenv
OPEN_CHARGE_MAP_API_KEY=your_api_key_here
```

Do not commit `.env.local`. A committed `.env.example` should document variable names without containing real credentials.

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm test` | Run unit and component tests |
| `npm run typecheck` | Generate route types and run TypeScript |
| `npm run format` | Format code with Prettier |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |

## Configuration

| Variable | Required | Purpose |
|---|---:|---|
| `OPEN_CHARGE_MAP_API_KEY` | Yes for live charger search | Authenticates server-side requests to Open Charge Map |

Map tile and geocoding configuration should remain centralized. Do not scatter provider URLs, limits, or credentials throughout components.

## Product principles

1. **Useful before clever:** make finding and evaluating a charger fast.
2. **Honest data:** never fabricate availability, prices, connector details, or station status.
3. **Provider boundaries:** isolate external services behind server-side adapters.
4. **Readable code:** prefer straightforward components and functions over unnecessary abstraction.
5. **Privacy by default:** location is used to perform the requested search; the MVP does not need an account or persistent location history.
6. **Progressive scope:** deliver charger discovery before attempting vehicle-aware trip planning.

## Documentation

The `docs/` directory contains the product, architecture, API, data model, UI, implementation, testing, and contribution specifications.

- [Product specification](docs/PRODUCT_SPEC.md)
- [Architecture](docs/ARCHITECTURE.md)
- [API specification](docs/API_SPEC.md)
- [Data model](docs/DATA_MODEL.md)
- [UI/UX specification](docs/UI_UX_SPEC.md)
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md)
- [Testing strategy](docs/TESTING_STRATEGY.md)
- [Contributing guide](docs/CONTRIBUTING.md)
- [Security and privacy](docs/SECURITY_PRIVACY.md)

## Contributing

Contributions are welcome. Before starting a substantial change, open an issue describing the problem and proposed approach. See [CONTRIBUTING.md](docs/CONTRIBUTING.md).

## License

Voltr is intended to be released under the MIT License. The repository should include the full `LICENSE` text before public distribution. Third-party data, map tiles, and services remain subject to their own licenses and usage policies; the MIT license does not relicense those services or their data.
