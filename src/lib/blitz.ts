import { COURSE } from '@course';
import { UNITS, WORDS, getUnitIndex, levelOf } from '../data';
import { learnedWords } from './srs';
import { mcExercise, shuffle, type Exercise } from './exercises';
import { getState } from './store';

export type BlitzQuestion = Extract<Exercise, { kind: 'mc' }>;

/** Zeit für eine Blitzrunde (ms) */
export const BLITZ_MS = 60_000;
/** Lebenspunkte des Endgegners */
export const BOSS_HP = 20;
/** Zeitabzug für eine falsche Antwort (ms) */
export const PENALTY_MS = 3000;
/** Ab so vielen richtigen Antworten in Folge zählt jeder Treffer doppelt */
export const COMBO_FROM = 4;

const BOSSES = COURSE.bosses;

/** Jede Blitzrunde im Kurs hat ihren festen Gegner */
export function bossOf(unitId: string) {
  const inLevel = levelOf(UNITS[getUnitIndex(unitId)].level).units;
  return BOSSES[(Math.floor(inLevel.indexOf(unitId) / COURSE.blitzEvery) + UNITS[getUnitIndex(unitId)].level - 1) % BOSSES.length];
}

/** Treffer nach so vielen richtigen Antworten in Folge (die aktuelle mitgezählt) */
export const hitDamage = (combo: number) => (combo >= COMBO_FROM ? 2 : 1);

export function blitzStars(msLeft: number) {
  return msLeft >= 20_000 ? 3 : msLeft >= 8000 ? 2 : 1;
}

/** So viele Fragen werden für eine Runde vorbereitet */
export const ROUND_WORDS = 40;

/** Gemischt, aber schon einmal vergessene Wörter zuerst */
export function forgottenFirst(words: string[]): string[] {
  const srs = getState().srs;
  const w = shuffle(words);
  return [...w.filter((x) => srs[x]?.lapses), ...w.filter((x) => !srs[x]?.lapses)];
}

/**
 * Wörter der Runde: zwei Drittel aus den letzten drei Einheiten, ein Drittel aus älteren.
 * Schon einmal vergessene Wörter kommen jeweils zuerst.
 */
export function blitzWords(unitId: string): string[] {
  const ui = getUnitIndex(unitId);
  const recent = forgottenFirst(UNITS.slice(Math.max(0, ui - 2), ui + 1).flatMap((u) => u.words));
  const older = forgottenFirst(UNITS.slice(0, Math.max(0, ui - 2)).flatMap((u) => u.words));
  const old = older.slice(0, Math.round(ROUND_WORDS / 3));
  return shuffle([...recent.slice(0, ROUND_WORDS - old.length), ...old]);
}

/** Fragen ohne Ton: Bedeutung zum Zeichen oder Zeichen zur Bedeutung */
export function blitzQuestions(unitId: string): BlitzQuestion[] {
  const pool = UNITS.slice(0, getUnitIndex(unitId) + 1).flatMap((u) => u.words);
  return blitzWords(unitId)
    .filter((w) => WORDS[w])
    .map((w, i) => mcExercise(w, i % 2 ? 'hanzi' : 'meaning', pool) as BlitzQuestion);
}

/** Freies Spiel: alle gelernten Wörter. Sind es wenige, kommen sie mehrmals dran, abwechselnd in beide Richtungen. */
export function freeBlitzQuestions(): BlitzQuestion[] {
  const pool = learnedWords();
  const words = shuffle(forgottenFirst(pool).slice(0, ROUND_WORDS));
  if (!words.length) return [];
  return Array.from({ length: ROUND_WORDS }, (_, i) => {
    const again = Math.floor(i / words.length);
    return mcExercise(words[i % words.length], (i + again) % 2 ? 'hanzi' : 'meaning', pool) as BlitzQuestion;
  });
}
