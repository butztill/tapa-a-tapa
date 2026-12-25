import { COURSE } from '@course';
import courseJson from '@course-data/course.json';
import wordsJson from '@course-data/words.json';
import syllablesJson from '@course-data/syllables.json';
import strokeMapJson from '@course-data/strokemap.json';
import charsJson from '@course-data/chars.json';
import bausteineJson from '@course-data/bausteine.json';

export interface Sentence {
  tokens: string[];
  pinyin: string[];
  de: string;
  words: string[];
}
export interface DialogueLine extends Sentence {
  who: string;
}
export interface Dialogue {
  title: string;
  names: Record<string, string>;
  lines: DialogueLine[];
}
export type GrammarBlock = { p: string } | { ex: Sentence } | { row: string[] };
export interface Grammar {
  title: string;
  blocks: GrammarBlock[];
}
export interface Lesson {
  id: string;
  words: string[];
  sentences: number[];
}
export interface Unit {
  id: string;
  level: number;
  title: string;
  subtitle: string;
  icon: string;
  /** Zeichen auf dem Stein der Einheit, falls nicht in unitGlyphs.ts */
  glyph?: string;
  words: string[];
  sentences: Sentence[];
  grammar: Grammar[];
  dialogues: Dialogue[];
  lessons: Lesson[];
}
export interface Level {
  level: number;
  title: string;
  subtitle: string;
  color: string;
  units: string[];
}
/** Perfekt, Indefinido, Imperfekt, Futur, Konditional, Subjuntivo, Subjuntivo der Vergangenheit */
export type Tense = 'perf' | 'ind' | 'imp' | 'fut' | 'cond' | 'sub' | 'pas';
export interface Word {
  id: string;
  h: string;
  t: string;
  p: string;
  s: string[];
  g: string;
  en: string[];
  lvl: number;
  unit: string;
  /** Zählwörter */
  cl?: string[];
  /** Wortart (Spanisch): Nomen, Verb, Adjektiv, sonstiges */
  pos?: 'n' | 'v' | 'a' | 'x';
  /** Artikel eines Nomens */
  art?: 'el' | 'la';
  /** Verbformen im Präsens: yo, tú, él/ella, nosotros, vosotros, ellos/ellas */
  forms?: string[];
  /** weitere Zeitformen, gleiche Reihenfolge der Personen */
  tenses?: Record<Tense, string[]>;
}
export interface StoryQuestion {
  q: string;
  answer: string;
  options: string[];
}
export interface Story {
  id: string;
  level: number;
  title: string;
  icon: string;
  after: string;
  sentences: Sentence[];
  questions: StoryQuestion[];
}
export interface MissionTurn {
  /** Satz des Gegenübers */
  say: Sentence;
  /** Regieanweisung davor */
  scene?: string;
  /** wer spricht, wenn es nicht `who` der Mission ist */
  who?: string;
  /** drei Antworten, genau eine passt; leer = Schluss */
  options: { s: Sentence; ok: boolean; hint?: string }[];
}
/** Neues Wort für eine Mission, das der Kurs bis dahin nicht erklärt, mit einem Beispiel aus der Mission */
export interface PrepWord {
  h: string;
  g: string;
  ex: { tokens: string[]; de: string };
}
/** Rollen-Mission: ein Gespräch, in dem man selbst antwortet */
export interface Mission {
  id: string;
  unit: string;
  title: string;
  icon: string;
  who: string;
  intro: string;
  goals: string[];
  turns: MissionTurn[];
  /** Vorbereitung: Wörter, die vorher geübt werden können */
  prep?: PrepWord[];
  /** Rückblick für die Seite der Geschichte */
  recap?: string;
}
export interface CharInfo {
  /** HSK-Stufe des ersten Vorkommens */
  l: number;
  /** Strichzahl */
  n: number;
  /** Aussprachen (häufigste zuerst) */
  p: string[];
  /** deutsche Bedeutung des Einzelzeichens */
  g: string;
  /** Radikal */
  r?: string;
  /** Häufigkeitsrang */
  f?: number;
  /** Bausteine (Teile), aus denen das Zeichen besteht */
  z?: string[];
  /** Merkhilfe (kleine Geschichte) */
  m?: string;
  /** Teil, der den Klang gibt */
  k?: string;
}
export interface Teil {
  /** deutscher Name ('' = unbekannt) */
  g: string;
  /** Aussprache */
  p?: string;
  /** Grundform, wenn der Teil ein Lektion-Baustein ist */
  b?: string;
}
export interface Baustein {
  /** Grundform zuerst, dann Varianten */
  forms: string[];
  name: string;
  text: string;
  /** Beispielzeichen */
  ex: string[];
}
export interface GlossEntry {
  h: string;
  p: string;
  g: string;
}
export interface Example {
  tokens: string[];
  pinyin: string[];
  de: string;
  /** zugeordnete Lernwörter, bei mehrdeutigen Formen genauer als wordOf */
  words?: string[];
}

const course = courseJson as unknown as { levels: Level[]; units: Unit[]; stories: Story[]; missions: Mission[]; dates?: Mission[]; heist?: Mission[]; tenses?: Partial<Record<Tense, string>> };
const wdata = wordsJson as unknown as {
  words: Record<string, Word>;
  glossary: Record<string, GlossEntry>;
  /** Verweise auf Sätze in course.json, siehe scripts/build-data.mjs */
  examples: Record<string, number[][]>;
  /** gebeugte Formen → Lernwort (Spanisch) */
  tokens?: Record<string, string>;
  /** weitere Lernwörter mit derselben Form: „fue“ gehört zu ser und ir */
  also?: Record<string, string[]>;
};

