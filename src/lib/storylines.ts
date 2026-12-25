import { DATES, HEIST, UNITS, getUnit, getUnitIndex, type Mission } from '../data';
import { unitComplete } from './progress';
import { markTipSeen, type AppState } from './store';

/**
 * Geschichten: Missionen, die mit dem Kurs nach und nach frei werden. Sie sind ein Angebot, der Kurs schlägt sie
 * nicht vor und wartet nicht auf sie. Jede Mission liegt an einer Einheit und öffnet sich mit deren Test.
 */
export type StoryKind = 'date' | 'raub';
export interface Storyline {
  kind: StoryKind;
  title: string;
  desc: string;
  /** Seite der Geschichte */
  path: string;
  missions: Mission[];
}

export const STORYLINES: Storyline[] = [
  { kind: 'date', title: 'Carlos y Pedro', desc: 'Ein schüchterner Stier, ein charmantes Pferd und neun Dates', path: '/carlos-pedro', missions: DATES },
  { kind: 'raub', title: 'El gran golpe', desc: 'Die Luchsin Triana plant den Raub ihres Lebens, und du bist im Team', path: '/golpe', missions: HEIST },
];
export const storyline = (kind: StoryKind) => STORYLINES.find((l) => l.kind === kind)!;
export const storyMission = (kind: StoryKind, unitId: string) => storyline(kind).missions.find((m) => m.unit === unitId);

/** Schlüssel im Lernstand, nie ändern: Dates stehen dort seit Version 1.5 */
export const storyRecord = (kind: StoryKind, unitId: string) => `${unitId}-${kind}`;
export const prepRecord = (kind: StoryKind, unitId: string) => `${storyRecord(kind, unitId)}-vor`;

export const storyDone = (s: AppState, kind: StoryKind, m: Mission) => !!s.lessons[storyRecord(kind, m.unit)]?.done;
export const storyOpen = (s: AppState, kind: StoryKind, m: Mission) => s.settings.unlockAll || storyDone(s, kind, m) || unitComplete(s, getUnit(m.unit)!);
export const storyCount = (s: AppState, line: Storyline) => line.missions.filter((m) => storyDone(s, line.kind, m)).length;

/** Bedingung in Worten, solange eine Mission gesperrt ist */
export const storyNeed = (m: Mission) => `Nach Einheit ${getUnitIndex(m.unit) + 1} von ${UNITS.length}: „${getUnit(m.unit)!.title}“`;

const newsTip = (kind: StoryKind, m: Mission) => `neu-${storyRecord(kind, m.unit)}`;
/** Offene Missionen, deren Geschichte seit dem Freischalten noch nicht angesehen wurde */
export const freshMissions = (s: AppState, line: Storyline) => line.missions.filter((m) => storyOpen(s, line.kind, m) && !storyDone(s, line.kind, m) && !s.seenTips[newsTip(line.kind, m)]);
export const markStorySeen = (line: Storyline, list: Mission[]) => list.forEach((m) => markTipSeen(newsTip(line.kind, m)));
