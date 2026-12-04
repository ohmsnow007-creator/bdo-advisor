import { describe, expect, it } from "vitest";
import { parseStoredCharacter } from "./character";

describe("parseStoredCharacter", () => {
  it("keeps a valid character", () => {
    const c = { className: "Warrior", level: 58, ap: 250, dp: 320 };
    expect(parseStoredCharacter(c)).toEqual(c);
  });

  it("drops an old-shape or tampered character instead of trusting it", () => {
    expect(parseStoredCharacter({ class: "Warrior", level: 58, ap: 250, dp: 320 })).toBeNull();
    expect(parseStoredCharacter({ className: "Warrior", level: 58, ap: "abc", dp: 320 })).toBeNull();
    expect(parseStoredCharacter(null)).toBeNull();
  });
});
