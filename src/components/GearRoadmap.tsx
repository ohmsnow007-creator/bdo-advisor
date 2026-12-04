import { GEAR_TIERS, getCurrentTier, getNextUnlock } from "@/lib/gear-roadmap";
import { formatSilver } from "@/lib/grind";
import type { Character, GrindSpot } from "@/types";

export function GearRoadmap({ character, spots }: { character: Character | null; spots: GrindSpot[] }) {
  const current = character ? GEAR_TIERS.indexOf(getCurrentTier(character)) : -1;
  const next = character ? getNextUnlock(character, spots) : null;

  return (
    <div className="rounded-xl bg-bdo-panel p-5">
      <ol className="flex items-start justify-between gap-1">
        {GEAR_TIERS.map((t, i) => (
          <li key={t.id} className="flex flex-1 flex-col items-center gap-2 text-center">
            <span
              className={`h-5 w-5 rounded-full ${
                i === current
                  ? "bg-gold ring-4 ring-gold/30"
                  : i < current
                    ? "bg-slate-500"
                    : "border-2 border-dashed border-slate-600"
              }`}
            />
            <span className={`text-xs ${i === current ? "font-semibold text-gold" : "text-slate-400"}`}>{t.label}</span>
            <span className="text-[10px] text-slate-600">{t.ap}/{t.dp}</span>
          </li>
        ))}
      </ol>
      {character && current >= 0 && (
        <div className="mt-5 space-y-2 border-t border-slate-800 pt-4 text-sm">
          <p className="text-slate-300">
            <span className="text-gold">ขั้นตอนถัดไป:</span> {GEAR_TIERS[current].advice}
          </p>
          {next && (
            <p className="text-slate-400">
              เพิ่ม{next.apNeeded > 0 && ` AP อีก ${next.apNeeded}`}
              {next.dpNeeded > 0 && ` DP อีก ${next.dpNeeded}`} เพื่อปลดล็อค{" "}
              <span className="font-medium text-slate-200">{next.spot.name}</span>
              {next.spot.silverPerHour && ` (~${formatSilver(next.spot.silverPerHour)}/ชม.)`}
            </p>
          )}
        </div>
      )}
      {!character && <p className="mt-4 text-sm text-slate-500">กรอก AP/DP เพื่อดูว่าคุณอยู่ขั้นไหน</p>}
    </div>
  );
}
