import { DATES, UNITS } from '../data';
import { unitComplete, unitProgress } from './progress';
import { getState, type AppState } from './store';

/** Die Liebesgeschichte von Carlos und Pedro: Je mehr gelernt ist, desto näher kommen sich die beiden. */
export interface LoveStage {
  /** ab so vielen Einheiten */
  from: number;
  title: string;
  text: string;
  /** Bedingung in Worten, wenn es nicht nur auf die Einheiten ankommt */
  need?: string;
}

/** Die Dates liegen jeweils eine Einheit vor der Stufe, zu der sie führen */
export const STAGES: LoveStage[] = [
  { from: 0, title: 'Zwei Fremde', text: 'Carlos kellnert in Sevilla, Pedro geht jeden Tag an der Bar vorbei. Noch kennen sich die beiden nicht.' },
  { from: 2, title: 'Erster Blick', text: 'Carlos hat den Fremden mit dem Hut bemerkt. Zum Glück hat Pedro gerade nicht hergesehen.' },
  { from: 5, title: 'Bekannte', text: 'Sie kennen jetzt ihre Namen. Pedro bestellt seitdem auffällig oft Oliven.' },
  { from: 10, title: 'Freunde', text: 'Die beiden reden über Musik, Sport und Bücher und merken nicht, wie spät es wird.' },
  { from: 14, title: 'Verknallt', text: 'Carlos lässt jedes Mal fast den Teller fallen, wenn Pedro hereinkommt.' },
  { from: 20, title: 'Schmetterlinge', text: 'Seit dem Tanz auf der Feria bringt Pedro Rosen mit. Rein zufällig, sagt er.' },
  { from: 29, title: 'Hand in Hand', text: 'Beim Picknick hat Carlos sich getraut. Losgelassen hat seitdem keiner von beiden.' },
  { from: 32, title: 'Ein Paar', text: 'Sie haben es sich gesagt: „Te quiero.“ Ganz Sevilla freut sich mit.' },
  { from: 48, title: 'Verlobt', text: 'Pedro hat Ja gesagt! Du hast den ganzen Kurs geschafft und die beiden zusammengebracht.' },
  { from: 49, title: 'Verheiratet', text: '¡Vivan los novios! Carlos und Pedro haben sich das Jawort gegeben, und du hast ihnen vorgesagt.', need: 'Nach der Hochzeit' },
];
export const MET = 2;
export const HOLDING = 6;
export const COUPLE = 7;
export const ENGAGED = 8;
export const MARRIED = 9;

export const dateRecord = (unitId: string) => `${unitId}-date`;
/** Das letzte Date ist die Hochzeit */
export const WEDDING = DATES[DATES.length - 1];

/** Gelernte Einheiten, angefangene zählen anteilig. Nach dem ganzen Kurs zählt die Hochzeit als letzter Schritt. */
export function loveProgress(s: AppState): number {
  const units = UNITS.reduce((sum, u) => sum + (unitComplete(s, u) ? 1 : unitProgress(s, u).ratio), 0);
  return units === UNITS.length && WEDDING && s.lessons[dateRecord(WEDDING.unit)]?.done ? units + 1 : units;
}

/** Nummer der Stufe. Kleine Toleranz, weil sich Bruchteile von Einheiten aufsummieren. */
export function loveStage(love: number): number {
  return STAGES.reduce((found, st, i) => (love >= st.from - 1e-6 ? i : found), 0);
}

export const currentStage = () => loveStage(loveProgress(getState()));

/** Abstand der beiden im Bild, in Einheiten der Figuren: schrumpft mit jeder Station */
export function loveDistance(love: number): number {
  const stage = loveStage(love);
  if (stage >= COUPLE) return 200;
  if (stage >= HOLDING) return 214;
  return 430 - 180 * (love / STAGES[HOLDING].from);
}

export const datesDone = (s: AppState) => DATES.filter((d) => s.lessons[dateRecord(d.unit)]?.done).length;

/** Merker, dass eine Stufe schon angesehen wurde */
export const stageTip = (stage: number) => `romance-${stage}`;
