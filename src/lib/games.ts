import { WORDS, shortGloss } from '../data';
import { ROUND_WORDS, forgottenFirst } from './blitz';
import { formExercise, mcExercise, shuffle, type Exercise } from './exercises';
import { learnedWords } from './srs';
import type { GameRecord } from './store';
import { ttsSupported } from './tts';

/** Ergebnis einer Runde */
export interface GameResult {
  /** gemessene Zeit, bei Spielen auf Zeit zugleich die Wertung */
  secs: number;
  /** richtige Antworten, bei Spielen auf Punkte zugleich die Wertung */
  right: number;
  total: number;
  /** vorzeitig ausgeschieden: keine Sterne */
  lost?: boolean;
  /** Wörter zum Nachschauen */
  missed?: string[];
}

export type GameId = 'regen' | 'pinata' | 'sopa' | 'memory' | 'verdad' | 'bingo' | 'paare' | 'artikel' | 'verben';

export interface Game {
  icon: string;
  title: string;
  desc: string;
  rules: string[];
  /** Genug passende Wörter gelernt? */
  ready: () => boolean;
  /** Was dafür noch fehlt */
  need: string;
  /** 'points': mehr ist besser, 'secs': weniger ist besser */
  goal: 'points' | 'secs';
  /** Grenzen für 1, 2 und 3 Sterne; bei Spielen auf Zeit gibt es den ersten Stern fürs Schaffen */
  stars: [number, number, number];
  /** Was gezählt wird, für Spiele auf Punkte */
  unit?: string;
}

/** Mit so vielen gelernten Wörtern geht es los; das ist etwa die erste Lektion */
export const MIN_WORDS = 5;
/** Zeit für einen Sprint (ms) */
export const SPRINT_MS = 60_000;
/** Paare-Rennen: so viele Tafeln mit so vielen Paaren */
export const PAIR_ROUNDS = 3;
export const PAIRS = 5;
export const MEMORY_PAIRS = 6;
export const BINGO_SIZE = 4;
export const SOPA_SIZE = 8;
export const SOPA_WORDS = 6;
/** Leben im Tapas-Regen und bei „¿Verdad o mentira?“ */
export const LIVES = 3;
/** Fehlversuche, die die Piñata aushält */
export const PINATA_LIVES = 7;

// ---------- Wörter auswählen ----------
export const glossOf = (id: string) => shortGloss(WORDS[id].g);
/** Wort ohne Artikel */
export const bareWord = (id: string) => WORDS[id].h.replace(/^(el|la|los|las) /, '');
/** Buchstabe ohne Akzent; ñ bleibt ein eigener Buchstabe */
export const plainLetters = (s: string) => [...s.toLowerCase().normalize('NFC')].map((c) => (c === 'ñ' ? c : c.normalize('NFD')[0])).join('');

/** Bis zu n Wörter, deren Bedeutungen und Schreibweisen sich alle unterscheiden */
export function distinctWords(words: string[], n: number): string[] {
  const glosses = new Set<string>();
  const forms = new Set<string>();
  const out: string[] = [];
  for (const w of words) {
    if (out.length === n) break;
    const g = glossOf(w).toLowerCase();
    if (glosses.has(g) || forms.has(WORDS[w].h)) continue;
    glosses.add(g);
    forms.add(WORDS[w].h);
    out.push(w);
  }
  return out;
}

/** Einzelne Wörter aus lauter Buchstaben, zum Buchstabieren und Verstecken */
export const letterWords = (min: number, max: number) =>
  learnedWords().filter((w) => {
    const b = bareWord(w);
    return /^\p{L}+$/u.test(b) && [...b].length >= min && [...b].length <= max;
  });

const sprintPool = (id: 'artikel' | 'verben') => learnedWords().filter((w) => (id === 'artikel' ? WORDS[w].art : WORDS[w].forms));
const enough = (n: number) => () => distinctWords(learnedWords(), n).length >= n;

