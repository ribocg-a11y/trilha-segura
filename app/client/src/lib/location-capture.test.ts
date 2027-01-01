import { describe, expect, it } from "vitest";
import { LOCATION_INTERVAL_MS, shouldRefreshLocation } from "./location-capture";

describe("location refresh", () => {
  it("pede nova leitura a cada 30 minutos", () => {
    expect(LOCATION_INTERVAL_MS).toBe(30 * 60 * 1000);
    const start = "2027-01-01T12:00:00.000Z";
    expect(shouldRefreshLocation(undefined, Date.parse(start))).toBe(true);
    expect(shouldRefreshLocation(start, Date.parse(start) + LOCATION_INTERVAL_MS - 1)).toBe(false);
    expect(shouldRefreshLocation(start, Date.parse(start) + LOCATION_INTERVAL_MS)).toBe(true);
  });
});
