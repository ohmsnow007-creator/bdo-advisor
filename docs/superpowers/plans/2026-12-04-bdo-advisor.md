# BDO New Player Advisor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Next.js web app for BDO SEA new players that takes character stats (class/level/AP/DP) and shows a prioritized "do this now" dashboard using live Garmoth API data.

**Architecture:** Next.js App Router with API route proxy to bypass Garmoth CORS, Zustand for character state persisted to localStorage, all data fetching via React Query (TanStack Query). No auth, no database — purely client + proxy.

**Tech Stack:** Next.js 15, React 19, TypeScript strict, Tailwind CSS v4, Zustand, TanStack Query, date-fns (timezone handling)

**Spec:** `docs/superpowers/plans/2026-12-04-bdo-advisor.md` (this file)

## Global Constraints

- TypeScript strict mode, no `any`
- Tailwind CSS only — no inline styles, no CSS modules
- Dark theme always (BDO aesthetic: dark slate background, gold accents `#c8a84b`)
- All API calls go through `/api/garmoth/[...path]` proxy — never call `api.garmoth.com` or `garmoth.com` directly from client
- SEA region = `region: "sea"` parameter; fallback to `"eu"` if SEA returns empty
- Boss schedule times in `Asia/Bangkok` timezone (UTC+7)
- localStorage key: `bdo-advisor-character`
- No unit test framework needed — verify with `npm run build` passing and manual browser check

## Review Focus

- SEA region returns empty market data → proxy must detect empty and retry with `region: "eu"`, labeling result as "EU prices (SEA unavailable)"
- AP/DP exactly equal to spot requirement → spot must appear in recommendations (boundary inclusive, `>=` not `>`)
- Multiple bosses spawning at same minute → BossTimer must show all, not just first
- Character not saved yet (first visit) → PriorityPanel must show placeholder "กรอก stats ของคุณก่อน" not crash
- Boss schedule crosses midnight → countdown must not show negative time; wrap to next week's occurrence

---

## File Structure

