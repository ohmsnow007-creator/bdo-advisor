export interface Character {
  className: string;
  level: number;
  ap: number;
  dp: number;
}

export interface GrindSpot {
  id: number;
  name: string;
  ap: number;
  dp: number;
  zone: string;
  players: number;
  specials: string[];
  silverPerHour: number | null;
  img: string;
}

export interface RawGrindSpot {
  id: number;
  name: string;
  ap?: string;
  dp?: string;
  zone?: string;
  players?: string;
  specials?: string[];
  img?: string;
}

export interface CollectiveSpot {
  grindspot_id: number;
  drops: { item_key: string; hourly_rate: number }[];
}

export interface PricedItem {
  price: number;
}

export type GearTier = "quest" | "tuvala" | "pen-tuvala" | "boss" | "blackstar" | "edania";

export interface PriorityAction {
  type: "grind" | "boss" | "gear";
  title: string;
  subtitle: string;
  urgency: "now" | "soon" | "today";
  meta?: string;
}