// ---------- Die Spiele ----------
export const GAMES: Record<GameId, Game> = {
  regen: {
    icon: '🍤',
    title: 'Tapas-Regen',
    desc: 'Fang die richtige Tapa, bevor sie auf den Boden fällt',
    rules: ['Oben steht ein deutsches Wort. Tippe auf den Teller mit der Übersetzung.', `Du hast ${LIVES} Leben. Daneben greifen oder fallen lassen kostet eins.`, 'Es regnet immer schneller.'],
    ready: enough(MIN_WORDS),
    need: `Ab ${MIN_WORDS} gelernten Wörtern`,
    goal: 'points',
    stars: [8, 16, 28],
    unit: 'gefangen',
  },
  pinata: {
    icon: '🪅',
    title: 'Piñata',
    desc: 'Errate Wörter Buchstabe für Buchstabe und zerschlag die Piñata',
    rules: ['Du siehst die deutsche Bedeutung und errätst das spanische Wort, ohne Artikel.', `Du hast ${PINATA_LIVES} Schläge. Jeder falsche Buchstabe kostet einen, jedes gelöste Wort bringt einen zurück.`, 'Akzente setzt das Spiel für dich, ñ ist ein eigener Buchstabe.'],
    ready: () => letterWords(4, 9).length >= MIN_WORDS,
    need: `Ab ${MIN_WORDS} gelernten Wörtern mit 4 bis 9 Buchstaben`,
    goal: 'points',
    stars: [3, 7, 12],
    unit: 'Wörter',
  },
  sopa: {
    icon: '🥣',
    title: 'Sopa de letras',
    desc: `Finde ${SOPA_WORDS} versteckte Wörter in der Buchstabensuppe`,
    rules: ['Unter der Suppe stehen die deutschen Bedeutungen. Gesucht sind die spanischen Wörter, ohne Artikel und Akzente.', 'Die Wörter laufen nach rechts, nach unten oder schräg nach unten.', 'Zieh über das Wort, oder tippe den ersten und den letzten Buchstaben an.', 'Ein Tipp zeigt dir einen Anfangsbuchstaben und kostet 10 Sekunden.'],
    ready: () => sopaWords().length === SOPA_WORDS,
    need: `Ab ${SOPA_WORDS} gelernten Wörtern mit 4 bis ${SOPA_SIZE} Buchstaben`,
    goal: 'secs',
    stars: [Infinity, 150, 80],
  },
  memory: {
    icon: '🃏',
    title: 'Memory',
    desc: `Decke ${MEMORY_PAIRS} Paare aus Spanisch und Deutsch auf`,
    rules: ['Decke immer zwei Karten auf. Ein Paar ist ein spanisches Wort und seine Bedeutung.', 'Merk dir, wo was liegt: Die Uhr läuft.'],
    ready: enough(MEMORY_PAIRS),
    need: `Ab ${MEMORY_PAIRS} gelernten Wörtern`,
    goal: 'secs',
    stars: [Infinity, 70, 45],
  },
  verdad: {
    icon: '🤥',
    title: '¿Verdad o mentira?',
    desc: 'Stimmt die Übersetzung, oder schwindelt da jemand?',
    rules: ['Wort und Bedeutung: Passt das zusammen?', 'Für jede Antwort bleibt dir etwas weniger Zeit.', `Du hast ${LIVES} Leben. Eine falsche oder zu späte Antwort kostet eins.`],
    ready: enough(MIN_WORDS),
    need: `Ab ${MIN_WORDS} gelernten Wörtern`,
    goal: 'points',
    stars: [10, 20, 35],
    unit: 'richtig',
  },
  bingo: {
    icon: '🎱',
    title: 'Hör-Bingo',
    desc: 'Hör genau hin und fülle eine Reihe',
    rules: ['Du hörst ein spanisches Wort. Tippe auf seine Bedeutung.', `${BINGO_SIZE} Felder in einer Reihe, Spalte oder Diagonale sind Bingo.`, `Beim ${LIVES}. Fehler ist die Runde vorbei.`],
    ready: () => ttsSupported && enough(BINGO_SIZE ** 2)(),
    need: ttsSupported ? `Ab ${BINGO_SIZE ** 2} gelernten Wörtern` : 'Dafür muss dein Gerät vorlesen können',
    goal: 'secs',
    stars: [Infinity, 60, 35],
  },
  paare: {
    icon: '🔗',
    title: 'Paare-Rennen',
    desc: `Ordne ${PAIR_ROUNDS * PAIRS} Paare zu, so schnell du kannst`,
    rules: [`${PAIR_ROUNDS} Tafeln mit je ${PAIRS} Paaren, die Uhr läuft durch.`],
    ready: enough(PAIRS),
    need: `Ab ${PAIRS} gelernten Wörtern`,
    goal: 'secs',
    stars: [Infinity, 55, 35],
  },
  artikel: {
    icon: '⚖️',
    title: 'el oder la?',
    desc: 'Finde in 60 Sekunden so viele Artikel wie möglich',
    rules: ['Eine falsche Antwort kostet 3 Sekunden.'],
    ready: () => sprintPool('artikel').length >= 5,
    need: 'Ab 5 gelernten Nomen',
    goal: 'points',
    stars: [12, 20, 28],
    unit: 'richtig',
  },
  verben: {
    icon: '🔁',
    title: 'Verbformen-Sprint',
    desc: 'Triff in 60 Sekunden so viele Verbformen wie möglich',
    rules: ['Eine falsche Antwort kostet 3 Sekunden.'],
    ready: () => sprintPool('verben').length >= 3,
    need: 'Ab 3 gelernten Verben',
    goal: 'points',
    stars: [8, 14, 20],
    unit: 'richtig',
  },
};
/** Neue Spiele und die bekannten Übungen gegen die Uhr */
export const ARCADE: GameId[] = ['regen', 'pinata', 'sopa', 'memory', 'verdad', 'bingo'];
export const RACES: GameId[] = ['paare', 'artikel', 'verben'];

