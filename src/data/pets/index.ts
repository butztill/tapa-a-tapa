import { ESSEN } from './essen';
import { KULTUR } from './kultur';
import { ORTE } from './orte';
import { TANZ } from './tanz';
import { TIERE } from './tiere';

/** Kennung (steht im Lernstand, deshalb nie ändern), Name auf Spanisch und Deutsch, Beschreibung auf Deutsch und Spanisch */
export type PetRow = [id: string, es: string, de: string, textDe: string, textEs: string];

/** Bis Version 1.6 bekannte Pets stehen vorn, `short` ist die Beschriftung im Register */
export const PET_GROUPS = [
  { id: 'tier', title: 'Tiere', short: 'Tiere', rows: TIERE },
  { id: 'essen', title: 'Essen und Trinken', short: 'Essen', rows: ESSEN },
  { id: 'ort', title: 'Orte', short: 'Orte', rows: ORTE },
  { id: 'kultur', title: 'Kultur', short: 'Kultur', rows: KULTUR },
  { id: 'tanz', title: 'Gesang und Tanz', short: 'Tanz', rows: TANZ },
] as const;
