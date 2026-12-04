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

export const useCharacterStore = create<CharacterState>()(
  persist((set) => ({ character: null, setCharacter: (character) => set({ character }) }), {
    name: "bdo-advisor-character",
  }),
);