```
bdo-advisor/
├── src/
│   ├── app/
│   │   ├── layout.tsx                    # Root layout, dark bg, metadata
│   │   ├── page.tsx                      # Main page — assembles all panels
│   │   ├── globals.css                   # Tailwind base + gold color var
│   │   └── api/
│   │       └── garmoth/
│   │           └── [...path]/
│   │               └── route.ts          # Proxy: forwards to api.garmoth.com or garmoth.com/api/trpc
│   ├── components/
│   │   ├── CharacterForm.tsx             # Class/Level/AP/DP inputs + save button
│   │   ├── PriorityPanel.tsx             # Top 3 "do this now" cards
│   │   ├── GrindTable.tsx                # Filtered + sorted grind spots table
│   │   ├── BossTimer.tsx                 # Next boss spawns in 3h
│   │   └── GearRoadmap.tsx              # Horizontal progress bar across gear tiers
│   ├── lib/
│   │   ├── garmoth.ts                    # fetch wrappers for all Garmoth endpoints
│   │   ├── boss-schedule.ts             # Boss spawn time logic, SEA timezone
│   │   ├── gear-roadmap.ts              # Gear tier checkpoint data + current tier fn
│   │   └── priority.ts                  # Score + rank the 3 priority actions
│   ├── store/
│   │   └── character.ts                 # Zustand store, persisted to localStorage
│   └── types/
│       └── index.ts                     # All shared TypeScript types
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

### Task 1: Project Scaffold

**Files:**
- Create: `package.json`, `next.config.ts`, `tailwind.config.ts`, `tsconfig.json`
- Create: `src/app/layout.tsx`, `src/app/globals.css`

**Interfaces:**
- Produces: running dev server at `localhost:3000` with dark background and gold title

- [ ] **Step 1: Scaffold Next.js project**

```bash
cd C:/Users/Peter/Desktop/TEST/bdo-advisor
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --no-turbopack --import-alias "@/*"
```

- [ ] **Step 2: Install dependencies**

```bash
npm install zustand @tanstack/react-query date-fns
```

- [ ] **Step 3: Configure `tailwind.config.ts`**

Add to `theme.extend.colors`: `{ gold: '#c8a84b', 'bdo-dark': '#0f1117', 'bdo-panel': '#1a1d27' }`

- [ ] **Step 4: Write `src/app/globals.css`**

```css
@import "tailwindcss";
:root { --gold: #c8a84b; }
body { @apply bg-bdo-dark text-slate-100; }
```

- [ ] **Step 5: Write `src/app/layout.tsx`**

`<html lang="th">` with `<body className="min-h-screen bg-bdo-dark">`, title `"BDO Advisor — SEA"`, wraps children in `QueryClientProvider` and `<main className="max-w-5xl mx-auto px-4 py-6">`

- [ ] **Step 6: Verify**

```bash
npm run dev
```
Expected: page loads at `localhost:3000`, dark background visible, no console errors

- [ ] **Step 7: Commit**

```bash
git init && git add -A && git commit -m "feat: scaffold Next.js project with Tailwind dark theme"
```

---

### Task 2: Types + Garmoth API Client + Proxy

**Files:**
- Create: `src/types/index.ts`
- Create: `src/lib/garmoth.ts`
- Create: `src/app/api/garmoth/[...path]/route.ts`

**Interfaces:**
- Produces:
  - `GrindSpot`, `GrindTrackerData`, `MarketOverview`, `Character` types
  - `fetchGrindSpots(): Promise<GrindSpot[]>`
  - `fetchGrindTracker(region: string): Promise<GrindTrackerData>`
  - `fetchMarketOverview(region: string): Promise<MarketOverview>`

- [ ] **Step 1: Write `src/types/index.ts`**

```typescript
export interface Character {
  class: string
  level: number
  ap: number
  dp: number
}

export interface GrindSpot {
  id: number
  name: string
  ap: number        // minimum AP required
  dp: number        // minimum DP required
  zone: string
  specials: string[]
  silver_initial: number   // base silver/hr (from `initial` field)
  silver_cap: number       // cap silver/hr (from `cap` field)
  trash_key: number
  img: string
}

export interface DropItem {
  main_key: number
  sub_key: number
  name: string
  is_trash: boolean
  hourly_rate: number
  price: number
  img: string
}

export interface GrindTrackerData {
  drops: Record<string, DropItem>
}

export interface MarketOverview {
  statistics: {
    total_items: number
    total_value: number
    most_sold: { name: string; total_sold: number }
  }
  popular: MarketItem[]
  trending: MarketItem[]
}

export interface MarketItem {
  main_key: number
  sub_key: number
  name: string
  price: number
  stock: number
  change: number
  grade: number
  img: string
}

export type GearTier = 'quest' | 'naru' | 'tuvala' | 'narchillan' | 'boss' | 'fallen-god'

export interface PriorityAction {
  type: 'grind' | 'boss' | 'gear'
  title: string
  subtitle: string
  urgency: 'now' | 'soon' | 'today'
  meta?: string
}
```

- [ ] **Step 2: Write proxy `src/app/api/garmoth/[...path]/route.ts`**

Signature: `export async function GET(req: Request, { params }: { params: { path: string[] } })`

Logic:
1. Join `params.path` → determine if it's a `trpc` path (contains `trpc`) or REST path
2. For trpc: forward to `https://garmoth.com/api/trpc/${remainingPath}` with original search params
3. For REST: forward to `https://api.garmoth.com/api/${remainingPath}` with original search params
4. Add header `User-Agent: Mozilla/5.0 (compatible; BDOAdvisor/1.0)`
5. Return `Response.json(await upstream.json(), { status: upstream.status })`

- [ ] **Step 3: Write `src/lib/garmoth.ts`**

Base URL: `/api/garmoth` (always relative, goes through proxy)

```typescript
export async function fetchGrindSpots(): Promise<GrindSpot[]>
export async function fetchGrindTracker(region = 'sea'): Promise<GrindTrackerData>
export async function fetchMarketOverview(region = 'sea'): Promise<MarketOverview>
```

`fetchGrindSpots`: GET `/api/garmoth/grind-tracker/getGrindSpots?lang=us` → map raw response object values to `GrindSpot[]` using fields: `id`, `ap` (from raw `ap` string → parseInt), `dp` (from raw `total_dp`), `name`, `zone`, `specials`, `silver_initial` (from `initial`), `silver_cap` (from `cap`), `trash_key` (from `trash`), `img`

`fetchGrindTracker`: GET `/api/garmoth/grind-tracker/getGrindTracker?lang=us&region=${region}` → if response has no `drops` keys, retry with `region=eu`

`fetchMarketOverview`: GET `/api/garmoth/trpc/market.getOverview?input={"region":"${region}","lang":"us"}` → if `result.data` empty, retry with `region=eu`, add `_fallback: true` flag to result

- [ ] **Step 4: Verify proxy works**

```bash
npm run dev
# In browser console:
fetch('/api/garmoth/grind-tracker/getGrindSpots?lang=us').then(r=>r.json()).then(d=>console.log(Object.keys(d).length + ' spots'))
```
Expected: logs a number > 0

- [ ] **Step 5: Commit**

```bash
git add src/types src/lib/garmoth.ts src/app/api
git commit -m "feat: add types, Garmoth API client, and proxy route"
```

---

### Task 3: Character Store + CharacterForm

**Files:**
- Create: `src/store/character.ts`
- Create: `src/components/CharacterForm.tsx`

**Interfaces:**
- Consumes: `Character` from `@/types`
- Produces:
  - `useCharacterStore()` → `{ character: Character | null, setCharacter(c: Character): void }`
  - `<CharacterForm />` renders form, calls `setCharacter` on submit

- [ ] **Step 1: Write `src/store/character.ts`**

Zustand store with `persist` middleware, storage `localStorage`, key `bdo-advisor-character`.

State: `character: Character | null`, action: `setCharacter(c: Character): void`

BDO_CLASSES constant (array of strings):
`['Warrior','Sorceress','Berserker','Tamer','Musa','Maehwa','Valkyrie','Kunoichi','Ninja','Ranger','Witch','Wizard','Dark Knight','Striker','Mystic','Lahn','Archer','Shai','Guardian','Hashashin','Nova','Sage','Corsair','Drakania','Woosa','Maegu','Scholar','Dosa','Ahon Kirus','Dreamchaser']`

- [ ] **Step 2: Write `src/components/CharacterForm.tsx`**

Renders a horizontal bar: class `<select>` (options from BDO_CLASSES), level `<input type="number" min=1 max=70>`, AP `<input type="number" min=0 max=800>`, DP `<input type="number" min=0 max=800>`, save `<button>`.

Styling: `bg-bdo-panel rounded-xl p-4 flex flex-wrap gap-3 items-end`

Gold border on focus inputs: `focus:border-gold focus:ring-gold`

On submit: validate all fields filled, call `setCharacter`, show brief "✓ บันทึกแล้ว" text for 2s

- [ ] **Step 3: Add to `src/app/page.tsx`**

Render `<CharacterForm />` at top of page

- [ ] **Step 4: Verify**

```bash
npm run build
```
Expected: build succeeds. Manually: fill form, save, refresh — values persist.

- [ ] **Step 5: Commit**

```bash
git add src/store src/components/CharacterForm.tsx src/app/page.tsx
git commit -m "feat: character store with localStorage persistence and form"
```

---

### Task 4: Grind Spot Logic + GrindTable

**Files:**
- Create: `src/lib/grind.ts`
- Create: `src/components/GrindTable.tsx`

**Interfaces:**
- Consumes: `fetchGrindSpots()`, `fetchGrindTracker()`, `Character`, `GrindSpot`
- Produces:
  - `filterAndRankSpots(spots: GrindSpot[], char: Character): GrindSpot[]`
  - `<GrindTable character={Character} />` renders ranked table

- [ ] **Step 1: Write `src/lib/grind.ts`**

```typescript
export function filterAndRankSpots(spots: GrindSpot[], char: Character): GrindSpot[]
```

Filter: `spot.ap <= char.ap && spot.dp <= char.dp` (inclusive)
Sort: by `silver_initial` descending
Return: all matching spots (caller slices for display)

Review Focus test — boundary inclusive:
```typescript
// spot with ap=240, char with ap=240 → must be included
const spot = { ap: 240, dp: 330, silver_initial: 400 } as GrindSpot
const char = { ap: 240, dp: 330 } as Character
expect(filterAndRankSpots([spot], char)).toHaveLength(1)
```

- [ ] **Step 2: Write `src/components/GrindTable.tsx`**

Uses `useQuery` from TanStack Query with key `['grind-spots']` to call `fetchGrindSpots()`.

Shows loading skeleton (3 gray rows) while fetching.

Renders table with columns: **Spot**, **Zone**, **Min AP/DP**, **Silver/hr**, **Specials**

Silver/hr: format as `387M` / `1.2B` using helper `formatSilver(n: number): string`

Specials: render as small badges (marni-realm = purple, ring = gold, exp = green)

Limit display to top 10 spots; below table show muted text "แสดง X จาก Y สปอตที่เหมาะกับ gear คุณ"

If `character` is null: show "กรอก stats ก่อนเพื่อดูสปอตที่เหมาะกับคุณ"

- [ ] **Step 3: Add to `src/app/page.tsx`**

Render `<GrindTable character={character} />` below CharacterForm

- [ ] **Step 4: Verify**

```bash
npm run build
```
Manually: set AP=240 DP=330, table shows spots sorted by silver/hr; set AP=0 DP=0, table shows empty or "กรอก stats".

- [ ] **Step 5: Commit**

```bash
git add src/lib/grind.ts src/components/GrindTable.tsx
git commit -m "feat: grind spot filtering and ranked table"
```

---

### Task 5: Boss Schedule + BossTimer

**Files:**
- Create: `src/lib/boss-schedule.ts`
- Create: `src/components/BossTimer.tsx`

**Interfaces:**
- Produces:
  - `BossSpawn { name: string; time: Date; minutesUntil: number; imgKey: string }`
  - `getUpcomingBosses(now: Date, windowHours?: number): BossSpawn[]`
  - `<BossTimer />` live countdown component

- [ ] **Step 1: Write `src/lib/boss-schedule.ts`**

Hardcode weekly schedule as array of `{ day: 0-6, hour: number, minute: number, bosses: string[] }` entries (Sunday=0). Use data from reverse-engineered boss timer page (Uturi, Kutum, Garmoth, Karanda, Kzarka, Nouver, Offin, Sangoon, Bulgasal, Vell, Quint, Muraka, Golden Pig King, Rawr-Rawr schedule).

```typescript
export function getUpcomingBosses(now: Date, windowHours = 3): BossSpawn[]
```

Logic:
1. Convert `now` to UTC+7 (Asia/Bangkok) using `date-fns` `toZonedTime` from `date-fns-tz` — install: `npm install date-fns-tz`
2. Walk forward up to 7 days of schedule entries
3. Return all spawns within `windowHours` from now, with `minutesUntil` >= 0
4. Review Focus: if `minutesUntil` would be negative (past spawn), skip it

Review Focus test — midnight wrap:
```typescript
const lateNight = new Date('2026-12-04T23:55:00+07:00')
const bosses = getUpcomingBosses(lateNight, 3)
bosses.forEach(b => expect(b.minutesUntil).toBeGreaterThanOrEqual(0))
```

- [ ] **Step 2: Write `src/components/BossTimer.tsx`**

Client component (`'use client'`). Uses `useState` + `useEffect` with `setInterval(1000)` to tick `now`.

Calls `getUpcomingBosses(now, 3)` on each tick.

Review Focus: if result is empty array, show "ไม่มี Boss ใน 3 ชั่วโมงข้างหน้า"

Review Focus: if multiple bosses at same minute, renders all as separate rows.

Each spawn row: boss name(s), countdown formatted as `Xh Ym` or `Ym Zs` if < 1h, urgency color (red < 30m, yellow < 1h, green otherwise)

- [ ] **Step 3: Add to `src/app/page.tsx`**

Render `<BossTimer />` after GrindTable

- [ ] **Step 4: Verify**

```bash
npm run build
```
Manually: timer ticks every second, countdown decrements correctly.

- [ ] **Step 5: Commit**

```bash
git add src/lib/boss-schedule.ts src/components/BossTimer.tsx
git commit -m "feat: boss timer with SEA timezone (UTC+7) and live countdown"
```

---

### Task 6: Gear Roadmap

**Files:**
- Create: `src/lib/gear-roadmap.ts`
- Create: `src/components/GearRoadmap.tsx`

**Interfaces:**
- Consumes: `Character`, `GearTier`
- Produces:
  - `GEAR_TIERS: TierInfo[]` — ordered array
  - `getCurrentTier(char: Character): GearTier`
  - `getNextStep(char: Character): string` — human-readable next action
  - `<GearRoadmap character={Character} />`

- [ ] **Step 1: Write `src/lib/gear-roadmap.ts`**

```typescript
interface TierInfo {
  id: GearTier
  label: string
  ap_min: number   // AP threshold to be "at this tier"
  dp_min: number
  next_action: string  // what to do to advance
  color: string   // tailwind color class
}
```

Hardcode tiers in order:
```
quest:       ap_min=0,   dp_min=0,   label='Quest Gear',    next_action='ทำ main quest จนถึง Mediah แล้วรับ Naru gear'
naru:        ap_min=100, dp_min=200, label='Naru',          next_action='Exchange Naru → Tuvala ผ่าน Black Spirit quest'
tuvala:      ap_min=180, dp_min=320, label='Tuvala',        next_action='Enhance Tuvala เป็น TET แล้วแลก Narchillan'
narchillan:  ap_min=240, dp_min=380, label='Narchillan',    next_action='Farm boss drops: Kutum/Nouver offhand, Bheg gloves'
boss:        ap_min=320, dp_min=430, label='Boss Gear',     next_action='Enhance boss pieces เป็น PEN, grind Fallen God mats'
fallen-god:  ap_min=420, dp_min=500, label='Fallen God',    next_action='คุณถึง endgame แล้ว! ต่อด้วย pen enhancement'
```

`getCurrentTier`: find highest tier where `char.ap >= tier.ap_min && char.dp >= tier.dp_min`

- [ ] **Step 2: Write `src/components/GearRoadmap.tsx`**

Renders horizontal step bar: each tier is a circle with label below. Current tier is filled gold, past tiers filled slate-600, future tiers empty with dashed border.

Below bar: text in gold — "ขั้นตอนถัดไป: {getNextStep(character)}"

If character is null: show placeholder bar with all tiers grayed.

- [ ] **Step 3: Add to `src/app/page.tsx`**

Render `<GearRoadmap character={character} />` after CharacterForm (before GrindTable)

- [ ] **Step 4: Verify**

```bash
npm run build
```
Manually: set AP=240 DP=380 → Narchillan tier highlighted, next step shows boss farming advice.

- [ ] **Step 5: Commit**

```bash
git add src/lib/gear-roadmap.ts src/components/GearRoadmap.tsx
git commit -m "feat: gear progression roadmap with current tier detection"
```

---

### Task 7: Priority Panel

**Files:**
- Create: `src/lib/priority.ts`
- Create: `src/components/PriorityPanel.tsx`

**Interfaces:**
- Consumes: `Character`, `GrindSpot[]`, `BossSpawn[]`, `GearTier`, `PriorityAction`
- Produces:
  - `buildPriorityList(char: Character, spots: GrindSpot[], bosses: BossSpawn[], tier: GearTier): PriorityAction[]`
  - `<PriorityPanel character={Character | null} />`

- [ ] **Step 1: Write `src/lib/priority.ts`**

```typescript
export function buildPriorityList(
  char: Character,
  spots: GrindSpot[],
  bosses: BossSpawn[],
  tier: GearTier
): PriorityAction[]
```

Returns array of up to 3 `PriorityAction` items, ordered by urgency:

1. **Boss** (urgency `'now'`): if any boss spawns within 30 minutes → `{ type:'boss', title:'Boss กำลังจะ spawn!', subtitle: bossNames, urgency:'now', meta: 'ใน Xm' }`
2. **Grind** (urgency `'today'`): best matching spot → `{ type:'grind', title: spot.name, subtitle: 'ประมาณ Xsilver/hr', urgency:'today', meta: spot.zone }`
3. **Gear** (urgency `'today'`): `getNextStep(char)` → `{ type:'gear', title:'อัพเกรด Gear', subtitle: nextStep, urgency:'today' }`

Review Focus: if character is null → return empty array (caller shows placeholder)

- [ ] **Step 2: Write `src/components/PriorityPanel.tsx`**

Client component. Fetches grind spots via `useQuery`, gets boss list via `getUpcomingBosses`, gets current tier via `getCurrentTier`, calls `buildPriorityList`.

Review Focus: if character is null → renders single card "🎮 กรอก stats ของคุณก่อนเพื่อดู priority"

Renders up to 3 cards in a row (`grid grid-cols-1 md:grid-cols-3 gap-4`).

Each card: `bg-bdo-panel rounded-xl p-5 border-l-4` with border color: red=`border-red-500` (now), yellow=`border-yellow-500` (soon), green=`border-green-500` (today). Icon (🗡️ grind, 👹 boss, ⚔️ gear), title in white bold, subtitle in slate-400, meta in gold small.

- [ ] **Step 3: Add to `src/app/page.tsx`**

Render `<PriorityPanel character={character} />` as FIRST component (above CharacterForm)

Final page order: PriorityPanel → CharacterForm → GearRoadmap → GrindTable → BossTimer

- [ ] **Step 4: Verify**

```bash
npm run build
```
Manually: no character saved → placeholder card shown. Set AP=240 DP=330 → 3 priority cards appear with correct data.

- [ ] **Step 5: Commit**

```bash
git add src/lib/priority.ts src/components/PriorityPanel.tsx
git commit -m "feat: priority panel with top 3 actions based on character stats"
```

---

### Task 8: Polish + Deploy

**Files:**
- Modify: `src/app/page.tsx` — header, section titles
- Modify: `src/app/layout.tsx` — QueryClient setup
- Create: `vercel.json`

**Interfaces:**
- Produces: deployed app at Vercel URL

- [ ] **Step 1: Add header to `src/app/page.tsx`**

```tsx
<header className="mb-8">
  <h1 className="text-3xl font-bold text-gold">⚔️ BDO Advisor</h1>
  <p className="text-slate-400 mt-1">SEA — บอกคุณว่าต้องทำอะไรต่อ</p>
</header>
```

Add section headings before each panel: `<h2 className="text-lg font-semibold text-slate-300 mb-3">` with titles: "ทำตอนนี้เลย", "ตัวละครของคุณ", "Gear Progression", "Grind Spots", "Boss Timer"

- [ ] **Step 2: Wrap app in QueryClientProvider**

In `src/app/layout.tsx`: create `'use client'` wrapper component `Providers` that initializes `QueryClient` with `staleTime: 5 * 60 * 1000` and wraps `{children}` in `<QueryClientProvider client={queryClient}>`. Import and use in layout.

- [ ] **Step 3: Create `vercel.json`**

```json
{ "framework": "nextjs" }
```

- [ ] **Step 4: Final build check**

```bash
npm run build && npm run start
```
Expected: builds clean (0 errors, 0 type errors), app runs at port 3000

- [ ] **Step 5: Deploy**

```bash
npx vercel --prod
```
Expected: deployment URL printed

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: polish header, section titles, and deploy config"
```
