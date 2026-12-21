import { describe, expect, it } from "vitest";
import {
  connectorSummary,
  formatAddress,
  formatDistance,
  formatPower,
  formatQuantity,
  maxPowerSummary,
} from "@/lib/format";
import type { ChargerConnector } from "@/types/charger";

const connector = (powerKW: number | null): ChargerConnector => ({
  id: String(powerKW),
  type: "CCS1",
  providerTypeName: null,
  quantity: null,
  powerKW,
});

describe("formatting unknown values", () => {
  it("states that a value is unknown instead of showing zero", () => {
    expect(formatPower(null)).toBe("Power not provided");
    expect(formatQuantity(null)).toBe("Not provided");
    expect(formatDistance(null)).toBe("Distance unknown");
    expect(formatAddress(null)).toBe("Address not provided");
    expect(connectorSummary([])).toBe("Connector details unavailable");
    expect(maxPowerSummary([connector(null)])).toBe("Power not provided");
  });
});

describe("formatting known values", () => {
  it("converts kilometers to miles", () => {
    expect(formatDistance(10)).toBe("6.2 mi");
    expect(formatDistance(0.05)).toBe("< 0.1 mi");
  });

  it("uses the highest known power and lists each connector type once", () => {
    const connectors = [connector(50), connector(null), connector(150)];
    expect(maxPowerSummary(connectors)).toBe("Max listed 150 kW");
    expect(connectorSummary(connectors)).toBe("CCS1");
  });

  it("builds an address from the parts that exist", () => {
    const address = {
      line1: null,
      town: "Washington",
      stateOrProvince: "DC",
      postcode: null,
      country: null,
      formatted: null,
    };
    expect(formatAddress(address)).toBe("Washington, DC");
  });
});
