"use client";

import { getUpcomingBosses } from "@/lib/boss-schedule";
import { buildPriorityList } from "@/lib/priority";
import { useNow } from "@/lib/use-now";
import type { Character, GrindSpot, PriorityAction } from "@/types";

const ICON: Record<PriorityAction["type"], string> = { boss: "👹", grind: "🗡️", gear: "⚔️" };
const BORDER: Record<PriorityAction["urgency"], string> = {
  now: "border-red-500",
  soon: "border-yellow-500",
  today: "border-green-500",
};

export function PriorityPanel({ character, spots }: { character: Character | null; spots: GrindSpot[] }) {
  const now = useNow(30_000);
  if (!character) {
    return (
      <div className="rounded-xl border-l-4 border-gold bg-bdo-panel p-5 text-slate-300">
        🎮 กรอก stats ตัวละครด้านล่างก่อน แล้วเราจะบอกว่าตอนนี้ควรทำอะไร
      </div>
    );
  }
  const actions = buildPriorityList(character, spots, getUpcomingBosses(now, 1));

  return (
    <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {actions.map((a, i) => (
        <li key={a.type} className={`rounded-xl border-l-4 bg-bdo-panel p-5 ${BORDER[a.urgency]}`}>
          <p className="text-xs text-slate-500">#{i + 1}</p>
          <p className="mt-1 font-bold text-slate-100">
            <span aria-hidden className="mr-2">{ICON[a.type]}</span>
            {a.title}
          </p>
          <p className="mt-2 text-sm text-slate-400">{a.subtitle}</p>
          {a.meta && <p className="mt-2 text-xs capitalize text-gold">{a.meta}</p>}
        </li>
      ))}
    </ol>
  );
}