export const LEVELS: Level[] = course.levels;
export const UNITS: Unit[] = course.units;
export const STORIES: Story[] = course.stories;
export const MISSIONS: Mission[] = course.missions;
/** Sondermissionen: Carlos und Pedro auf ein Date führen */
export const DATES: Mission[] = course.dates || [];
/** „El gran golpe“: der Raubzug der Luchsin Triana */
export const HEIST: Mission[] = course.heist || [];
/** Einheit, in der eine Zeitform erklärt wird */
export const TENSE_UNITS: Partial<Record<Tense, string>> = course.tenses || {};
export const CHARS: Record<string, CharInfo> = charsJson as Record<string, CharInfo>;
const bdata = bausteineJson as unknown as { groups: Baustein[][]; teile: Record<string, Teil> };
/** Zeichen-Bausteine in Lektionsgruppen */
export const BAUSTEIN_GROUPS: Baustein[][] = bdata.groups;
export const TEILE: Record<string, Teil> = bdata.teile;
export const getStory = (id: string) => STORIES.find((s) => s.id === id);
export const WORDS: Record<string, Word> = wdata.words;
export const WORD_LIST: Word[] = UNITS.flatMap((u) => u.words.map((w) => WORDS[w]));
export const GLOSSARY: Record<string, GlossEntry> = wdata.glossary;
/** Beispielsätze je Wort (dieselben Objekte wie in den Einheiten, nichts doppelt im Speicher) */
export const EXAMPLES: Record<string, Example[]> = Object.fromEntries(
  Object.entries(wdata.examples).map(([w, refs]) => [
    w,
    refs.map(([ui, kind, a, b]) => {
      const u = UNITS[ui];
      if (kind === 0) return u.sentences[a];
      if (kind === 1) return u.dialogues[a].lines[b];
      return (u.grammar[a].blocks[b] as { ex: Sentence }).ex;
    }),
  ]),
);
export const SYLLABLES: Record<string, Record<string, string>> = syllablesJson as Record<string, Record<string, string>>;
export const STROKE_MAP: Record<string, number> = strokeMapJson as Record<string, number>;

const unitById = new Map(UNITS.map((u) => [u.id, u]));
const unitIndex = new Map(UNITS.map((u, i) => [u.id, i]));
const lessonIndex = new Map<string, { unit: Unit; index: number }>();
UNITS.forEach((u) => u.lessons.forEach((l, i) => lessonIndex.set(l.id, { unit: u, index: i })));

const missionByUnit = new Map(MISSIONS.map((m) => [m.unit, m]));
export const missionOf = (unitId: string) => missionByUnit.get(unitId);
export const getUnit = (id: string) => unitById.get(id);
export const getUnitIndex = (id: string) => unitIndex.get(id) ?? -1;
export const getLessonInfo = (id: string) => lessonIndex.get(id);
export const levelOf = (lvl: number) => LEVELS.find((l) => l.level === lvl)!;

/** Alle Sätze einer Einheit (Beispielsätze + Dialogzeilen + Grammatikbeispiele) */
export function unitSentences(u: Unit): Sentence[] {
  return [
    ...u.sentences,
    ...u.dialogues.flatMap((d) => d.lines),
    ...u.grammar.flatMap((g) => g.blocks.flatMap((b) => ('ex' in b ? [b.ex] : []))),
  ];
}

/** Lernwort zu einem Token im Satz, auch wenn es dort gebeugt oder groß geschrieben ist */
export function wordOf(token: string): Word | undefined {
  return WORDS[token] || (wdata.tokens && (WORDS[wdata.tokens[token]] || WORDS[wdata.tokens[token.toLowerCase()]] || WORDS[token.toLowerCase()]));
}

/** Kann das Token eine Form dieses Lernworts sein? */
export const isFormOf = (token: string, id: string) => (wordOf(token)?.id ?? token) === id || !!wdata.also?.[token.toLowerCase()]?.includes(id);

/** ir und irse, hacer und hacerse: Hier hilft die zweite Bedeutung beim Nachschlagen nicht */
const samePair = (a: string, b: string) => `${a}se` === b || `${b}se` === a;

/** Bedeutung eines beliebigen Tokens (Lernwort oder Glossar) */
export function lookup(token: string): { h: string; p: string; g: string; word?: Word } | null {
  const w = wordOf(token);
  if (w) {
    const others = (wdata.also?.[token.toLowerCase()] || []).filter((id) => !samePair(id, w.id)).map((id) => ` · auch ${WORDS[id].h}: ${shortGloss(WORDS[id].g)}`);
    return { h: w.h, p: w.p, g: w.g + others.join(''), word: w };
  }
  const g = GLOSSARY[token] || (COURSE.hanzi ? undefined : GLOSSARY[token.toLowerCase()]);
  if (g) return { h: g.h, p: g.p, g: g.g };
  return null;
}

export const isPunct = (t: string) => /^[。，、？！：；“”‘’（）《》…—–.,?!:;"'()~·¿¡\-]+$/u.test(t);

/** Satz als zusammenhängender Text, je nach Sprache mit oder ohne Leerzeichen */
export const sentenceText = (s: { tokens: string[] }) => {
  const text = s.tokens.join(COURSE.joiner);
  return COURSE.joiner ? text.replace(/ ([,.?!:;…)]+)/g, '$1').replace(/([¿¡(]) /g, '$1') : text;
};

/** Kurze Bedeutung (erster Teil der Glosse) */
export const shortGloss = (g: string) => g.split(/[;；]/)[0].trim();

/** Wörter, die ein Zeichen enthalten */
export function wordsWithChar(c: string): Word[] {
  return WORD_LIST.filter((w) => w.h.includes(c));
}
