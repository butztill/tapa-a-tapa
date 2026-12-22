// Baut aus content/*.txt die Daten der Spanisch-App (gleiche Form wie build-data.mjs für Chinesisch).
// Aufruf: node scripts/build-data-es.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'content');
const OUT = path.join(ROOT, 'src/data/generated');

const LEVELS = [{ level: 1, title: 'A1', subtitle: 'Einstieg', color: '#b4532a', file: 'a1.txt' }];
const PUNCT = /^[.,?!:;"'()…–—¿¡]+$/u;

const errors = [];
const units = [];
const missions = [];
const words = new Map();
const glossary = new Map();
/** gebeugte Form → Lernwort */
const tokens = new Map();

const text = (s) => s.replace(/_/g, ' ');
const fields = (s) => s.split('|').map((x) => x.trim());

function addForm(form, id, where) {
  const f = text(form).toLowerCase();
  if (f === id) return;
  if (tokens.has(f) && tokens.get(f) !== id) errors.push(`${where}: „${f}“ gehört schon zu „${tokens.get(f)}“`);
  tokens.set(f, id);
}

function plural(noun) {
  if (/z$/.test(noun)) return noun.replace(/z$/, 'ces');
  if (/ión$/.test(noun)) return noun.replace(/ión$/, 'iones');
  return /[aeiouáéó]$/.test(noun) ? `${noun}s` : `${noun}es`;
}

function sentence(raw, where, unit) {
  const i = raw.indexOf(' = ');
  if (i < 0) {
    errors.push(`${where}: Satz ohne Übersetzung: ${raw}`);
    return null;
  }
  const toks = [];
  for (const chunk of raw.slice(0, i).trim().split(/\s+/)) toks.push(...chunk.split(/([.,?!:;"'()…–—¿¡])/u).filter(Boolean).map(text));
  return { tokens: toks, pinyin: toks.map(() => ''), de: raw.slice(i + 3).trim(), where, unit };
}

/** Lernwörter und Glossar, in beiden Dateiarten möglich */
function vocabulary(tag, rest, where, unit) {
  const [head, g, extra] = fields(rest);
  if (!head || !g) return void errors.push(`${where}: Wort-Syntax`);
  if (tag === 'X') {
    const h = text(head);
    if (!glossary.has(h)) glossary.set(h, { h, p: '', g });
    return;
  }
  const [name, art] = head.split(/\s+/);
  const id = text(name);
  if (words.has(id)) return void errors.push(`${where}: Wort doppelt: ${id}`);
  const w = { id, h: art ? `${art} ${id}` : id, t: art ? `${art} ${id}` : id, p: '', s: [], g, en: [], lvl: unit.level, unit: unit.id, pos: { W: 'x', N: 'n', V: 'v', A: 'a' }[tag] };
  if (tag === 'N') {
    if (art !== 'el' && art !== 'la') errors.push(`${where}: Artikel fehlt bei ${id}`);
    w.art = art;
    addForm(extra || plural(id), id, where);
  } else if (tag === 'V') {
    const forms = (extra || '').split(/\s+/).map(text);
    if (forms.length !== 6) errors.push(`${where}: ${id} braucht sechs Formen`);
    w.forms = forms;
    forms.forEach((f) => addForm(f, id, where));
  } else if (tag === 'A') {
    const forms = extra ? extra.split(/\s+/) : /o$/.test(id) ? ['a', 'os', 'as'].map((e) => id.replace(/o$/, e)) : [plural(id)];
    forms.forEach((f) => addForm(f, id, where));
  }
  words.set(id, w);
  unit.words.push(id);
}

function read(file, onLine) {
  fs.readFileSync(path.join(SRC, file), 'utf8')
    .split('\n')
    .forEach((raw, n) => {
      const line = raw.trim();
      if (line && !line.startsWith('//')) onLine(line, `es/${file}:${n + 1}`);
    });
}

for (const level of LEVELS) {
  let unit = null;
  let grammar = null;
  let dialogue = null;
  read(level.file, (line, where) => {
    if (line.startsWith('@unit ')) {
      const [id, title, subtitle, icon, glyph] = fields(line.slice(6));
      unit = { id, level: level.level, title, subtitle, icon, glyph, words: [], sentences: [], grammar: [], dialogues: [] };
      units.push(unit);
      grammar = dialogue = null;
      return;
    }
    const voc = line.match(/^([WNVAX]) (.+)$/);
    if (voc) return vocabulary(voc[1], voc[2], where, unit);
    if (line.startsWith('S ')) {
      const s = sentence(line.slice(2), where, unit.id);
      if (s) unit.sentences.push(s);
    } else if (line.startsWith('G ')) {
      grammar = { title: line.slice(2).trim(), blocks: [] };
      unit.grammar.push(grammar);
    } else if (line.startsWith('>') && grammar) {
      const body = line.slice(1).trim();
      if (body.startsWith('~')) {
        const ex = sentence(body.slice(1).trim(), where, unit.id);
        if (ex) grammar.blocks.push({ ex });
      } else if (body.startsWith('|')) grammar.blocks.push({ row: body.split('|').slice(1, -1).map((c) => c.trim()) });
      else grammar.blocks.push({ p: body });
    } else if (line.startsWith('D ')) {
      const [title, ...who] = fields(line.slice(2));
      dialogue = { title, names: Object.fromEntries(who.map((x) => x.split('='))), lines: [] };
      unit.dialogues.push(dialogue);
    } else if (/^[A-Z]: /.test(line) && dialogue) {
      const s = sentence(line.slice(3), where, unit.id);
      if (s) dialogue.lines.push({ who: line[0], ...s });
    } else errors.push(`${where}: unbekannte Zeile: ${line}`);
  });
}

{
  let m = null;
  let scene = '';
  read('missions.txt', (line, where) => {
    if (line.startsWith('@mission ')) {
      const [id, unit, title, icon, who] = fields(line.slice(9));
      if (!units.some((u) => u.id === unit)) errors.push(`${where}: unbekannte Einheit ${unit}`);
      m = { id, unit, title, icon, who, intro: '', goals: [], turns: [] };
      missions.push(m);
      return;
    }
    const tag = line[0];
    const rest = line.slice(2).trim();
    if (tag === 'X') vocabulary('X', rest, where);
    else if (tag === 'I') m.intro = rest;
    else if (tag === 'Z') m.goals.push(rest);
    else if (tag === '*') scene = rest;
    else if (tag === 'N') {
      const say = sentence(rest, where, m.unit);
      if (say) m.turns.push({ say, ...(scene ? { scene } : {}), options: [] });
      scene = '';
    } else if (tag === '+' || tag === '-') {
      const [t, hint] = rest.split(' | ');
      const s = sentence(t, where, m.unit);
      if (tag === '-' && !hint) errors.push(`${where}: Hinweis fehlt`);
      if (s) m.turns.at(-1).options.push({ s, ok: tag === '+', ...(hint ? { hint } : {}) });
    } else errors.push(`${where}: unbekannte Zeile: ${line}`);
  });
  for (const x of missions)
    x.turns.forEach((t, i) => {
      const last = i === x.turns.length - 1;
      if (last ? t.options.length : t.options.length !== 3 || t.options.filter((o) => o.ok).length !== 1) errors.push(`Mission ${x.id}, Schritt ${i + 1}: drei Antworten, davon eine richtige, und am Ende keine`);
    });
}

// ---------- Sätze: Lernwörter zuordnen ----------
const unitIndex = new Map(units.map((u, i) => [u.id, i]));
const inGlossary = (t) => glossary.has(t) || glossary.has(t.toLowerCase());
const wordId = (t) => {
  const low = t.toLowerCase();
  return words.has(t) ? t : words.has(low) ? low : tokens.get(low);
};

function enrich(s) {
  s.words = [];
  for (const t of s.tokens) {
    if (PUNCT.test(t)) continue;
    const id = wordId(t);
    const known = id && unitIndex.get(words.get(id).unit) <= unitIndex.get(s.unit);
    if (id) s.words.push(id);
    if (!known && !inGlossary(t)) errors.push(`${s.where}: ${id ? `„${t}“ kommt erst in Einheit ${words.get(id).unit}` : `unbekanntes Wort „${t}“`}`);
  }
  delete s.where;
  delete s.unit;
}

for (const u of units) {
  u.sentences.forEach(enrich);
  u.grammar.forEach((g) => g.blocks.forEach((b) => b.ex && enrich(b.ex)));
  u.dialogues.forEach((d) => d.lines.forEach(enrich));
  const n = Math.max(1, Math.round(u.words.length / 5));
  const lessonOf = new Map();
  u.lessons = [];
  for (let i = 0, start = 0; i < n; i++) {
    const size = Math.floor(u.words.length / n) + (i < u.words.length % n ? 1 : 0);
    const list = u.words.slice(start, start + size);
    list.forEach((w) => lessonOf.set(w, i));
    u.lessons.push({ id: `${u.id}-l${i + 1}`, words: list, sentences: [] });
    start += size;
  }
  u.sentences.forEach((s, i) => u.lessons[Math.max(0, ...s.words.map((w) => lessonOf.get(w) ?? 0))].sentences.push(i));
}
for (const m of missions)
  for (const t of m.turns) {
    enrich(t.say);
    t.options.forEach((o) => enrich(o.s));
  }

// Bis zu drei Beispielsätze je Wort, als Verweis (Aufbau siehe src/data/index.ts)
const examples = {};
units.forEach((u, ui) => {
  const all = [
    ...u.sentences.map((s, i) => [s, [ui, 0, i]]),
    ...u.dialogues.flatMap((d, di) => d.lines.map((l, li) => [l, [ui, 1, di, li]])),
    ...u.grammar.flatMap((g, gi) => g.blocks.flatMap((b, bi) => (b.ex ? [[b.ex, [ui, 2, gi, bi]]] : []))),
  ];
  for (const [s, ref] of all) for (const w of new Set(s.words)) if ((examples[w] ||= []).length < 3) examples[w].push(ref);
});
for (const id of words.keys()) if (!examples[id]) errors.push(`Kein Beispielsatz für „${id}“`);

if (errors.length) {
  console.error(`${errors.length} Fehler:\n${errors.join('\n')}`);
  process.exit(1);
}

const write = (name, data) => fs.writeFileSync(path.join(OUT, name), JSON.stringify(data));
fs.mkdirSync(OUT, { recursive: true });
const levels = LEVELS.map(({ file, ...l }) => ({ ...l, units: units.filter((u) => u.level === l.level).map((u) => u.id) }));
write('course.json', { levels, units, stories: [], missions });
write('words.json', { words: Object.fromEntries(words), glossary: Object.fromEntries(glossary), examples, tokens: Object.fromEntries(tokens) });
// Nur für Chinesisch gebraucht, die App erwartet die Dateien aber
write('chars.json', {});
write('strokemap.json', {});
write('syllables.json', {});
write('bausteine.json', { groups: [], teile: {} });

const sents = units.reduce((n, u) => n + u.sentences.length + u.dialogues.reduce((k, d) => k + d.lines.length, 0), 0);
console.log(`✔ Spanisch: ${units.length} Einheiten, ${words.size} Wörter, ${sents} Sätze, ${missions.length} Missionen, ${units.reduce((n, u) => n + u.lessons.length, 0)} Lektionen`);
