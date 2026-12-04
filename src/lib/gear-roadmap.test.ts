import { describe, expect, it } from "vitest";
import type { Character, GrindSpot } from "@/types";
import { GEAR_TIERS, getCurrentTier, getNextUnlock } from "./gear-roadmap";

const char = (ap: number, dp: number): Character => ({ className: "Warrior", level: 60, ap, dp });
const spot = (id: number, ap: number, dp: number, silverPerHour: number | null): GrindSpot => ({
  id, name: `s${id}`, ap, dp, zone: "", players: 1, specials: [], img: "", silverPerHour,
});

describe("getCurrentTier", () => {
  it("is the first tier for a fresh character", () => {
    expect(getCurrentTier(char(0, 0)).id).toBe(GEAR_TIERS[0].id);
  });

  it("needs both AP and DP to reach a tier", () => {
    const pen = GEAR_TIERS.find((t) => t.id === "pen-tuvala")!;
    expect(getCurrentTier(char(pen.ap, pen.dp)).id).toBe("pen-tuvala");
    expect(getCurrentTier(char(pen.ap, pen.dp - 1)).id).not.toBe("pen-tuvala");
  });

  it("caps at the last tier", () => {
    expect(getCurrentTier(char(800, 800)).id).toBe(GEAR_TIERS.at(-1)!.id);
  });
});

describe("getNextUnlock", () => {
  it("finds the cheapest next spot and the AP/DP still missing", () => {
    const spots = [spot(1, 200, 250, 10), spot(2, 250, 300, 50), spot(3, 300, 400, 90)];
    const next = getNextUnlock(char(210, 260), spots);
    expect(next?.spot.id).toBe(2);
    expect(next?.apNeeded).toBe(40);
    expect(next?.dpNeeded).toBe(40);
  });

  it("only suggests spots that earn more than the current best", () => {
    const spots = [spot(1, 200, 250, 100), spot(2, 220, 260, 20), spot(3, 260, 300, 150)];
    expect(getNextUnlock(char(200, 250), spots)?.spot.id).toBe(3);
  });

  it("returns null when every spot is already unlocked", () => {
    expect(getNextUnlock(char(800, 800), [spot(1, 200, 250, 10)])).toBeNull();
  });
});
