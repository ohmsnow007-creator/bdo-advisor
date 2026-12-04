import type { Character, GrindSpot } from "@/types";

export function filterAndRankSpots(spots: GrindSpot[], char: Character): GrindSpot[] {
  return spots
    .filter((s) => s.ap <= char.ap && s.dp <= char.dp)
    .sort((a, b) => (b.silverPerHour ?? -1) - (a.silverPerHour ?? -1) || b.ap - a.ap);
}

export function formatSilver(n: number): string {
  if (n >= 1e9) return `${Number((n / 1e9).toFixed(2))}B`;
  if (n >= 1e6) return `${Math.round(n / 1e6)}M`;
  return `${Math.round(n / 1e3)}K`;
}
