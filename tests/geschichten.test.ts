import { beforeEach, describe, expect, it } from 'vitest';
import { HEIST, UNITS, getUnitIndex, type Unit } from '../src/data';
import { prepQuestions } from '../src/lib/prep';
import { isExtra, nextItem, unitItems } from '../src/lib/progress';
import { getState, setState, type AppState } from '../src/lib/store';
import { STORYLINES, freshMissions, markStorySeen, storyDone, storyOpen, storyRecord } from '../src/lib/storylines';
import { clearState } from './helpers';

const done = { done: true, best: 3, count: 1, last: 1 };
const after = (units: Unit[], extra: string[] = []): AppState => ({
  ...getState(),
  lessons: Object.fromEntries([...units.flatMap((u) => unitItems(u).filter((it) => it.kind !== 'exam').map((it) => it.id)), ...extra].map((id) => [id, done])),
});

beforeEach(() => {
  clearState();
  setState((s) => ({ ...s, seenTips: {} }));
});

describe('Geschichten', () => {
  it('schalten jede Mission mit dem Test ihrer Einheit frei, die letzte spätestens am Kursende', () => {
    for (const { kind, missions } of STORYLINES) {
      const nr = missions.map((m) => getUnitIndex(m.unit));
      expect(nr).toEqual([...new Set(nr)].sort((a, b) => a - b));
      for (const m of missions) {
        const at = getUnitIndex(m.unit);
        expect(storyOpen(after(UNITS.slice(0, at)), kind, m), m.id).toBe(false);
        expect(storyOpen(after(UNITS.slice(0, at + 1)), kind, m), m.id).toBe(true);
      }
    }
  });

  it('sind freiwillig: Der Kurs geht ohne sie weiter und schlägt sie nicht vor', () => {
    for (const { missions } of STORYLINES)
      for (const m of missions) {
        const at = getUnitIndex(m.unit);
        const nxt = nextItem(after(UNITS.slice(0, at + 1)));
        if (nxt && !isExtra(nxt.item)) expect(nxt.unit.id).toBe(UNITS[at + 1].id);
        expect(unitItems(UNITS[at]).map((it) => it.id)).not.toContain(storyRecord('date', m.unit));
      }
  });

  it('behalten geschaffte Dates aus älteren Versionen', () => {
    const [dates] = STORYLINES;
    const s = after([], ['e1u9-date']);
    expect(storyDone(s, 'date', dates.missions[1])).toBe(true);
    expect(storyOpen(s, 'date', dates.missions[1])).toBe(true);
  });

  it('melden eine neue Mission, bis ihre Seite offen war', () => {
    const line = STORYLINES[1];
    const s = after(UNITS.slice(0, getUnitIndex(HEIST[0].unit) + 1));
    setState(() => s);
    expect(freshMissions(getState(), line)).toEqual([HEIST[0]]);
    markStorySeen(line, [HEIST[0]]);
    expect(freshMissions(getState(), line)).toEqual([]);
  });

  it('haben beim Raubzug zwölf spielbare Missionen mit Vorbereitung und Rückblick', () => {
    expect(HEIST).toHaveLength(12);
    for (const m of HEIST) {
      expect(m.goals.length, m.id).toBeGreaterThanOrEqual(3);
      expect(m.recap, m.id).toBeTruthy();
      expect(m.prep!.length, m.id).toBeGreaterThanOrEqual(2);
      for (const p of m.prep!) expect(p.ex.tokens.length, p.h).toBeGreaterThan(0);
    }
  });

  it('fragen in der Vorbereitung jedes Wort in beiden Richtungen mit genau einer richtigen Antwort', () => {
    for (const m of HEIST) {
      const qs = prepQuestions(m, HEIST);
      expect(qs).toHaveLength(m.prep!.length * 2);
      for (const q of qs) {
        expect(new Set(q.options).size).toBe(4);
        expect(q.options.filter((o) => o === q.answer)).toHaveLength(1);
      }
    }
  });
});
