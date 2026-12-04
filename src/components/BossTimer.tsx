"use client";

import { getUpcomingBosses } from "@/lib/boss-schedule";
import { useNow } from "@/lib/use-now";

function countdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h} ชม. ${m} นาที` : `${m} นาที ${s % 60} วิ`;
}

const bkkTime = new Intl.DateTimeFormat("th-TH", { timeZone: "Asia/Bangkok", hour: "2-digit", minute: "2-digit" });

export function BossTimer() {
  const now = useNow();
  const spawns = getUpcomingBosses(now, 3);

  if (spawns.length === 0) {
    return <p className="rounded-xl bg-bdo-panel p-5 text-slate-400">ไม่มี Boss ใน 3 ชั่วโมงข้างหน้า</p>;
  }

  const slots = new Map<number, string[]>();
  for (const s of spawns) slots.set(s.time.getTime(), [...(slots.get(s.time.getTime()) ?? []), s.name]);

  return (
    <ul className="divide-y divide-slate-800 rounded-xl bg-bdo-panel">
      {[...slots].map(([t, names]) => {
        const left = t - now.getTime();
        const color = left < 30 * 60_000 ? "text-red-400" : left < 60 * 60_000 ? "text-yellow-400" : "text-green-400";
        return (
          <li key={t} className="flex items-center justify-between gap-4 p-4">
            <div>
              <p className="font-semibold text-slate-100">{names.join(" + ")}</p>
              <p className="text-sm text-slate-500">เวลา {bkkTime.format(t)} น.</p>
            </div>
            <span className={`font-mono text-lg ${color}`}>{countdown(left)}</span>
          </li>
        );
      })}
    </ul>
  );
}
