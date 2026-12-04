import { describe, expect, it } from "vitest";
import { getUpcomingBosses } from "./boss-schedule";

// Times are Bangkok (UTC+7). 2026-12-07 is a Monday.
const bkk = (iso: string) => new Date(`${iso}+07:00`);

describe("getUpcomingBosses", () => {
  it("returns every boss of a slot that has two bosses", () => {
    const res = getUpcomingBosses(bkk("2026-12-07T09:30:00"), 1);
    expect(res.map((b) => b.name).sort()).toEqual(["Kzarka", "Uturi"]);
    expect(res[0].minutesUntil).toBe(30);
  });

  it("wraps past midnight into the next day", () => {
    // Monday 23:55 → Tuesday 00:30 Nouver + Sangoon
    const res = getUpcomingBosses(bkk("2026-12-07T23:55:00"), 1);
    expect(res.map((b) => b.name).sort()).toEqual(["Nouver", "Sangoon"]);
    expect(res[0].minutesUntil).toBe(35);
  });

  it("wraps from Sunday night to Monday", () => {
    // Sunday 2026-12-13 23:50 → Monday 00:30 Karanda + Bulgasal
    const res = getUpcomingBosses(bkk("2026-12-13T23:50:00"), 1);
    expect(res.map((b) => b.name).sort()).toEqual(["Bulgasal", "Karanda"]);
  });

  it("never returns a spawn in the past", () => {
    const res = getUpcomingBosses(bkk("2026-12-07T13:00:30"), 24);
    expect(res.every((b) => b.minutesUntil >= 0)).toBe(true);
    expect(res.some((b) => b.name === "Garmoth" && b.time.getTime() === bkk("2026-12-07T13:00:00").getTime())).toBe(false);
  });

  it("returns nothing when no boss is inside the window", () => {
    // Saturday 01:00 → next is 10:00
    expect(getUpcomingBosses(bkk("2026-12-12T01:00:00"), 3)).toEqual([]);
  });

  it("sorts by soonest first", () => {
    const res = getUpcomingBosses(bkk("2026-12-07T09:00:00"), 6);
    const times = res.map((b) => b.time.getTime());
    expect(times).toEqual([...times].sort((a, b) => a - b));
  });
});
