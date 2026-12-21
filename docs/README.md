# Voltr Documentation

Start with the [project README](../README.md) for the overview and [CLAUDE.md](../CLAUDE.md) for the engineering rules.

## How the documents connect

```mermaid
flowchart TD
    README[README] --> CLAUDE[CLAUDE.md]
    CLAUDE --> PRODUCT[PRODUCT_SPEC]
    PRODUCT --> ARCH[ARCHITECTURE]
    PRODUCT --> UI[UI_UX_SPEC]
    ARCH --> DATA[DATA_MODEL]
    ARCH --> API[API_SPEC]
    ARCH --> SEC[SECURITY_PRIVACY]
    DATA --> API
    PRODUCT --> PLAN[IMPLEMENTATION_PLAN]
    PLAN --> TEST[TESTING_STRATEGY]
    DECISIONS[DECISIONS] -.explains.-> ARCH
    CONTRIB[CONTRIBUTING] --> CLAUDE
```

## Reading order for new contributors

1. [Product specification](PRODUCT_SPEC.md): what Voltr does and does not do
2. [Architecture](ARCHITECTURE.md): how the pieces fit together
3. [Data model](DATA_MODEL.md): the normalized types and how unknowns are handled
4. [API specification](API_SPEC.md): the browser-facing endpoints
5. [UI/UX specification](UI_UX_SPEC.md): layout, states and wording
6. [Implementation plan](IMPLEMENTATION_PLAN.md): the order of work
7. [Testing strategy](TESTING_STRATEGY.md): what must be verified
8. [Security and privacy](SECURITY_PRIVACY.md): keys, location data and external requests
9. [Architecture decisions](DECISIONS.md): why, and what is still open
10. [Contributing](CONTRIBUTING.md): how to submit changes

## Keeping it consistent

- Each topic has one owning document (see the map in [CLAUDE.md](../CLAUDE.md)). Link to it instead of repeating it.
- Update the owning document in the same change that alters behavior or a contract.
- Record material decisions in [DECISIONS.md](DECISIONS.md).
