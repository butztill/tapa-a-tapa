import { beforeEach, describe, expect, it } from 'vitest';
import { COURSE } from '@course';
import { DATES, EXAMPLES, HEIST, MISSIONS, STORIES, TENSE_UNITS, UNITS, WORDS, WORD_LIST, isFormOf, isPunct, lookup, sentenceText, unitSentences, wordOf } from '../src/data';
import { basicsSession, buildExercise, dialogueSession, examSession, formExercise, grammarSession, lessonSession, practiceSession, reviewSession, unitTestSession, withNewWords, withTips, type Exercise, type PracticeMode } from '../src/lib/exercises';
import { checkSpelling } from '../src/lib/spelling';
import { decodeDuel, duelQuestions, encodeDuel, pickDuelWords } from '../src/lib/duel';
import { knownTenses } from '../src/lib/tenses';
import { siblings } from '../src/lib/today';
import { unitItems } from '../src/lib/progress';
import { exportState, getState, saveNow, setState } from '../src/lib/store';
// @ts-expect-error Bauskript ohne Typen
import { conjugate } from '../scripts/conjugate.mjs';
import { clearState, reviewCard } from './helpers';

const HANZI_KINDS = new Set(['tone', 'write', 'measure', 'baustein', 'bquiz', 'guess']);

beforeEach(clearState);

/** Was an der Aufgabe nicht stimmt. Ein expect() je Einzelprüfung wäre bei Hunderttausenden Aufgaben zu langsam. */
function problem(ex: Exercise): string | null {
  const distinct = (list: string[], n = list.length) => list.length === n && new Set(list).size === n;
  if (HANZI_KINDS.has(ex.kind)) return 'nur für Chinesisch';
  if (ex.kind === 'mc' && (ex.mode === 'pinyin' || !distinct(ex.options, 4) || !ex.options.includes(ex.answer))) return 'Antworten';
  if (ex.kind === 'conj') {
    const w = WORDS[ex.word];
    const right = (ex.tense ? w.tenses![ex.tense] : w.forms!)[ex.person];
    if (!right || ex.options.length < 3 || !distinct(ex.options) || !ex.options.includes(right)) return 'Verbformen';
  }
  if (ex.kind === 'fill' && (!distinct(ex.options, 4) || !ex.options.includes(ex.sentence.tokens[ex.gap]))) return 'Lücke';
  if (ex.kind === 'build' && !ex.answer.every((t) => ex.bank.includes(t))) return 'Satzbau';
  if (ex.kind === 'build' && ex.bank.some((t) => !/[\p{L}\d]/u.test(t))) return 'Satzzeichen als Baustein';
  return null;
}
const problems = (list: Exercise[]) => list.flatMap((ex) => (problem(ex) ? [{ problem: problem(ex), ex }] : []));

