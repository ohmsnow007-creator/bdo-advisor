import { describe, expect, it } from "vitest";
import { buildGrindSpots } from "./garmoth";

const raw = {
  "1": { id: 1, name: "Sycraia", ap: "240", dp: "330", zone: "balenos", players: "1", specials: ["exp"], img: "a.webp" },
  "2": { id: 2, name: "No AP spot", zone: "x" },
  "3": { id: 3, name: "No data spot", ap: "100", dp: "200", zone: "y", players: "1" },
};
const collective = [
  { grindspot_id: 1, drops: [{ item_key: "10_0", hourly_rate: 1000 }, { item_key: "11_0", hourly_rate: 2 }] },
];
const prices = { "10_0": { price: 18000 }, "11_0": { price: 1_000_000 } };

describe("buildGrindSpots", () => {
  it("drops spots with no AP requirement", () => {
    expect(buildGrindSpots(raw, collective, prices).map((s) => s.id)).toEqual([1, 3]);
  });

  it("computes silver/hr as sum of hourly_rate × price", () => {
    const s = buildGrindSpots(raw, collective, prices).find((x) => x.id === 1);
    expect(s?.silverPerHour).toBe(1000 * 18000 + 2 * 1_000_000);
    expect(s?.ap).toBe(240);
    expect(s?.dp).toBe(330);
  });

  it("leaves silver/hr null when no collective data", () => {
    expect(buildGrindSpots(raw, collective, prices).find((x) => x.id === 3)?.silverPerHour).toBeNull();
  });

  it("treats a missing item price as 0", () => {
    const s = buildGrindSpots(raw, collective, { "10_0": { price: 18000 } }).find((x) => x.id === 1);
    expect(s?.silverPerHour).toBe(18_000_000);
  });
});
