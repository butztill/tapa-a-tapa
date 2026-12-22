import { beforeEach, describe, expect, it } from 'vitest';
import { COURSE } from '@course';
import { EXAMPLES, MISSIONS, UNITS, WORDS, WORD_LIST, lookup, sentenceText, unitSentences, wordOf } from '../src/data';
import { basicsSession, dialogueSession, examSession, formExercise, grammarSession, lessonSession, practiceSession, reviewSession, unitTestSession, withNewWords, withTips, type Exercise, type PracticeMode } from '../src/lib/exercises';
import { checkSpelling } from '../src/lib/spelling';
import { decodeDuel, duelQuestions, encodeDuel, pickDuelWords } from '../src/lib/duel';
import { siblings } from '../src/lib/today';
import { unitItems } from '../src/lib/progress';
import { exportState, saveNow, setState } from '../src/lib/store';
import { clearState, reviewCard } from './helpers';

const HANZI_KINDS = new Set(['tone', 'write', 'measure', 'baustein', 'bquiz', 'guess']);

beforeEach(clearState);

function check(ex: Exercise) {
  expect(HANZI_KINDS.has(ex.kind), ex.kind).toBe(false);
  if (ex.kind === 'mc') {
    expect(ex.mode).not.toBe('pinyin');
    expect(ex.options).toHaveLength(4);
    expect(new Set(ex.options).size).toBe(4);
    expect(ex.options).toContain(ex.answer);
  }
  if (ex.kind === 'conj') {
    expect(ex.options.filter((o) => o === WORDS[ex.word].forms![ex.person])).toHaveLength(1);
    expect(new Set(ex.options).size).toBe(ex.options.length);
  }
  if (ex.kind === 'fill') {
    expect(ex.options).toContain(ex.sentence.tokens[ex.gap]);
    expect(new Set(ex.options).size).toBe(4);
  }
  if (ex.kind === 'build') for (const t of ex.answer) expect(ex.bank).toContain(t);
}

describe('Spanischkurs', () => {
  it('hat eigene Speicher- und Duellkennung', () => {
    expect(COURSE.id).toBe('es');
    saveNow();
    expect(localStorage.getItem('tapa-a-tapa-state-v1')).toBe(JSON.stringify(JSON.parse(exportState())));
    expect(localStorage.getItem('hanzi-weg-state-v1')).toBeNull();
  });

  it('kennt jedes Wort in jedem Satz', () => {
    const all = [...UNITS.flatMap(unitSentences), ...MISSIONS.flatMap((m) => m.turns.flatMap((t) => [t.say, ...t.options.map((o) => o.s)]))];
    for (const s of all) for (const t of s.tokens) expect(/^[^\p{L}]+$/u.test(t) || !!lookup(t), t).toBe(true);
    for (const w of WORD_LIST) expect(EXAMPLES[w.id]?.length, w.id).toBeGreaterThan(0);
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
    for (let round = 0; round < 25; round++) {
      const specs = [
        basicsSession(),
        ...UNITS.flatMap((u) => [...u.lessons.map((l) => lessonSession(l.id)), grammarSession(u.id), dialogueSession(u.id), unitTestSession(u.id)]),
        examSession(1),
        ...(['listen', 'sentences', 'speak', 'forms', 'articles', 'typing'] as PracticeMode[]).map((m) => practiceSession(m, WORD_LIST.map((w) => w.id))),
      ];
      for (const s of specs) {
        expect(s!.exercises.length).toBeGreaterThan(3);
        withTips(withNewWords(s!.exercises, () => false), {}).forEach(check);
      }
    }
  });

  it('wiederholt Wörter auf jeder Stufe', () => {
    const now = Date.now();
    for (const ivl of [0, 3, 30])
      for (const reps of [3, 4]) {
        setState((s) => ({ ...s, srs: Object.fromEntries(WORD_LIST.map((w) => [w.id, reviewCard(now, ivl, 1, { reps })])) }));
        const ex = reviewSession(WORD_LIST.map((w) => w.id)).exercises;
        expect(ex).toHaveLength(WORD_LIST.length);
        ex.forEach(check);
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
    expect(unitItems(UNITS[2]).map((i) => i.kind)).toEqual(expect.arrayContaining(['mission', 'exam']));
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