describe('Spanischkurs', () => {
  it('hat eigene Speicher- und Duellkennung', () => {
    expect(COURSE.id).toBe('es');
    saveNow();
    expect(localStorage.getItem('tapa-a-tapa-state-v1')).toBe(JSON.stringify(JSON.parse(exportState())));
    expect(localStorage.getItem('hanzi-weg-state-v1')).toBeNull();
  });

  it('kennt jedes Wort in jedem Satz', () => {
    const all = [...UNITS.flatMap(unitSentences), ...[...MISSIONS, ...DATES, ...HEIST].flatMap((m) => m.turns.flatMap((t) => [t.say, ...t.options.map((o) => o.s)]))];
    for (const s of all) for (const t of s.tokens) expect(/^[^\p{L}]+$/u.test(t) || !!lookup(t), t).toBe(true);
    for (const w of WORD_LIST) expect(EXAMPLES[w.id]?.length, w.id).toBeGreaterThan(0);
  });

  it('erkennt jedes Satzzeichen im Kurs', () => {
    const all = [...UNITS.flatMap(unitSentences), ...STORIES.flatMap((s) => s.sentences), ...[...MISSIONS, ...DATES, ...HEIST].flatMap((m) => m.turns.flatMap((t) => [t.say, ...t.options.map((o) => o.s)]))];
    const marks = new Set(all.flatMap((s) => s.tokens).filter((t) => !/[\p{L}\d]/u.test(t)));
    expect(marks).toContain('–');
    expect([...marks].filter((t) => !isPunct(t))).toEqual([]);
  });

  it('verlangt beim Satzbau keinen Gedankenstrich', () => {
    const s = UNITS.flatMap(unitSentences).find((x) => sentenceText(x) === 'Gracias, Pablo. – De nada.')!;
    for (const mode of ['zh', 'listen'] as const) expect(buildExercise(s, mode, [s])).toMatchObject({ answer: ['Gracias', 'Pablo', 'De nada'] });
  });

  it('ordnet gebeugte und groß geschriebene Formen zu', () => {
    expect(wordOf('Estoy')?.id).toBe('estar');
    expect(wordOf('tapas')?.id).toBe('tapa');
    expect(wordOf('Me llamo')?.id).toBe('llamarse');
    expect(wordOf('él')?.id).toBe('él');
    expect(lookup('el')?.g).toContain('der');
    expect(siblings('no', 'noche')).toBe(false);
  });

  it('setzt Sätze mit richtigen Leerzeichen zusammen', () => {
    expect(sentenceText({ tokens: ['¡', 'Hola', ',', 'Ana', '!', '¿', 'Qué tal', '?'] })).toBe('¡Hola, Ana! ¿Qué tal?');
  });

  it('baut nur Aufgaben, die zum Spanischen passen', () => {
    // Alle Einheiten gelten als erledigt, damit auch jede Zeitform vorkommt
    setState((s) => ({ ...s, lessons: Object.fromEntries(UNITS.map((u) => [`${u.id}-grammar`, { done: 1, best: 1, at: 0 }])) as never }));
    for (let round = 0; round < 25; round++) {
      const specs = [
        basicsSession(),
        ...UNITS.flatMap((u) => [...u.lessons.map((l) => lessonSession(l.id)), grammarSession(u.id), dialogueSession(u.id), unitTestSession(u.id)]),
        ...[1, 2, 3, 4].map(examSession),
        ...(['listen', 'sentences', 'speak', 'forms', 'articles', 'typing'] as PracticeMode[]).map((m) => practiceSession(m, WORD_LIST.map((w) => w.id))),
      ];
      for (const s of specs) {
        expect(s!.exercises.length).toBeGreaterThan(3);
        expect(problems(withTips(withNewWords(s!.exercises, () => false), {}))).toEqual([]);
      }
    }
  }, 60_000);

  it('wiederholt Wörter auf jeder Stufe', () => {
    const now = Date.now();
    for (const ivl of [0, 3, 30])
      for (const reps of [3, 4]) {
        setState((s) => ({ ...s, srs: Object.fromEntries(WORD_LIST.map((w) => [w.id, reviewCard(now, ivl, 1, { reps })])) }));
        const ex = reviewSession(WORD_LIST.map((w) => w.id)).exercises;
        expect(ex).toHaveLength(WORD_LIST.length);
        expect(problems(ex)).toEqual([]);
      }
  });

  it('fragt vor Einheit 2 nur yo, tú und él ab', () => {
    for (let i = 0; i < 50; i++) expect(formExercise('estar')).toMatchObject({ kind: 'conj', person: expect.toSatisfy((p: number) => p < 3) });
    expect(formExercise('tapa')).toEqual({ kind: 'article', word: 'tapa' });
    expect(formExercise('hola')).toBeNull();
  });

  it('setzt Mission, Blitzrunde und Prüfung in den Lernpfad', () => {
    expect(unitItems(UNITS[0])[0]).toMatchObject({ id: 'e1u1-basics', kind: 'basics' });
    expect(unitItems(UNITS[1]).map((i) => i.kind)).toEqual(expect.arrayContaining(['mission', 'blitz']));
    const exams = UNITS.flatMap((u) => unitItems(u).filter((i) => i.kind === 'exam').map(() => u.id));
    expect(exams).toEqual([1, 2, 3, 4].map((l) => UNITS.filter((u) => u.level === l).at(-1)!.id));
    expect(MISSIONS.length).toBeGreaterThanOrEqual(16);
    expect(STORIES.length).toBeGreaterThanOrEqual(20);
  });

  it('hat den Umfang des Chinesischkurses: vier Stufen bis B1', () => {
    expect(UNITS).toHaveLength(48);
    expect(new Set(UNITS.map((u) => u.level)).size).toBe(4);
    expect(WORD_LIST.length).toBeGreaterThanOrEqual(1200);
    // Duell-Codes speichern die Wortnummer in zwei Zeichen zur Basis 36
    expect(WORD_LIST.length).toBeLessThanOrEqual(36 ** 2);
  });

  it('übt eine Zeitform erst, wenn sie erklärt ist, und dann mit allen Verben', () => {
    for (let i = 0; i < 50; i++) expect(formExercise('comer')).not.toHaveProperty('tense');
    for (const [tense, unit] of Object.entries(TENSE_UNITS)) {
      const conj = grammarSession(unit!)!.exercises.filter((e) => e.kind === 'conj');
      expect(conj.length, tense).toBeGreaterThan(3);
      expect(new Set(conj.map((e) => e.tense))).toEqual(new Set([tense]));
    }
    setState((s) => ({ ...s, lessons: { 'e2u7-grammar': { done: 1 } } as never }));
    expect(knownTenses(getState())).toEqual(['perf']);
  });

  it('nennt bei gleichen Formen auch das andere Wort', () => {
    expect(lookup('fue')?.g).toContain('auch');
    expect(isFormOf('fue', 'ser') && isFormOf('fue', 'ir')).toBe(true);
    expect(isFormOf('fue', 'estar')).toBe(false);
  });

  it('tauscht Duelle aus, aber keine der Chinesisch-App', () => {
    const words = pickDuelWords(1);
    const code = encodeDuel({ name: 'Ana', score: 7, secs: 40, words });
    expect(code.startsWith('TT1.')).toBe(true);
    expect(decodeDuel(`Schau mal: ${code}`)?.words).toEqual(words);
    expect(decodeDuel(code.replace('TT1', 'HW1'))).toBeNull();
    for (const q of duelQuestions(words)) expect(new Set(q.options).size).toBe(4);
  });
});

