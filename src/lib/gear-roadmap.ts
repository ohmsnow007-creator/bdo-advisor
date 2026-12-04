import type { Character, GearTier, GrindSpot } from "@/types";

export interface TierInfo {
  id: GearTier;
  label: string;
  ap: number;
  dp: number;
  advice: string;
}

// AP/DP checkpoints follow the grind spot requirements in the Garmoth data.
export const GEAR_TIERS: TierInfo[] = [
  { id: "quest", label: "เริ่มต้น", ap: 0, dp: 0,
    advice: "สร้างตัวละคร Season แล้วทำ main quest + Black Spirit quest เพื่อรับ Tuvala gear ฟรี" },
  { id: "tuvala", label: "Tuvala", ap: 100, dp: 180,
    advice: "ตีบวก Tuvala ด้วย Tuvala Ore จากการฟาร์ม จนครบ PEN ทุกชิ้น" },
  { id: "pen-tuvala", label: "PEN Tuvala", ap: 240, dp: 310,
    advice: "จบ Season (graduate) แลก gear เป็นชุดหลัก แล้วเก็บ Boss gear จาก World Boss" },
  { id: "boss", label: "Boss Gear", ap: 280, dp: 370,
    advice: "ตีบวก Boss gear และ accessory เป็น TRI/TET ใส่ Caphras และ Magic Crystal" },
  { id: "blackstar", label: "Blackstar / Fallen God", ap: 320, dp: 420,
    advice: "อัพอาวุธ Blackstar และเริ่มเก็บ Fallen God Armor ฟาร์ม silver ที่ Elvia/Ulukita" },
  { id: "edania", label: "Edania", ap: 400, dp: 470,
    advice: "ถึง endgame แล้ว — ฟาร์ม Edania และไล่ PEN accessory" },
];

export function getCurrentTier(char: Character): TierInfo {
  return GEAR_TIERS.findLast((t) => char.ap >= t.ap && char.dp >= t.dp) ?? GEAR_TIERS[0];
}

export interface NextUnlock {
  spot: GrindSpot;
  apNeeded: number;
  dpNeeded: number;
}

export function getNextUnlock(char: Character, spots: GrindSpot[]): NextUnlock | null {
  const unlocked = (s: GrindSpot) => s.ap <= char.ap && s.dp <= char.dp;
  const bestNow = Math.max(0, ...spots.filter(unlocked).map((s) => s.silverPerHour ?? 0));
  const candidates = spots
    .filter((s) => !unlocked(s) && (s.silverPerHour ?? 0) > bestNow)
    .map((spot) => ({
      spot,
      apNeeded: Math.max(0, spot.ap - char.ap),
      dpNeeded: Math.max(0, spot.dp - char.dp),
    }))
    .sort(
      (a, b) =>
        a.apNeeded + a.dpNeeded - (b.apNeeded + b.dpNeeded) ||
        (b.spot.silverPerHour ?? 0) - (a.spot.silverPerHour ?? 0),
    );
  return candidates[0] ?? null;
}
