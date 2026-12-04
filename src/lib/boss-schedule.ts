export interface BossSpawn {
  name: string;
  time: Date;
  minutesUntil: number;
}

// SEA ("asia") weekly schedule from garmoth.com/boss-timer, Bangkok time (UTC+7, no DST).
// Columns: Mon, Tue, Wed, Thu, Fri, Sat, Sun. "" = no spawn.
const SCHEDULE: [string, string[]][] = [
  ["00:30", ["Karanda+Bulgasal", "Nouver+Sangoon", "Offin+Golden Pig King", "Kutum+Uturi", "Nouver+Sangoon", "", "Kzarka+Golden Pig King"]],
  ["10:00", ["Kzarka+Uturi", "Kutum+Golden Pig King", "Nouver+Bulgasal", "Kzarka+Sangoon", "Kutum+Bulgasal", "Karanda+Golden Pig King", "Nouver+Sangoon"]],
  ["13:00", ["Garmoth", "Garmoth", "Garmoth", "Garmoth", "Garmoth", "Garmoth", "Garmoth"]],
  ["14:00", ["Kutum+Golden Pig King", "Kzarka+Sangoon", "Karanda+Uturi", "Nouver+Golden Pig King", "Karanda+Uturi", "Kutum+Sangoon", "Kutum+Bulgasal"]],
  ["15:00", ["", "", "", "", "", "", "Vell"]],
  ["17:00", ["", "", "", "", "", "Garmoth", ""]],
  ["18:00", ["", "Quint+Muraka", "", "", "", "Quint+Muraka", ""]],
  ["19:00", ["Karanda+Sangoon", "Kzarka+Uturi", "Kutum+Bulgasal", "Kzarka+Sangoon", "Nouver+Golden Pig King", "Karanda+Bulgasal", ""]],
  ["19:15", ["", "", "", "", "", "", "Kzarka+Uturi"]],
  ["22:15", ["Garmoth", "Garmoth", "Garmoth", "Garmoth", "Garmoth", "", "Garmoth"]],
  ["22:30", ["Offin+Uturi", "Nouver+Bulgasal", "", "Karanda+Uturi", "Offin+Bulgasal", "", "Nouver+Golden Pig King"]],
  ["23:00", ["", "", "Vell", "", "", "", ""]],
];

const OFFSET_MS = 7 * 3600_000;

export function getUpcomingBosses(now: Date, windowHours = 3): BossSpawn[] {
  const local = new Date(now.getTime() + OFFSET_MS);
  const result: BossSpawn[] = [];
  for (let d = 0; d <= 7; d++) {
    const day = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + d));
    const column = (day.getUTCDay() + 6) % 7; // Monday = 0
    for (const [hhmm, cols] of SCHEDULE) {
      if (!cols[column]) continue;
      const [h, m] = hhmm.split(":").map(Number);
      const time = new Date(day.getTime() + (h * 60 + m) * 60_000 - OFFSET_MS);
      const diff = time.getTime() - now.getTime();
      if (diff < 0 || diff > windowHours * 3600_000) continue;
      for (const name of cols[column].split("+")) {
        result.push({ name, time, minutesUntil: Math.floor(diff / 60_000) });
      }
    }
  }
  return result.sort((a, b) => a.time.getTime() - b.time.getTime());
}
