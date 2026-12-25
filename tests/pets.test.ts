import { beforeEach, describe, expect, it } from 'vitest';
import { DRAWN } from '../src/components/PetArt';
import { UNITS } from '../src/data';
import { evaluateAchievements } from '../src/lib/achievements';
import { ODDS, PETS, bestRarity, catchPet, petLevel, petsFound, rollPet, stampsFound } from '../src/lib/pets';
import { exportState, getState, importState, setState, type AppState } from '../src/lib/store';
import { mergeData, toSyncData } from '../src/lib/sync';
import { clearState } from './helpers';

/** Zufall mit festen Werten: erst die Seltenheit, dann das Pet */
const fixed = (...xs: number[]) => () => xs.shift()!;
const RARE = 0.9999;
const doneUnits = (n: number): AppState['lessons'] => Object.fromEntries(UNITS.slice(0, n).map((u) => [`${u.id}-test`, { done: true, best: 3, count: 1, last: 1 }]));

beforeEach(() => {
  clearState();
  setState((s) => ({ ...s, pets: undefined, achievements: {} }));
});

describe('Pets', () => {
  it('jedes Pet hat genau ein Bild und einen eigenen Namen', () => {
    expect([...DRAWN].sort()).toEqual(PETS.map((p) => p.id).sort());
    expect(new Set(PETS.map((p) => p.es)).size).toBe(PETS.length);
  });

  it('Chancen ergeben 100 %, und Seltenes wird mit jeder Stufe wahrscheinlicher', () => {
    for (const o of ODDS) expect(o.reduce((a, b) => a + b)).toBe(100);
    for (let l = 1; l < ODDS.length; l++) {
      expect(ODDS[l][0]).toBeLessThan(ODDS[l - 1][0]);
      for (const i of [2, 3, 4]) expect(ODDS[l][i]).toBeGreaterThan(ODDS[l - 1][i]);
    }
  });

  it('würfelt Seltenheit und Pet unabhängig voneinander', () => {
    expect(rollPet(1, fixed(0, 0))).toEqual({ pet: PETS[0], rarity: 'c' });
    expect(rollPet(1, fixed(RARE, 0))).toEqual({ pet: PETS[0], rarity: 'l' });
    expect(rollPet(1, fixed(0.95, RARE))).toEqual({ pet: PETS[PETS.length - 1], rarity: 'e' });
    // derselbe Wurf bringt auf der höchsten Stufe mehr
    expect(rollPet(1, fixed(0.94, 0)).rarity).toBe('r');
    expect(rollPet(4, fixed(0.94, 0)).rarity).toBe('l');
  });

  it('die Stufe folgt dem Fortschritt im Kurs', () => {
    expect(petLevel(getState())).toBe(1);
    const a1 = UNITS.filter((u) => u.level === 1).length;
    expect(petLevel({ ...getState(), lessons: doneUnits(a1) })).toBe(2);
    expect(petLevel({ ...getState(), lessons: doneUnits(UNITS.length) })).toBe(4);
  });

  it('zählt jedes Pet je Seltenheit', () => {
    expect(catchPet(fixed(0, 0))).toMatchObject({ news: 'pet', n: 1 });
    expect(catchPet(fixed(RARE, 0))).toMatchObject({ news: 'stamp', n: 1 });
    expect(catchPet(fixed(0, 0))).toMatchObject({ news: 'again', n: 2 });
    const s = getState();
    expect(s.pets).toEqual({ [PETS[0].id]: { c: 2, l: 1 } });
    expect([petsFound(s), stampsFound(s), bestRarity(s.pets![PETS[0].id])]).toEqual([1, 2, 'l']);
    expect(evaluateAchievements().map((a) => a.id)).toContain('petlegend');
  });

  it('bleibt in der Sicherung erhalten', () => {
    catchPet(fixed(0, 0));
    const json = exportState();
    setState((s) => ({ ...s, pets: undefined }));
    importState(json);
    expect(getState().pets).toEqual({ [PETS[0].id]: { c: 1 } });
  });

  it('Sync: addiert neue Pets beider Geräte', () => {
    const b = { ...toSyncData(getState()), pets: { oso: { c: 2 } } };
    const m = mergeData(b, { ...b, pets: { oso: { c: 3, l: 1 } } }, { ...b, pets: { oso: { c: 4 }, lobo: { e: 1 } } });
    expect(m.pets).toEqual({ oso: { c: 5, l: 1 }, lobo: { e: 1 } });
  });

  it('Sync: ein Gerät mit alter App-Version löscht die Sammlung nicht', () => {
    const b = { ...toSyncData(getState()), pets: { oso: { c: 2 } } };
    expect(mergeData(b, b, { ...b, pets: undefined }).pets).toEqual({ oso: { c: 2 } });
  });

});
