import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Character } from "@/types";

export const BDO_CLASSES = [
  "Warrior", "Sorceress", "Berserker", "Tamer", "Musa", "Maehwa", "Valkyrie", "Kunoichi",
  "Ninja", "Ranger", "Witch", "Wizard", "Dark Knight", "Striker", "Mystic", "Lahn", "Archer",
  "Shai", "Guardian", "Hashashin", "Nova", "Sage", "Corsair", "Drakania", "Woosa", "Maegu",
  "Scholar", "Dosa", "Deadeye", "Wukong", "Seraph",
];

interface CharacterState {
  character: Character | null;
  setCharacter: (c: Character) => void;
}

export function parseStoredCharacter(value: unknown): Character | null {
  if (typeof value !== "object" || value === null) return null;
  const c = value as Record<string, unknown>;
  const numbersOk = [c.level, c.ap, c.dp].every((n) => typeof n === "number" && Number.isFinite(n));
  return typeof c.className === "string" && numbersOk ? (c as unknown as Character) : null;
}

export const useCharacterStore = create<CharacterState>()(
  persist((set) => ({ character: null, setCharacter: (character) => set({ character }) }), {
    name: "bdo-advisor-character",
    merge: (persisted, current) => ({
      ...current,
      character: parseStoredCharacter((persisted as { character?: unknown } | undefined)?.character),
    }),
  }),
);
