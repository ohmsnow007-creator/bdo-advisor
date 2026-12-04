"use client";

import { useState, type FormEvent } from "react";
import { BDO_CLASSES, useCharacterStore } from "@/store/character";

const field =
  "rounded-lg border border-slate-700 bg-bdo-dark px-3 py-2 text-slate-100 outline-none focus:border-gold focus:ring-1 focus:ring-gold";

export function CharacterForm() {
  const { character, setCharacter } = useCharacterStore();
  const [saved, setSaved] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setCharacter({
      className: String(f.get("className")),
      level: Number(f.get("level")),
      ap: Number(f.get("ap")),
      dp: Number(f.get("dp")),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <form
      key={character ? "loaded" : "empty"}
      onSubmit={onSubmit}
      className="flex flex-wrap items-end gap-3 rounded-xl bg-bdo-panel p-4"
    >
      <label className="flex flex-col gap-1 text-sm text-slate-400">
        อาชีพ
        <select name="className" required defaultValue={character?.className ?? ""} className={field}>
          <option value="" disabled>เลือกอาชีพ</option>
          {BDO_CLASSES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>
      {(
        [
          ["level", "เลเวล", 1, 70],
          ["ap", "AP", 0, 800],
          ["dp", "DP", 0, 800],
        ] as const
      ).map(([name, label, min, max]) => (
        <label key={name} className="flex flex-col gap-1 text-sm text-slate-400">
          {label}
          <input
            name={name}
            type="number"
            required
            min={min}
            max={max}
            defaultValue={character?.[name]}
            className={`${field} w-24`}
          />
        </label>
      ))}
      <button
        type="submit"
        className="rounded-lg bg-gold px-5 py-2 font-semibold text-bdo-dark hover:brightness-110"
      >
        บันทึก
      </button>
      <span role="status" className="text-sm text-green-400">{saved ? "✓ บันทึกแล้ว" : ""}</span>
    </form>
  );
}
