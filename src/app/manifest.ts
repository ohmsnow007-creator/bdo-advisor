import type { MetadataRoute } from "next";

const base = process.env.PAGES_BASE_PATH ?? "";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BDO Advisor — SEA",
    short_name: "BDO Advisor",
    description: "บอกผู้เล่นใหม่ BDO SEA ว่าต้องทำอะไรต่อ",
    start_url: `${base}/`,
    scope: `${base}/`,
    display: "standalone",
    background_color: "#0f1117",
    theme_color: "#0f1117",
    icons: [
      { src: `${base}/icon-192.png`, sizes: "192x192", type: "image/png" },
      { src: `${base}/icon-512.png`, sizes: "512x512", type: "image/png" },
    ],
  };
}
