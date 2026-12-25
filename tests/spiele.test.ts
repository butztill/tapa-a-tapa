import { beforeEach, describe, expect, it } from 'vitest';
import { UNITS, WORDS, shortGloss } from '../src/data';
import { evaluateAchievements } from '../src/lib/achievements';
import { ROUND_WORDS, freeBlitzQuestions } from '../src/lib/blitz';
import {
  ARCADE,
  BINGO_SIZE,
  GAMES,
  MEMORY_PAIRS,
  MIN_WORDS,
  PAIRS,
  PAIR_ROUNDS,
  SOPA_SIZE,
  SOPA_WORDS,
  bareWord,
  bingoBoard,
  bingoLine,
  claimFor,
  gameStars,
  letterWords,
  makeSopa,
  memoryCards,
  pairBoards,
  plainLetters,
  rainPlates,
  sopaCells,
  sprintQuestions,
  wordStream,
  type GameId,
} from '../src/lib/games';
import { introduceWords } from '../src/lib/srs';
import { bestGame, getState, markGame, setState } from '../src/lib/store';
import { mergeData, toSyncData } from '../src/lib/sync';
import { clearState } from './helpers';

beforeEach(() => {
  clearState();
  setState((s) => ({ ...s, games: undefined, achievements: {} }));
});

