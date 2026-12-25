import { describe, expect, it } from 'vitest';
import { DATES, UNITS, getUnitIndex, type Unit } from '../src/data';
import { itemUnlocked, nextItem, unitItems } from '../src/lib/progress';
import { COUPLE, ENGAGED, MARRIED, STAGES, WEDDING, dateRecord, loveDistance, loveProgress, loveStage } from '../src/lib/romance';
import { getState, type AppState } from '../src/lib/store';

const done = { done: true, best: 3, count: 1, last: 1 };
const after = (units: Unit[], extra: string[] = []): AppState => ({
  ...getState(),
  lessons: Object.fromEntries([...units.flatMap((u) => unitItems(u).filter((it) => !['date', 'exam'].includes(it.kind)).map((it) => it.id)), ...extra].map((id) => [id, done])),
});

describe('Carlos und Pedro', () => {
  it('kennen sich anfangs nicht, sind am Ende des Kurses verlobt und nach der letzten Mission verheiratet', () => {
    expect(loveStage(loveProgress(after([])))).toBe(0);
    expect(loveProgress(after(UNITS))).toBe(UNITS.length);
    expect(loveStage(UNITS.length)).toBe(ENGAGED);
    const wedding = dateRecord(WEDDING.unit);
    expect(WEDDING.unit).toBe(UNITS.at(-1)!.id);
    expect(loveStage(loveProgress(after(UNITS, [wedding])))).toBe(MARRIED);
    expect(MARRIED).toBe(STAGES.length - 1);
    // ohne den ganzen Kurs zählt die Hochzeit nicht
    expect(loveStage(loveProgress(after(UNITS.slice(0, 5), [wedding])))).toBe(2);
  });

  it('rücken mit jeder Lektion näher zusammen', () => {
    const before = loveProgress(after([]));
    const lesson = loveProgress(after([], [UNITS[0].lessons[0].id]));
    expect(lesson).toBeGreaterThan(before);
    expect(loveDistance(lesson)).toBeLessThan(loveDistance(before));
    for (let n = 1; n <= UNITS.length; n++) {
      expect(loveDistance(n)).toBeLessThanOrEqual(loveDistance(n - 1));
      expect(loveStage(n)).toBeGreaterThanOrEqual(loveStage(n - 1));
      if (n < STAGES[COUPLE].from - 3) expect(loveDistance(n)).toBeLessThan(loveDistance(n - 1));
    }
  });

  it('haben neun spielbare Dates, jedes kurz vor der Stufe, zu der es führt', () => {
    expect(DATES).toHaveLength(9);
    for (const d of DATES) {
      expect(d.goals.length, d.id).toBeGreaterThanOrEqual(3);
      expect(d.turns.at(-1)!.options).toHaveLength(0);
      for (const t of d.turns.slice(0, -1)) {
        expect(t.options.filter((o) => o.ok), d.id).toHaveLength(1);
        for (const o of t.options) if (!o.ok) expect(o.hint, d.id).toBeTruthy();
      }
    }
    const nr = DATES.map((d) => getUnitIndex(d.unit) + 1);
    expect(nr).toEqual([...nr].sort((a, b) => a - b));
    for (const from of STAGES.map((s) => s.from).filter((f) => f > 2 && f <= UNITS.length + 1)) expect(nr).toContain(from - 1);
  });

  it('schlagen ein Date nach dem Einheitentest vor, sperren aber nichts', () => {
    const at = getUnitIndex(DATES[0].unit);
    const unit = UNITS[at];
    const date = unitItems(unit).find((it) => it.kind === 'date')!;
    expect(itemUnlocked(after(UNITS.slice(0, at)), unit, date)).toBe(false);
    const s = after(UNITS.slice(0, at + 1));
    expect(itemUnlocked(s, unit, date)).toBe(true);
    expect(nextItem(s)?.item.id).toBe(date.id);
    expect(nextItem(after(UNITS.slice(0, at + 1), [date.id]))?.unit.id).toBe(UNITS[at + 1].id);
    expect(itemUnlocked(s, UNITS[at + 1], unitItems(UNITS[at + 1])[0])).toBe(true);
  });
});
