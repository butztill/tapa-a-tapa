import { UNITS } from '../data';
import { PET_GROUPS } from '../data/pets';
import { unitComplete } from './progress';
import { getState, setState, type AppState, type PetCounts } from './store';

/**
 * Pet-Sammlung: Jede geschaffte Lektion und jedes geschaffte Minispiel bringt ein zufälliges Pet
 * mit einer zufälligen Seltenheit. Jedes Pet gibt es in allen Seltenheiten, das Bild bleibt gleich,
 * nur der Stempel ist ein anderer. Je höher die Stufe im Kurs, desto besser die Chancen auf seltene.
 */
export const RARITIES = ['c', 'u', 'r', 'e', 'l'] as const;
export type Rarity = (typeof RARITIES)[number];
export const RARITY_NAMES: Record<Rarity, string> = { c: 'Gewöhnlich', u: 'Ungewöhnlich', r: 'Selten', e: 'Episch', l: 'Legendär' };

/** Chancen in Prozent je Stufe (A1, A1+, A2, B1), Reihenfolge wie RARITIES */
export const ODDS: number[][] = [
  [60, 25, 10, 4, 1],
  [50, 27, 15, 6, 2],
  [40, 28, 19, 9, 4],
  [30, 27, 23, 13, 7],
];

export { PET_GROUPS };
export type PetGroup = (typeof PET_GROUPS)[number]['id'];

export interface Pet {
  id: string;
  group: PetGroup;
  es: string;
  de: string;
  textDe: string;
  textEs: string;
}

export const PETS: Pet[] = PET_GROUPS.flatMap(({ id: group, rows }) => rows.map(([id, es, de, textDe, textEs]) => ({ id, group, es, de, textDe, textEs })));

export const PET_BY_ID: Record<string, Pet> = Object.fromEntries(PETS.map((p) => [p.id, p]));

/** Stufe, die du im Kurs erreicht hast: die der Einheit nach der letzten bestandenen. Übersprungene Lektionen davor zählen nicht dagegen. */
export function petLevel(s: AppState): number {
  const last = UNITS.reduce((max, u, i) => (unitComplete(s, u) ? i : max), -1);
  return UNITS[Math.min(last + 1, UNITS.length - 1)].level;
}

export const oddsFor = (level: number) => ODDS[Math.min(Math.max(level, 1), ODDS.length) - 1];

export function rollPet(level: number, random: () => number = Math.random): { pet: Pet; rarity: Rarity } {
  let x = random() * 100;
  const at = oddsFor(level).findIndex((p) => (x -= p) < 0);
  return { pet: PETS[Math.floor(random() * PETS.length)], rarity: RARITIES[Math.max(at, 0)] };
}

export interface PetCatch {
  pet: Pet;
  rarity: Rarity;
  /** pet: zum ersten Mal, stamp: neue Seltenheit eines bekannten Pets, again: beides schon da */
  news: 'pet' | 'stamp' | 'again';
  /** so oft hast du es jetzt in dieser Seltenheit */
  n: number;
}

/** Ein Pet auslosen und in die Sammlung legen */
export function catchPet(random?: () => number): PetCatch {
  const { pet, rarity } = rollPet(petLevel(getState()), random);
  const had = getState().pets?.[pet.id];
  const n = (had?.[rarity] || 0) + 1;
  setState((s) => ({ ...s, pets: { ...s.pets, [pet.id]: { ...s.pets?.[pet.id], [rarity]: n } } }));
  return { pet, rarity, news: !had ? 'pet' : n === 1 ? 'stamp' : 'again', n };
}

export const petsFound = (s: AppState) => PETS.filter((p) => s.pets?.[p.id]).length;
export const stampsFound = (s: AppState) => PETS.reduce((sum, p) => sum + RARITIES.filter((r) => s.pets?.[p.id]?.[r]).length, 0);
/** höchste Seltenheit, in der du ein Pet hast */
export const bestRarity = (counts: PetCounts): Rarity => [...RARITIES].reverse().find((r) => counts[r]) ?? 'c';