describe('Minispiele', () => {
  it('sind nach der ersten Lektion spielbar', () => {
    introduceWords(UNITS[0].lessons[0].words);
    expect(UNITS[0].lessons[0].words.length).toBeGreaterThanOrEqual(MIN_WORDS);
    const qs = freeBlitzQuestions();
    expect(qs).toHaveLength(ROUND_WORDS);
    for (const [i, q] of qs.entries()) {
      expect(new Set(q.options).size).toBe(4);
      expect(q.options).toContain(q.answer);
      if (i) expect(q.word).not.toBe(qs[i - 1].word);
    }
  });

  it('fragen nur gelernte Wörter ab und lassen den Wiederholplan in Ruhe', () => {
    const learned = UNITS.slice(0, 4).flatMap((u) => u.words);
    introduceWords(learned);
    const srs = getState().srs;
    const known = new Set(learned);
    const asked = [...freeBlitzQuestions(), ...sprintQuestions('artikel'), ...sprintQuestions('verben')].map((q) => q.word);
    expect(asked.filter((w) => !known.has(w))).toEqual([]);
    expect(sprintQuestions('artikel').every((q) => q.kind === 'article')).toBe(true);
    expect(sprintQuestions('verben').every((q) => q.kind === 'conj')).toBe(true);
    expect(getState().srs).toBe(srs);
  });

  it('Paare-Rennen: jede Bedeutung ist auf einer Tafel eindeutig', () => {
    introduceWords(UNITS.flatMap((u) => u.words));
    for (let i = 0; i < 20; i++) {
      const boards = pairBoards();
      expect(boards).toHaveLength(PAIR_ROUNDS);
      for (const b of boards) expect(new Set(b.map((w) => shortGloss(WORDS[w].g).toLowerCase())).size).toBe(PAIRS);
      expect(new Set(boards.flat()).size).toBe(PAIR_ROUNDS * PAIRS);
    }
  });

  it('merken sich den besten Wert, auch über zwei Geräte', () => {
    expect([11, 12, 20, 28].map((right) => gameStars('artikel', { right, secs: 60 }))).toEqual([0, 1, 2, 3]);
    markGame('artikel', { stars: 2, points: 21 });
    markGame('artikel', { stars: 1, points: 14 });
    expect(getState().games!.artikel).toMatchObject({ stars: 2, points: 21, count: 2 });
    markGame('gegner-0', { stars: 0 });
    expect(getState().games!['gegner-0'].secs).toBeUndefined();
    markGame('gegner-0', { stars: 2, secs: 45 });
    markGame('gegner-0', { stars: 1, secs: 55 });
    expect(getState().games!['gegner-0']).toMatchObject({ stars: 2, secs: 45, count: 3 });

    const base = toSyncData(getState());
    const other = { ...base, games: { paare: { stars: 1, secs: 60, count: 1, last: 5 }, 'gegner-0': { stars: 3, secs: 30, count: 1, last: 5 } } };
    const merged = mergeData(null, base, other).games!;
    expect(merged.paare.secs).toBe(60);
    expect(merged['gegner-0']).toEqual(bestGame(base.games!['gegner-0'], other.games['gegner-0']));
    expect(merged['gegner-0']).toMatchObject({ stars: 3, secs: 30, count: 3 });
  });

  it('ein frei gespielter Endgegner zählt für den Erfolg „Blitzsieg“', () => {
    markGame('gegner-3', { stars: 0 });
    expect(evaluateAchievements().map((a) => a.id)).not.toContain('blitz1');
    markGame('gegner-3', { stars: 1, secs: 58 });
    expect(evaluateAchievements().map((a) => a.id)).toContain('blitz1');
  });

  it('öffnen sich mit den passenden gelernten Wörtern', () => {
    const open = () => (Object.keys(GAMES) as GameId[]).filter((id) => GAMES[id].ready());
    expect(open()).toEqual([]);
    introduceWords(UNITS[0].lessons[0].words);
    expect(open()).toEqual(expect.arrayContaining(['regen', 'verdad', 'paare']));
    introduceWords(UNITS.slice(0, 2).flatMap((u) => u.words));
    // Bingo braucht zusätzlich eine Stimme, die gibt es im Test nicht
    expect(ARCADE.filter((id) => !GAMES[id].ready())).toEqual(['bingo']);
  });

  it('Sterne: mehr Punkte oder weniger Zeit, nach dem Ausscheiden keine', () => {
    expect([200, 150, 80].map((secs) => gameStars('sopa', { secs, right: 6 }))).toEqual([1, 2, 3]);
    expect(gameStars('bingo', { secs: 10, right: 3, lost: true })).toBe(0);
  });

  it('Sopa de letras: jedes Wort steht im Gitter und kommt nur einmal vor', () => {
    for (const n of [2, 48]) {
      introduceWords(UNITS.slice(0, n).flatMap((u) => u.words));
      for (let i = 0; i < 100; i++) {
        const { grid, words } = makeSopa();
        expect(grid.join('')).toMatch(new RegExp(`^[a-zñ]{${SOPA_SIZE ** 2}}$`));
        expect(words).toHaveLength(SOPA_WORDS);
        for (const w of words) {
          expect(w.text).toBe(plainLetters(bareWord(w.word)));
          expect(w.cells.map((c) => grid[c]).join('')).toBe(w.text);
          expect(sopaCells(w.cells[0], w.cells.at(-1)!)).toEqual(w.cells);
        }
      }
    }
    expect(sopaCells(0, 10)).toBeNull();
    expect(sopaCells(18, 0)).toEqual([18, 9, 0]);
  });

  it('Piñata: Akzente fallen weg, ñ bleibt', () => {
    expect(plainLetters('Mañana')).toBe('mañana');
    expect(plainLetters('adiós')).toBe('adios');
    expect(plainLetters('pingüino')).toBe('pinguino');
    introduceWords(UNITS.flatMap((u) => u.words));
    for (const w of letterWords(4, 9)) expect(plainLetters(bareWord(w)), w).toMatch(/^[a-zñ]{4,9}$/);
  });

  it('Tapas-Regen, Verdad, Memory und Bingo sind eindeutig lösbar', () => {
    introduceWords(UNITS.flatMap((u) => u.words));
    const next = wordStream();
    const gloss = (w: string) => shortGloss(WORDS[w].g).toLowerCase();
    let last = '';
    for (let i = 0; i < 300; i++) {
      const w = next();
      expect(w).not.toBe(last);
      last = w;
      const plates = rainPlates(w);
      expect(plates).toContain(w);
      expect(new Set(plates.map(gloss)).size).toBe(3);
      const claim = claimFor(w);
      if (claim !== w) expect(gloss(claim)).not.toBe(gloss(w));
    }
    const cards = memoryCards();
    expect(cards).toHaveLength(MEMORY_PAIRS * 2);
    expect(new Set(cards.map((c) => gloss(c.word))).size).toBe(MEMORY_PAIRS);
    expect(new Set(bingoBoard().map(gloss)).size).toBe(BINGO_SIZE ** 2);
    expect(bingoLine(new Set([0, 1, 2]))).toBeNull();
    expect(bingoLine(new Set([4, 5, 6, 7]))).toEqual([4, 5, 6, 7]);
    expect(bingoLine(new Set([1, 5, 9, 13]))).toEqual([1, 5, 9, 13]);
    expect(bingoLine(new Set([3, 6, 9, 12]))).toEqual([3, 6, 9, 12]);
  });
});
