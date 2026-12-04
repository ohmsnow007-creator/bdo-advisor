import { filterAndRankSpots, formatSilver } from "@/lib/grind";
import type { Character, GrindSpot } from "@/types";

const SPECIAL_STYLE: Record<string, string> = {
  "marni-realm": "bg-purple-900/60 text-purple-200",
  ring: "bg-yellow-900/60 text-yellow-200",
  exp: "bg-green-900/60 text-green-200",
};

export function GrindTable({ spots, character }: { spots: GrindSpot[]; character: Character | null }) {
  if (!character) {
    return <p className="rounded-xl bg-bdo-panel p-5 text-slate-400">กรอก stats ก่อนเพื่อดูสปอตที่เหมาะกับคุณ</p>;
  }
  const ranked = filterAndRankSpots(spots, character);
  if (ranked.length === 0) {
    return (
      <p className="rounded-xl bg-bdo-panel p-5 text-slate-400">
        ยังไม่มีสปอตที่ AP/DP ถึง — ทำเควสต์หลักและอัพ gear ก่อน (ดู Gear Progression ด้านบน)
      </p>
    );
  }
  const shown = ranked.slice(0, 10);

  return (
    <div className="overflow-x-auto rounded-xl bg-bdo-panel">
      <table className="w-full text-left text-sm">
        <thead className="text-slate-400">
          <tr className="border-b border-slate-700">
            <th className="p-3">สปอต</th>
            <th className="p-3">โซน</th>
            <th className="p-3">AP/DP ขั้นต่ำ</th>
            <th className="p-3">Silver/ชม.</th>
            <th className="p-3">พิเศษ</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((s, i) => (
            <tr key={s.id} className="border-b border-slate-800 last:border-0">
              <td className="p-3 font-medium text-slate-100">
                {i === 0 && <span className="mr-1 text-gold">★</span>}
                {s.name}
                {s.players > 1 && <span className="ml-2 text-xs text-slate-500">({s.players} คน)</span>}
              </td>
              <td className="p-3 capitalize text-slate-400">{s.zone}</td>
              <td className="p-3 text-slate-300">{s.ap} / {s.dp}</td>
              <td className="p-3 font-semibold text-gold">
                {s.silverPerHour ? formatSilver(s.silverPerHour) : <span className="text-slate-500">ไม่มีข้อมูล</span>}
              </td>
              <td className="flex flex-wrap gap-1 p-3">
                {s.specials.map((sp) => (
                  <span key={sp} className={`rounded px-2 py-0.5 text-xs ${SPECIAL_STYLE[sp] ?? "bg-slate-700 text-slate-300"}`}>
                    {sp}
                  </span>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="p-3 text-xs text-slate-500">
        แสดง {shown.length} จาก {ranked.length} สปอตที่เหมาะกับ gear คุณ · silver/ชม. ประมาณจากข้อมูลผู้เล่น Garmoth × ราคาตลาด SEA
      </p>
    </div>
  );
}
