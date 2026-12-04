import { describe, expect, it } from "vitest";
import type { Character, GrindSpot } from "@/types";
import type { BossSpawn } from "./boss-schedule";
import { buildPriorityList } from "./priority";

const char: Character = { className: "Warrior", level: 60, ap: 250, dp: 320 };
const spot = (id: number, ap: number, dp: number, silverPerHour: number | null): GrindSpot => ({
  id, name: `s${id}`, ap, dp, zone: "valencia", players: 1, specials: [], img: "", silverPerHour,
});
const boss = (name: string, minutesUntil: number): BossSpawn => ({
  name, minutesUntil, time: new Date(Date.UTC(2026, 11, 7) + minutesUntil * 60_000),
});
const spots = [spot(1, 200, 250, 300_000_000), spot(2, 240, 310, 500_000_000), spot(3, 300, 380, 900_000_000)];

describe("buildPriorityList", () => {
  it("puts a boss spawning within 30 minutes first, naming every boss in the slot", () => {
    const list = buildPriorityList(char, spots, [boss("Kzarka", 20), boss("Uturi", 20)]);
    expect(list[0].type).toBe("boss");
    expect(list[0].urgency).toBe("now");
    expect(list[0].subtitle).toContain("Kzarka");
    expect(list[0].subtitle).toContain("Uturi");
  });

  it("marks a boss 30–60 minutes away as soon", () => {
    const list = buildPriorityList(char, spots, [boss("Garmoth", 45)]);
    expect(list.find((p) => p.type === "boss")?.urgency).toBe("soon");
  });

  it("skips bosses more than an hour away", () => {
    expect(buildPriorityList(char, spots, [boss("Vell", 90)]).some((p) => p.type === "boss")).toBe(false);
  });

  it("recommends the best unlocked grind spot", () => {
    const grind = buildPriorityList(char, spots, []).find((p) => p.type === "grind");
    expect(grind?.title).toBe("s2");
  });

  it("always includes a gear step and returns at most 3 actions", () => {
    const list = buildPriorityList(char, spots, [boss("Kzarka", 10)]);
    expect(list.some((p) => p.type === "gear")).toBe(true);
    expect(list.length).toBeLessThanOrEqual(3);
  });

  it("tells a character with no unlocked spot to quest instead of grinding", () => {
    const grind = buildPriorityList({ ...char, ap: 10, dp: 10 }, spots, []).find((p) => p.type === "grind");
    expect(grind?.title).toContain("เควสต์");
  });
});
