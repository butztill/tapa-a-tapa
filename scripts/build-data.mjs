// Baut aus content/*.txt die Daten der App.
// Aufruf: node scripts/build-data.mjs [--pruefen]   (--pruefen listet Vorgriffe und mehrdeutige Formen auf)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { conjugate, withoutPronouns } from './conjugate.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'content');
const OUT = path.join(ROOT, 'src/data/generated');

const LEVELS = [
  { level: 1, title: 'A1', subtitle: 'Einstieg', color: '#b4532a', file: 'a1.txt' },
  { level: 2, title: 'A1+', subtitle: 'Grundlagen', color: '#1d4e89', file: 'a1plus.txt' },
  { level: 3, title: 'A2', subtitle: 'Alltag', color: '#5f7a2c', file: 'a2.txt' },
  { level: 4, title: 'B1', subtitle: 'Selbstständig', color: '#8a3b63', file: 'b1.txt' },
];
const VERBOSE = process.argv.includes('--pruefen');
const PUNCT = /^[.,?!:;"'()…–—¿¡]+$/u;

const errors = [];
const units = [];
const missions = [];
/** Sondermissionen mit Carlos und Pedro */
const dates = [];
/** „El gran golpe“ mit der Luchsin Triana */
const heist = [];
const stories = [];
/** Zeitform → Einheit, in der sie erklärt wird */
const tenses = {};
const TENSES = ['perf', 'ind', 'imp', 'fut', 'cond', 'sub', 'pas'];
const words = new Map();
const glossary = new Map();
/** gebeugte Form → Lernwörter, zu denen sie gehören kann (fue: ser oder ir) */
const forms = new Map();
/** „Form|Verb“ für Befehlsformen und Partizipien: Im Zweifel ist ein anderes Wort gemeint (sal: Salz statt „geh raus“) */
const weak = new Set();
/** Formen, an die man Pronomen anhängen kann: Befehl, Grundform, Gerundium */
const withPronoun = new Set();
/** im Kurs vorkommende Form → Lernwort */
const tokens = {};
/** im Kurs vorkommende Form → weitere Lernwörter mit derselben Form */
const also = {};
/** Nomen und Adjektive in allen Formen, die auch ohne Vorkommen gespeichert werden */
const always = new Set();

const text = (s) => s.replace(/_/g, ' ');
const fields = (s) => s.split('|').map((x) => x.trim());

function addForm(form, id, keep = false) {
  const f = text(form).toLowerCase();
  if (keep) always.add(f);
  if (f === id) return;
  const ids = forms.get(f) || [];
  if (!ids.includes(id)) forms.set(f, [...ids, id]);
}

function plural(noun) {
  if (/z$/.test(noun)) return noun.replace(/z$/, 'ces');
  if (/ión$/.test(noun)) return noun.replace(/ión$/, 'iones');
  if (/[áéó]n$/.test(noun)) return noun.replace(/.n$/, (e) => `${{ á: 'a', é: 'e', ó: 'o' }[e[0]]}nes`);
  if (/[^áéíóú]s$/.test(noun) && noun.length > 4 && !/[íé]s$/.test(noun)) return noun;
  return /[aeiouáéó]$/.test(noun) ? `${noun}s` : `${noun}es`;
}

function sentence(raw, where, unit) {
  const i = raw.indexOf(' = ');
  if (i < 0) {
    errors.push(`${where}: Satz ohne Übersetzung: ${raw}`);
    return null;
  }
  const toks = [];
  /** ausdrücklich zugeordnete Lernwörter: fue{ir} */
  const fixed = {};
  for (const chunk of raw.slice(0, i).trim().split(/\s+/))
    for (const part of chunk.split(/([.,?!:;"'()…–—¿¡])/u).filter(Boolean)) {
      const m = part.match(/^(.+)\{(.+)\}$/);
      if (m) fixed[toks.length] = text(m[2]);
      toks.push(text(m ? m[1] : part));
    }
  return { tokens: toks, pinyin: toks.map(() => ''), de: raw.slice(i + 3).trim(), where, unit, fixed };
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
    if (!['el', 'la', 'los', 'las'].includes(art)) errors.push(`${where}: Artikel fehlt bei ${id}`);
    // Wörter wie „las gafas“ gibt es nur in der Mehrzahl, dort fragt niemand nach el oder la
    if (art.length === 2) w.art = art;
    addForm(extra || plural(id), id, true);
  } else if (tag === 'V') {
    const notes = (extra || '').split(/\s+/).filter(Boolean).map(text);
    /** Verben wie gustar oder llover: „ich gefalle“ übt niemand */
    const thirdOnly = notes.includes('3');
    const given = notes.filter((x) => x !== '3');
    if (given.length > 1 && given.length !== 6) errors.push(`${where}: ${id} braucht sechs Formen`);
    const c = conjugate(id, given.length === 1 ? given[0] : '');
    if (given.length === 6) {
      // Von Hand angegebene Gegenwartsformen zeigen gleich, ob die Regeln stimmen; bei Stammwechsel gehört das Kürzel hin
      if (given.join() !== c.pres.join()) errors.push(`${where}: Präsens von ${id} weicht ab, gebildet wird: ${c.pres.join(', ')}`);
    }
    if (!thirdOnly) {
      w.forms = c.pres;
      // haber und soler benutzt man nicht in allen Zeiten
      if (!['haber', 'soler'].includes(id)) w.tenses = Object.fromEntries(TENSES.map((t) => [t, c[t]]));
    }
    const p = c.participle;
    const participles = [p, p.replace(/o$/, 'a'), `${p}s`, p.replace(/o$/, 'as')];
    [...c.command, ...participles].forEach((f) => weak.add(`${f}|${id}`));
    const pas = [...c.pas, ...c.pas.map((f) => f.split(' ').at(-1))];
    pas.forEach((f) => weak.add(`${f}|${id}`));
    [...c.command, c.infinitive, c.gerund].forEach((f) => withPronoun.add(`${f}|${id}`));
    if (c.infinitive === 'ir') withPronoun.add(`vamos|${id}`); // vámonos
    const strong = [...c.pres, ...TENSES.filter((t) => t !== 'perf' && t !== 'pas').flatMap((t) => c[t]), ...c.bare, c.gerund, c.infinitive];
    strong.forEach((f) => weak.delete(`${f}|${id}`));
    [...strong, ...pas, ...c.command, ...participles].forEach((f) => addForm(f, id));
  } else if (tag === 'A') {
    const list = extra ? extra.split(/\s+/) : /o$/.test(id) ? ['a', 'os', 'as'].map((e) => id.replace(/o$/, e)) : [plural(id)];
    list.forEach((f) => addForm(f, id, true));
  }
  words.set(id, w);
  unit.words.push(id);
}

/** Wort für die Vorbereitung einer Mission: Ohne Bedeutung ist es ein Lernwort, sonst kommt es mit seinen Formen ins Glossar */
function preparation(rest, where) {
  const [head, g, extra] = fields(rest);
  const name = text(head);
  if (!g) {
    if (!words.has(name)) errors.push(`${where}: „${name}“ ist kein Lernwort und braucht eine Bedeutung`);
    const w = words.get(name);
    return { h: w?.h ?? name, g: w?.g ?? '', id: name, forms: [name], where };
  }
  const bare = head.includes(' ') ? text(head.slice(head.indexOf(' ') + 1)) : name;
  const list = [bare, ...(extra || '').split(/\s+/).filter(Boolean).map(text)];
  for (const f of list) if (!glossary.has(f)) glossary.set(f, { h: name, p: '', g });
  return { h: name, g, forms: list, where };
}

function read(file, onLine) {
  fs.readFileSync(path.join(SRC, file), 'utf8')
    .split('\n')
    .forEach((raw, n) => {
      const line = raw.trim();
      if (line && !line.startsWith('//')) onLine(line, `${file}:${n + 1}`);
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
    if (line.startsWith('T ')) {
      const t = line.slice(2).trim();
      if (!TENSES.includes(t) || tenses[t]) errors.push(`${where}: Zeitform ${t} unbekannt oder doppelt`);
      tenses[t] = unit.id;
    } else if (line.startsWith('S ')) {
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
  let speaker = '';
  const lists = { mission: missions, date: dates, raub: heist };
  const onLine = (line, where) => {
    const head = line.match(/^@(mission|date|raub) (.+)/);
    if (head) {
      const [id, unit, title, icon, who] = fields(head[2]);
      if (!units.some((u) => u.id === unit)) errors.push(`${where}: unbekannte Einheit ${unit}`);
      m = { id, unit, title, icon, who, intro: '', goals: [], turns: [] };
      lists[head[1]].push(m);
      speaker = '';
      return;
    }
    const tag = line[0];
    const rest = line.slice(2).trim();
    if (tag === 'X') vocabulary('X', rest, where);
    else if (tag === 'I') m.intro = rest;
    else if (tag === 'Z') m.goals.push(rest);
    else if (tag === 'R') m.recap = rest;
    else if (tag === 'P') m.prep = [...(m.prep || []), preparation(rest, where)];
    else if (tag === 'W') speaker = rest;
    else if (tag === '*') scene = rest;
    else if (tag === 'N') {
      const say = sentence(rest, where, m.unit);
      if (say) m.turns.push({ say, ...(scene ? { scene } : {}), ...(speaker ? { who: speaker } : {}), options: [] });
      scene = '';
    } else if (tag === '+' || tag === '-') {
      const [t, hint] = rest.split(' | ');
      const s = sentence(t, where, m.unit);
      if (tag === '-' && !hint) errors.push(`${where}: Hinweis fehlt`);
      if (s) m.turns.at(-1).options.push({ s, ok: tag === '+', ...(hint ? { hint } : {}) });
    } else errors.push(`${where}: unbekannte Zeile: ${line}`);
  };
  read('missions.txt', onLine);
  read('atraco.txt', onLine);
  for (const x of [...missions, ...dates, ...heist])
    x.turns.forEach((t, i) => {
      const last = i === x.turns.length - 1;
      if (last ? t.options.length : t.options.length !== 3 || t.options.filter((o) => o.ok).length !== 1) errors.push(`Mission ${x.id}, Schritt ${i + 1}: drei Antworten, davon eine richtige, und am Ende keine`);
    });
}

{
  let st = null;
  read('stories.txt', (line, where) => {
    if (line.startsWith('@story ')) {
      const [id, level, title, icon, after] = fields(line.slice(7));
      if (!units.some((u) => u.id === after)) errors.push(`${where}: unbekannte Einheit ${after}`);
      st = { id, level: Number(level), title, icon, after, sentences: [], questions: [] };
      stories.push(st);
      return;
    }
    const tag = line[0];
    const rest = line.slice(2).trim();
    if (tag === 'X') vocabulary('X', rest, where);
    else if (tag === 'S') {
      const s = sentence(rest, where, st.after);
      if (s) st.sentences.push(s);
    } else if (tag === 'Q') {
      const [q, ...options] = fields(rest);
      if (options.length !== 3) errors.push(`${where}: Frage braucht drei Antworten`);
      st.questions.push({ q, answer: options[0], options });
    } else errors.push(`${where}: unbekannte Zeile: ${line}`);
  });
}

// ---------- Sätze: Lernwörter zuordnen ----------
const unitIndex = new Map(units.map((u, i) => [u.id, i]));
const inGlossary = (t) => glossary.has(t) || glossary.has(t.toLowerCase());
const NOUN_BEFORE = new Set('el la los las un una unos unas mi tu su mis tus sus nuestro nuestra vuestro vuestra este esta ese esa de del al con sin en por para mucho mucha muchos muchas poco otro otra alguna algunas algunos ninguna otras otros cada buen buena gran primer primera cuánto cuánta más algún ningún'.split(' '));
const VERB_BEFORE = new Set('yo tú él ella usted nosotros vosotros ellos ellas ustedes no me te se lo le les nos os que ya'.split(' '));

/** Lernwörter, zu denen ein Token gehören kann */
function candidates(t) {
  const low = t.toLowerCase();
  const own = words.has(t) ? [t] : words.has(low) ? [low] : [];
  const list = [...own, ...(forms.get(low) || [])];
  // „vistas“ ist im Kurs die Aussicht: Ein eigener Glossareintrag geht vor Partizip und Befehlsform
  if (glossary.has(low) && !own.length && list.every((id) => weak.has(`${low}|${id}`))) return [];
  if (list.length) return list;
  // Verb mit angehängtem Pronomen: verlo, dímelo
  for (const f of withoutPronouns(low)) {
    const ids = [...(words.has(f) ? [f] : []), ...(forms.get(f) || [])].filter((id) => withPronoun.has(`${f}|${id}`));
    if (ids.length) return ids;
  }
  return [];
}

/** Bei mehreren Möglichkeiten zählt, was schon dran war, dann das Wort davor */
function resolve(t, before, unit) {
  const all = candidates(t);
  const taught = all.filter((id) => unitIndex.get(words.get(id).unit) <= unitIndex.get(unit));
  let list = taught.length ? taught : all;
  // „te llamo“ gehört zu llamar, „me llamo“ zu llamarse
  const reflexive = list.filter((id) => id.endsWith('se') && words.get(id).forms);
  if (reflexive.length && reflexive.length < list.length) {
    const own = reflexive.filter((id) => (forms.get(`${before} ${t.toLowerCase()}`) || []).includes(id));
    list = own.length ? own : list.filter((id) => !reflexive.includes(id));
  }
  const strong = list.filter((id) => !weak.has(`${t.toLowerCase()}|${id}`));
  if (strong.length) list = strong;
  const noun = list.find((id) => words.get(id).pos === 'n');
  const verb = list.find((id) => words.get(id).pos === 'v');
  if (verb && words.get(list[0]).pos === 'a' && /^[¿¡]?$/.test(before)) return verb;
  if (noun && verb) return VERB_BEFORE.has(before) || !NOUN_BEFORE.has(before) ? verb : noun;
  return list[0];
}

const ahead = new Map();
const unsure = [];
const unknown = new Map();

function enrich(s) {
  s.words = [];
  s.tokens.forEach((t, i) => {
    if (PUNCT.test(t) || /^\d+$/.test(t)) return;
    const id = s.fixed[i] || resolve(t, (s.tokens[i - 1] || '').toLowerCase(), s.unit);
    if (id && !words.has(id)) errors.push(`${s.where}: „${id}“ ist kein Lernwort`);
    else if (id) {
      s.words.push(id);
      const low = t.toLowerCase();
      const all = candidates(t);
      if (s.fixed[i] && !all.includes(id) && !(forms.get(low) || []).includes(id)) errors.push(`${s.where}: „${t}“ ist keine Form von ${id}`);
      if (all[0] !== low && all[0] !== t) tokens[low] = all[0];
      if (all.length > 1) {
        also[low] = all.slice(1);
        if (!s.fixed[i]) unsure.push(`${s.where}: ${t} → ${id} (${all.join(', ')}) in „${s.tokens.join(' ')}“`);
      }
      // Kommt ein Wort vor seiner Einheit vor, stellt die App es im Satz als „neu“ vor
      if (unitIndex.get(words.get(id).unit) > unitIndex.get(s.unit)) ahead.set(id, (ahead.get(id) || new Set()).add(s.unit));
    } else if (!inGlossary(t)) unknown.set(t.toLowerCase(), [...(unknown.get(t.toLowerCase()) || []), s.where]);
  });
  delete s.where;
  delete s.unit;
  delete s.fixed;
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
for (const m of [...missions, ...dates, ...heist])
  for (const t of m.turns) {
    enrich(t.say);
    t.options.forEach((o) => enrich(o.s));
  }

// Vorbereitung: Jedes Wort bekommt einen Beispielsatz aus seiner Mission. Was erst später im Kurs kommt, muss vorbereitet sein.
for (const line of [dates, heist]) {
  const prepared = new Set();
  for (const m of line) {
    const said = m.turns.flatMap((t) => [t.say, ...t.options.filter((o) => o.ok).map((o) => o.s)]);
    const all = m.turns.flatMap((t) => [t.say, ...t.options.map((o) => o.s)]);
    for (const p of m.prep || []) {
      if (p.id) prepared.add(p.id);
      const has = (s) => (p.id && s.words.includes(p.id)) || s.tokens.some((t) => p.forms.includes(t.toLowerCase()));
      const s = said.find(has) || all.find(has);
      if (s) p.ex = { tokens: s.tokens, de: s.de };
      else errors.push(`${p.where}: „${p.h}“ kommt in der Mission nicht vor`);
      delete p.where;
      delete p.id;
      delete p.forms;
    }
    for (const s of all)
      for (const id of s.words)
        if (unitIndex.get(words.get(id).unit) > unitIndex.get(m.unit) && !prepared.has(id) && !s.tokens.some((t) => inGlossary(t) && candidates(t).includes(id)))
          errors.push(`Mission ${m.id}: „${id}“ kommt erst in ${words.get(id).unit} dran und fehlt in der Vorbereitung (${s.tokens.join(' ')})`);
  }
}

for (const st of stories) st.sentences.forEach(enrich);
for (const f of always) if (!tokens[f] && forms.has(f)) tokens[f] = forms.get(f)[0];
for (const w of words.values()) for (const f of w.forms || []) if (!words.has(f)) tokens[f] ||= w.id;
for (const [t, where] of unknown) errors.push(`${where[0]}: unbekanntes Wort „${t}“ (${where.length}×)`);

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

if (VERBOSE) {
  console.log(`Vorgriffe (${ahead.size}):`);
  for (const [id, us] of ahead) console.log(`  ${id} (${words.get(id).unit}) in ${[...us].join(', ')}`);
  console.log(`Mehrdeutig (${unsure.length}):\n  ${unsure.join('\n  ')}`);
}

if (errors.length) {
  console.error(`${errors.length} Fehler:\n${errors.join('\n')}`);
  process.exit(1);
}

const write = (name, data) => fs.writeFileSync(path.join(OUT, name), JSON.stringify(data));
fs.mkdirSync(OUT, { recursive: true });
const levels = LEVELS.map(({ file, ...l }) => ({ ...l, units: units.filter((u) => u.level === l.level).map((u) => u.id) }));
write('course.json', { levels, units, stories, missions, dates, heist, tenses });
write('words.json', { words: Object.fromEntries(words), glossary: Object.fromEntries(glossary), examples, tokens, also });
// Nur für Chinesisch gebraucht, die App erwartet die Dateien aber
write('chars.json', {});
write('strokemap.json', {});
write('syllables.json', {});
write('bausteine.json', { groups: [], teile: {} });

const sents = units.reduce((n, u) => n + u.sentences.length + u.dialogues.reduce((k, d) => k + d.lines.length, 0), 0);
console.log(`✔ Spanisch: ${units.length} Einheiten, ${words.size} Wörter, ${sents} Sätze, ${missions.length} Missionen, ${dates.length} Dates, ${heist.length} Raubzug-Missionen, ${stories.length} Geschichten, ${units.reduce((n, u) => n + u.grammar.length, 0)} Grammatikthemen, ${units.reduce((n, u) => n + u.lessons.length, 0)} Lektionen`);
