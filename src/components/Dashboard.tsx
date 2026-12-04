"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { useCharacterStore } from "@/store/character";
import type { GrindSpot } from "@/types";
import { BossTimer } from "./BossTimer";
import { CharacterForm } from "./CharacterForm";
import { GearRoadmap } from "./GearRoadmap";
import { GrindTable } from "./GrindTable";
import { PriorityPanel } from "./PriorityPanel";

const subscribe = () => () => {};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-slate-300">{title}</h2>
      {children}
    </section>
  );
}

export function Dashboard({ spots }: { spots: GrindSpot[] }) {
  // Character lives in localStorage, so render only after mount to avoid a hydration mismatch.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const character = useCharacterStore((s) => s.character);

  if (!mounted) return <div className="h-96 animate-pulse rounded-xl bg-bdo-panel" />;

  return (
    <div className="space-y-8">
      <Section title="ทำตอนนี้เลย">
        <PriorityPanel character={character} spots={spots} />
      </Section>
      <Section title="ตัวละครของคุณ">
        <CharacterForm />
      </Section>
      <Section title="Gear Progression">
        <GearRoadmap character={character} spots={spots} />
      </Section>
      <Section title="Grind Spots ที่เหมาะกับคุณ">
        <GrindTable spots={spots} character={character} />
      </Section>
      <Section title="Boss Timer (เวลาไทย)">
        <BossTimer />
      </Section>
    </div>
  );
}