describe('Verbformen', () => {
  it.each([
    ['hablar', '', 'ind', 'hablé hablaste habló hablamos hablasteis hablaron'],
    ['ser', '', 'imp', 'era eras era éramos erais eran'],
    ['ir', '', 'sub', 'vaya vayas vaya vayamos vayáis vayan'],
    ['tener', 'ie', 'fut', 'tendré tendrás tendrá tendremos tendréis tendrán'],
    ['hacer', '', 'cond', 'haría harías haría haríamos haríais harían'],
    ['decir', 'i', 'pas', 'dijera dijeras dijera dijéramos dijerais dijeran'],
    ['dormir', 'ue', 'ind', 'dormí dormiste durmió dormimos dormisteis durmieron'],
    ['pagar', '', 'ind', 'pagué pagaste pagó pagamos pagasteis pagaron'],
    ['leer', '', 'ind', 'leí leíste leyó leímos leísteis leyeron'],
    ['pedir', 'i', 'sub', 'pida pidas pida pidamos pidáis pidan'],
  ] as const)('%s %s %s', (verb, change, tense, forms) => expect(conjugate(verb, change)[tense]).toEqual(forms.split(' ')));
  it('bildet rückbezügliche Verben und das Perfekt', () => {
    expect(conjugate('levantarse', '').ind[0]).toBe('me levanté');
    expect(conjugate('escribir', '').perf[2]).toBe('ha escrito');
  });
});

describe('Rechtschreibung', () => {
  const casa = { h: 'la casa', art: 'la' as const };
  it.each([
    ['la casa', 'exact'],
    [' La  casa ', 'exact'],
    ['casa', 'article'],
    ['el casa', 'wrongArticle'],
    ['caza', 'wrong'],
  ])('%s → %s', (input, r) => expect(checkSpelling(input, casa)).toBe(r));
  it('verzeiht fehlende Akzente', () => {
    expect(checkSpelling('adios', { h: 'adiós' })).toBe('accents');
    expect(checkSpelling('¿qué tal?', { h: 'qué tal' })).toBe('exact');
  });
});
