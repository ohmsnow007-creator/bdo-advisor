import type { CollectiveSpot, GrindSpot, PricedItem, RawGrindSpot } from "@/types";

export function buildGrindSpots(
  raw: Record<string, RawGrindSpot>,
  collective: CollectiveSpot[],
  prices: Record<string, PricedItem>,
): GrindSpot[] {
  const rates = new Map(collective.map((c) => [c.grindspot_id, c.drops]));
  return Object.values(raw)
    .filter((s) => s.ap !== undefined && s.dp !== undefined)
    .map((s) => {
      const drops = rates.get(s.id);
      return {
        id: s.id,
        name: s.name,
        ap: Number(s.ap),
        dp: Number(s.dp),
        zone: s.zone ?? "",
        players: Number(s.players ?? 1),
        specials: s.specials ?? [],
        img: s.img ?? "",
        silverPerHour: drops
          ? drops.reduce((sum, d) => sum + d.hourly_rate * (prices[d.item_key]?.price ?? 0), 0)
          : null,
      };
    });
}
