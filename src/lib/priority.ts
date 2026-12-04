import type { Character, GrindSpot, PriorityAction } from "@/types";
import type { BossSpawn } from "./boss-schedule";
import { getCurrentTier, getNextUnlock } from "./gear-roadmap";
import { filterAndRankSpots, formatSilver } from "./grind";

export function buildPriorityList(char: Character, spots: GrindSpot[], bosses: BossSpawn[]): PriorityAction[] {
  const list: PriorityAction[] = [];

  const first = bosses.find((b) => b.minutesUntil <= 60);
  if (first) {
    const names = bosses.filter((b) => b.time.getTime() === first.time.getTime()).map((b) => b.name);
    list.push({
      type: "boss",
      title: first.minutesUntil <= 30 ? "Boss กำลังจะเกิด!" : "Boss เกิดเร็วๆ นี้",
      subtitle: `${names.join(" + ")} — ไปรอที่จุดเกิด เก็บ Boss gear/ของดรอป`,
      urgency: first.minutesUntil <= 30 ? "now" : "soon",
      meta: `อีก ${first.minutesUntil} นาที`,
    });
  }

  const best = filterAndRankSpots(spots, char)[0];
  list.push(
    best
      ? {
          type: "grind",
          title: best.name,
          subtitle: best.silverPerHour
            ? `ไปฟาร์มที่นี่ ~${formatSilver(best.silverPerHour)} silver/ชม.`
            : "สปอตที่ดีที่สุดที่ gear คุณเข้าได้",
          urgency: "today",
          meta: best.zone,
        }
      : {
          type: "grind",
          title: "ทำเควสต์หลักก่อน",
          subtitle: "AP/DP ยังไม่ถึงสปอตฟาร์ม — ทำ main quest เพื่อรับ gear และเลเวล",
          urgency: "today",
        },
  );

  const next = getNextUnlock(char, spots);
  list.push({
    type: "gear",
    title: `อัพ Gear (${getCurrentTier(char).label})`,
    subtitle: getCurrentTier(char).advice,
    urgency: "today",
    meta: next
      ? `เป้าหมาย: ${next.spot.name} (${[next.apNeeded && `AP +${next.apNeeded}`, next.dpNeeded && `DP +${next.dpNeeded}`].filter(Boolean).join(", ")})`
      : undefined,
  });

  return list.slice(0, 3);
}
