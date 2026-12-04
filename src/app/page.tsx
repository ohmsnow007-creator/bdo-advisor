import { Dashboard } from "@/components/Dashboard";
import data from "@/data/garmoth.json";
import { buildGrindSpots } from "@/lib/garmoth";
import type { RawGrindSpot } from "@/types";

const spots = buildGrindSpots(data.spots as Record<string, RawGrindSpot>, data.collective, data.prices);
const syncedAt = new Intl.DateTimeFormat("th-TH", { dateStyle: "medium", timeZone: "Asia/Bangkok" }).format(
  new Date(data.syncedAt),
);

export default function Home() {
  return (
    <>
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gold">⚔️ BDO Advisor</h1>
        <p className="mt-1 text-slate-400">SEA — บอกคุณว่าต้องทำอะไรต่อ</p>
      </header>
      <Dashboard spots={spots} />
      <footer className="mt-12 text-xs text-slate-600">
        ข้อมูลสปอตและราคาจาก Garmoth.com (อัปเดต {syncedAt}) · ไม่ใช่เว็บทางการของ Pearl Abyss
      </footer>
    </>
  );
}
