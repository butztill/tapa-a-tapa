import { TENSE_UNITS, type Tense } from '../data';
import type { AppState } from './store';

export interface TenseInfo {
  id: Tense | 'pres';
  /** Name der Zeitform */
  name: string;
  /** Wann man sie nimmt, als kurze Erinnerung in der Aufgabe */
  hint: string;
  /** steht im Satz vor der Person */
  before?: string;
}

export const TENSES: TenseInfo[] = [
  { id: 'pres', name: 'Gegenwart', hint: 'jetzt oder regelmäßig' },
  { id: 'perf', name: 'Perfekt', hint: 'heute, diese Woche, schon einmal' },
  { id: 'ind', name: 'Indefinido', hint: 'gestern, einmalig, abgeschlossen' },
  { id: 'imp', name: 'Imperfekt', hint: 'früher immer, Beschreibung' },
  { id: 'fut', name: 'Futur', hint: 'Zukunft, Vorhersage' },
  { id: 'cond', name: 'Konditional', hint: '„würde“' },
  { id: 'sub', name: 'Subjuntivo', hint: 'Wunsch, Zweifel: nach „quiero que“', before: 'que' },
  { id: 'pas', name: 'Subjuntivo der Vergangenheit', hint: 'unwirkliches „wenn“', before: 'si' },
];
export const tenseInfo = (id: Tense | 'pres' = 'pres') => TENSES.find((t) => t.id === id)!;

/** Zeitformen, deren Grammatik (oder Einheitentest) schon erledigt ist */
export function knownTenses(s: Pick<AppState, 'lessons'>): Tense[] {
  return (Object.keys(TENSE_UNITS) as Tense[]).filter((t) => s.lessons[`${TENSE_UNITS[t]}-grammar`]?.done || s.lessons[`${TENSE_UNITS[t]}-test`]?.done);
}
