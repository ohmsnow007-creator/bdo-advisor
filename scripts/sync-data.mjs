// Garmoth's Cloudflare blocks Node's TLS fingerprint but lets curl through, so we fetch with curl.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const API = "https://api.garmoth.com/api/grind-tracker";
const REGION = "asia"; // Garmoth's name for the SEA server
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";

function get(url) {
  const body = execFileSync("curl", ["-sf", "--max-time", "60", "-A", UA, url], {
    maxBuffer: 50 * 1024 * 1024,
  });
  return JSON.parse(body.toString("utf8"));
}

const spots = get(`${API}/getGrindSpots?lang=us`);
const collective = get(`${API}/collective/all`);
const tracker = get(`${API}/getGrindTracker?lang=us&region=${REGION}`);

// Never overwrite a good snapshot with an empty or reshaped response.
if (Object.keys(spots).length === 0 || !Array.isArray(collective.data) || Object.keys(tracker.drops ?? {}).length === 0) {
  throw new Error("Garmoth returned empty or unexpected data; keeping the existing snapshot.");
}

const slimSpots =Object.fromEntries(
  Object.entries(spots).map(([k, s]) => [
    k,
    { id: s.id, name: s.name, ap: s.ap, dp: s.dp, zone: s.zone, players: s.players, specials: s.specials, img: s.img },
  ]),
);
const slimCollective = collective.data.map((c) => ({
  grindspot_id: c.grindspot_id,
  drops: c.drops.map((d) => ({ item_key: d.item_key, hourly_rate: d.hourly_rate })),
}));
const slimPrices = Object.fromEntries(
  Object.entries(tracker.drops).map(([k, d]) => [k, { price: d.price }]),
);

writeFileSync(
  new URL("../src/data/garmoth.json", import.meta.url),
  JSON.stringify({
    syncedAt: new Date().toISOString(),
    region: REGION,
    spots: slimSpots,
    collective: slimCollective,
    prices: slimPrices,
  }),
);
console.log(
  `synced ${Object.keys(slimSpots).length} spots, ${slimCollective.length} collective, ${Object.keys(slimPrices).length} prices`,
);