export function gameStars(id: GameId, r: Pick<GameResult, 'secs' | 'right' | 'lost'>): number {
  const { goal, stars } = GAMES[id];
  if (r.lost) return 0;
  return stars.filter((n) => (goal === 'points' ? r.right >= n : r.secs <= n)).length;
}

export function bestText(id: string, r?: GameRecord): string | null {
  if (r?.points !== undefined) return `Rekord: ${r.points} ${GAMES[id as GameId]?.unit ?? 'richtig'}`;
  return r?.secs !== undefined ? `Bestzeit: ${r.secs} s` : null;
}

// ---------- Sprints ----------
export type SprintQuestion = Extract<Exercise, { kind: 'article' | 'conj' }>;

/** Aufgaben für eine Runde; wenige Wörter kommen mehrmals dran */
export function sprintQuestions(id: 'artikel' | 'verben'): SprintQuestion[] {
  const words = shuffle(forgottenFirst(sprintPool(id)).slice(0, ROUND_WORDS));
  if (!words.length) return [];
  return Array.from({ length: ROUND_WORDS }, (_, i) => formExercise(words[i % words.length]) as SprintQuestion);
}

// ---------- Paare-Rennen ----------
/** Auf einer Tafel ist jede Bedeutung eindeutig; zuerst kommen Wörter, die noch auf keiner Tafel waren */
export function pairBoards(): string[][] {
  const used = new Set<string>();
  return Array.from({ length: PAIR_ROUNDS }, () => {
    const order = forgottenFirst(learnedWords());
    const board = distinctWords([...order.filter((x) => !used.has(x)), ...order.filter((x) => used.has(x))], PAIRS);
    board.forEach((w) => used.add(w));
    return board;
  });
}

// ---------- Auswahlfragen für Tapas-Regen und ¿Verdad o mentira? ----------
/** Endloser Nachschub: erst alle gelernten Wörter einmal, dann neu gemischt, nie dasselbe Wort zweimal hintereinander */
export function wordStream(): () => string {
  let queue: string[] = [];
  let last = '';
  return () => {
    if (!queue.length) {
      queue = forgottenFirst(learnedWords());
      if (queue[0] === last) queue.push(queue.shift()!);
    }
    return (last = queue.shift()!);
  };
}

const wrongFor = (word: string) => (mcExercise(word, 'hanzi', learnedWords()) as Extract<Exercise, { kind: 'mc' }>).options.filter((o) => o !== word);

/** Das richtige Wort und zwei falsche, gemischt */
export const rainPlates = (word: string) => shuffle([word, ...wrongFor(word).slice(0, 2)]);
/** Fallzeit einer Runde (ms), wird mit jedem Treffer kürzer */
export const rainMs = (caught: number) => Math.max(2400, 6500 * 0.965 ** caught);

