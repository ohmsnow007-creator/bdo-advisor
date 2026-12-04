import { describe, expect, it } from "vitest";
import type { Character, GrindSpot } from "@/types";
import { filterAndRankSpots, formatSilver } from "./grind";

const spot = (id: number, ap: number, dp: number, silverPerHour: number | null): GrindSpot => ({
  id, name: `s${id}`, ap, dp, zone: "", players: 1, specials: [], img: "", silverPerHour,
});
const char: Character = { className: "Warrior", level: 60, ap: 240, dp: 330 };

describe("filterAndRankSpots", () => {
  it("includes a spot whose requirement equals the character's AP/DP", () => {
    expect(filterAndRankSpots([spot(1, 240, 330, 100)], char)).toHaveLength(1);
  });

  it("excludes spots above the character's AP or DP", () => {
    expect(filterAndRankSpots([spot(1, 241, 300, 100), spot(2, 200, 331, 100)], char)).toEqual([]);
  });

  it("ranks by silver/hr descending with unknown silver last", () => {
    const ranked = filterAndRankSpots([spot(1, 100, 100, null), spot(2, 100, 100, 50), spot(3, 100, 100, 90)], char);
    expect(ranked.map((s) => s.id)).toEqual([3, 2, 1]);
  });

  it("breaks ties among unknown-silver spots by higher AP first", () => {
    const ranked = filterAndRankSpots([spot(1, 100, 100, null), spot(2, 200, 100, null)], char);
    expect(ranked.map((s) => s.id)).toEqual([2, 1]);
  });
});

describe("formatSilver", () => {
  it("formats millions and billions", () => {
    expect(formatSilver(387_400_000)).toBe("387M");
    expect(formatSilver(2_149_000_000)).toBe("2.15B");
    expect(formatSilver(950_000)).toBe("950K");
  });
});