export const claimFor = (word: string) => (Math.random() < 0.5 ? word : wrongFor(word)[0]);
/** Bedenkzeit (ms) */
export const claimMs = (right: number) => Math.max(1500, 5000 * 0.97 ** right);

// ---------- Memory ----------
export interface MemoryCard {
  word: string;
  side: 'es' | 'de';
}
export const memoryCards = (): MemoryCard[] =>
  shuffle(distinctWords(forgottenFirst(learnedWords()), MEMORY_PAIRS).flatMap((word) => [{ word, side: 'es' as const }, { word, side: 'de' as const }]));

// ---------- Hör-Bingo ----------
export const bingoBoard = () => shuffle(distinctWords(forgottenFirst(learnedWords()), BINGO_SIZE ** 2));

/** Felder der ersten vollen Reihe, Spalte oder Diagonale */
export function bingoLine(hit: Set<number>): number[] | null {
  const n = [...Array(BINGO_SIZE).keys()];
  const lines = [...n.map((r) => n.map((c) => r * BINGO_SIZE + c)), ...n.map((c) => n.map((r) => r * BINGO_SIZE + c)), n.map((i) => i * (BINGO_SIZE + 1)), n.map((i) => (i + 1) * (BINGO_SIZE - 1))];
  return lines.find((l) => l.every((i) => hit.has(i))) || null;
}

// ---------- Sopa de letras ----------
const DIRS = [
  [0, 1],
  [1, 0],
  [1, 1],
];
export interface Sopa {
  /** Buchstaben, zeilenweise */
  grid: string[];
  words: { word: string; text: string; cells: number[] }[];
}

/** Kein Wort steckt in einem anderen, sonst wäre nicht klar, welches gemeint ist */
function sopaWords(): string[] {
  const out: string[] = [];
  for (const w of distinctWords(forgottenFirst(letterWords(4, SOPA_SIZE)), Infinity)) {
    const t = plainLetters(bareWord(w));
    if (out.some((o) => plainLetters(bareWord(o)).includes(t) || t.includes(plainLetters(bareWord(o))))) continue;
    out.push(w);
    if (out.length === SOPA_WORDS) break;
  }
  return out;
}

/** Alle Felder von a bis b, wenn beide auf einer Geraden liegen (auch rückwärts gezogen) */
export function sopaCells(a: number, b: number): number[] | null {
  const n = SOPA_SIZE;
  const dr = Math.floor(b / n) - Math.floor(a / n);
  const dc = (b % n) - (a % n);
  if (dr && dc && Math.abs(dr) !== Math.abs(dc)) return null;
  const len = Math.max(Math.abs(dr), Math.abs(dc));
  return Array.from({ length: len + 1 }, (_, i) => a + i * (Math.sign(dr) * n + Math.sign(dc)));
}

function placeAll(words: string[]): Sopa | null {
  const n = SOPA_SIZE;
  const grid: string[] = Array(n * n).fill('');
  const placed: Sopa['words'] = [];
  // Lange Wörter zuerst, sie finden am schwersten Platz
  for (const word of [...words].sort((a, b) => bareWord(b).length - bareWord(a).length)) {
    const text = plainLetters(bareWord(word));
    const spots: number[][] = [];
    for (const [dr, dc] of DIRS)
      for (let r = 0; r + dr * (text.length - 1) < n; r++)
        for (let c = 0; c + dc * (text.length - 1) < n; c++) {
          const cells = [...text].map((_, i) => (r + dr * i) * n + c + dc * i);
          if (cells.every((cell, i) => !grid[cell] || grid[cell] === text[i])) spots.push(cells);
        }
    if (!spots.length) return null;
    const cells = spots[Math.floor(Math.random() * spots.length)];
    cells.forEach((cell, i) => (grid[cell] = text[i]));
    placed.push({ word, text, cells });
  }
  const filler = 'aaaeeeiooulnrstdcmpbg';
  return { grid: grid.map((c) => c || filler[Math.floor(Math.random() * filler.length)]), words: placed };
}

export function makeSopa(): Sopa {
  // Sechs lange Wörter passen nicht immer: dann mit anderen neu versuchen
  for (;;) {
    const s = placeAll(sopaWords());
    if (s) return { ...s, words: shuffle(s.words) };
  }
}
