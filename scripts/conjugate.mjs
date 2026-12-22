// Bildet spanische Verbformen. Regelmäßiges entsteht aus Regeln, Unregelmäßiges steht in den Tabellen.
// Reihenfolge überall: yo, tú, él/ella, nosotros, vosotros, ellos/ellas

const PRESENT = {
  ser: 'soy eres es somos sois son',
  estar: 'estoy estás está estamos estáis están',
  ir: 'voy vas va vamos vais van',
  dar: 'doy das da damos dais dan',
  ver: 'veo ves ve vemos veis ven',
  haber: 'he has ha hemos habéis han',
  tener: 'tengo tienes tiene tenemos tenéis tienen',
  venir: 'vengo vienes viene venimos venís vienen',
  decir: 'digo dices dice decimos decís dicen',
  hacer: 'hago haces hace hacemos hacéis hacen',
  poner: 'pongo pones pone ponemos ponéis ponen',
  salir: 'salgo sales sale salimos salís salen',
  traer: 'traigo traes trae traemos traéis traen',
  caer: 'caigo caes cae caemos caéis caen',
  oír: 'oigo oyes oye oímos oís oyen',
  saber: 'sé sabes sabe sabemos sabéis saben',
  poder: 'puedo puedes puede podemos podéis pueden',
  querer: 'quiero quieres quiere queremos queréis quieren',
  oler: 'huelo hueles huele olemos oléis huelen',
  jugar: 'juego juegas juega jugamos jugáis juegan',
  reír: 'río ríes ríe reímos reís ríen',
  valer: 'valgo vales vale valemos valéis valen',
  reunir: 'reúno reúnes reúne reunimos reunís reúnen',
  prohibir: 'prohíbo prohíbes prohíbe prohibimos prohibís prohíben',
};
/** Vergangenheitsstamm und Endung der dritten Person Mehrzahl */
const STRONG = {
  tener: 'tuv', estar: 'estuv', poder: 'pud', poner: 'pus', saber: 'sup', hacer: 'hic', querer: 'quis', venir: 'vin',
  haber: 'hub', andar: 'anduv', decir: 'dij', traer: 'traj', ducir: 'duj',
};
const PRETERITE = {
  ser: 'fui fuiste fue fuimos fuisteis fueron',
  ir: 'fui fuiste fue fuimos fuisteis fueron',
  dar: 'di diste dio dimos disteis dieron',
  ver: 'vi viste vio vimos visteis vieron',
  reír: 'reí reíste rio reímos reísteis rieron',
};
const IMPERFECT = {
  ser: 'era eras era éramos erais eran',
  ir: 'iba ibas iba íbamos ibais iban',
  ver: 'veía veías veía veíamos veíais veían',
};
const FUTURE = { tener: 'tendr', poder: 'podr', poner: 'pondr', saber: 'sabr', hacer: 'har', querer: 'querr', venir: 'vendr', decir: 'dir', haber: 'habr', salir: 'saldr', valer: 'valdr', oír: 'oir', reír: 'reir' };
const SUBJUNCTIVE = {
  ser: 'sea seas sea seamos seáis sean',
  estar: 'esté estés esté estemos estéis estén',
  ir: 'vaya vayas vaya vayamos vayáis vayan',
  dar: 'dé des dé demos deis den',
  saber: 'sepa sepas sepa sepamos sepáis sepan',
  haber: 'haya hayas haya hayamos hayáis hayan',
  reír: 'ría rías ría riamos riais rían',
};
const PARTICIPLE = { hacer: 'hecho', decir: 'dicho', ver: 'visto', poner: 'puesto', volver: 'vuelto', escribir: 'escrito', abrir: 'abierto', cubrir: 'cubierto', romper: 'roto', morir: 'muerto', resolver: 'resuelto', ir: 'ido', reír: 'reído' };
const GERUND = { ir: 'yendo', decir: 'diciendo', venir: 'viniendo', poder: 'pudiendo', reír: 'riendo', oír: 'oyendo' };
const COMMAND = { tener: 'ten', venir: 'ven', poner: 'pon', salir: 'sal', hacer: 'haz', decir: 'di', ser: 'sé', ir: 've' };

const list = (s) => s.split(' ');
/** Zusammengesetzte Verben richten sich nach ihrem Grundverb: devolver wie volver */
const COMPOUND = ['tener', 'venir', 'poner', 'hacer', 'traer', 'volver', 'escribir', 'abrir', 'cubrir', 'resolver', 'ducir', 'reír'];
function base(inf) {
  const b = COMPOUND.find((x) => inf !== x && inf.endsWith(x));
  return b ? [inf.slice(0, -b.length), b] : ['', inf];
}
const table = (t, inf) => {
  const [pre, b] = base(inf);
  const hit = t[inf] || t[b];
  return hit ? list(hit).map((f) => (t[inf] ? f : pre + f)) : null;
};
const swapLast = (stem, from, to) => {
  const i = stem.lastIndexOf(from);
  return i < 0 ? stem : stem.slice(0, i) + to + stem.slice(i + from.length);
};
/** Schreibung anpassen, damit der Laut gleich bleibt */
function spell(stem, inf, vowel) {
  if (/[eé]/.test(vowel[0])) {
    if (inf.endsWith('car')) return stem.replace(/c$/, 'qu');
    if (inf.endsWith('gar')) return stem.replace(/g$/, 'gu');
    if (inf.endsWith('zar')) return stem.replace(/z$/, 'c');
  } else if (/[oa]/.test(vowel[0])) {
    if (/g[ei]r$/.test(inf)) return stem.replace(/g$/, 'j');
    if (inf.endsWith('guir')) return stem.replace(/gu$/, 'g');
    if (/[^aeiou]cer$/.test(inf)) return stem.replace(/c$/, 'z');
  }
  return stem;
}
const plainAccent = (s) => s.normalize('NFD').replace(/\u0301/g, '').normalize('NFC');
const accentLast = (s) => s.replace(/[aeiou](?=[^aeiou]*$)/, (v) => ({ a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' })[v]);

/**
 * @param infinitive z. B. „hablar“, „llamarse“
 * @param change Stammwechsel im Präsens: ie, ue, i, í (enviar), ú (continuar)
 */
export function conjugate(infinitive, change = '') {
  const reflexive = infinitive.endsWith('se');
  const inf = reflexive ? infinitive.slice(0, -2) : infinitive;
  const kind = inf.endsWith('ar') ? 'ar' : inf.endsWith('er') ? 'er' : 'ir';
  const stem = inf.slice(0, -2);
  const [pre, root] = base(inf);
  const from = { ie: 'e', ue: 'o', i: 'e', í: 'i', ú: 'u' }[change];
  const strongStem = change ? swapLast(stem, from, change) : stem;
  /** Verben auf -ir ändern auch ohne Betonung: pidió, durmió */
  const weakStem = kind === 'ir' && change ? swapLast(stem, from, change === 'ue' ? 'u' : 'i') : stem;
  const yVerb = /[aeou]$/.test(stem) && kind !== 'ar' && !/[gq]u$/.test(stem);

  let present = table(PRESENT, inf);
  if (!present) {
    const ends = { ar: 'o as a amos áis an', er: 'o es e emos éis en', ir: 'o es e imos ís en' }[kind].split(' ');
    present = ends.map((e, i) => {
      const s = i === 3 || i === 4 ? stem : strongStem;
      if (i === 0 && /[aeiou]c[ei]r$/.test(inf) && inf !== 'cocer') return `${s.replace(/c$/, 'zc')}o`;
      if (/uir$/.test(inf) && !/[gq]uir$/.test(inf) && i !== 3 && i !== 4) return `${s}y${e}`;
      return spell(s, inf, e) + e;
    });
  }

  let preterite = table(PRETERITE, inf);
  if (preterite && inf === 'sonreír') preterite[2] = 'sonrió'; // rio ist einsilbig und hat deshalb keinen Akzent
  const strongKey = STRONG[root];
  if (!preterite && strongKey) {
    const st = pre + strongKey;
    preterite = ['e', 'iste', 'o', 'imos', 'isteis', strongKey.endsWith('j') ? 'eron' : 'ieron'].map((e) => st + e);
    if (root === 'hacer') preterite[2] = `${pre}hizo`;
  }
  if (!preterite) {
    const ends = (kind === 'ar' ? 'é aste ó amos asteis aron' : 'í iste ió imos isteis ieron').split(' ');
    preterite = ends.map((e, i) => {
      if (yVerb && (i === 2 || i === 5)) return `${stem}y${e.slice(1)}`;
      if (yVerb && !/uir$/.test(inf)) return stem + e.replace(/^i/, 'í');
      return spell(i === 2 || i === 5 ? weakStem : stem, inf, e) + e;
    });
  }

  const imperfect = table(IMPERFECT, inf) || (kind === 'ar' ? 'aba abas aba ábamos abais aban' : 'ía ías ía íamos íais ían').split(' ').map((e) => stem + e);
  const futureStem = FUTURE[root] ? pre + FUTURE[root] : inf;
  const future = 'é ás á emos éis án'.split(' ').map((e) => futureStem + e);
  const conditional = 'ía ías ía íamos íais ían'.split(' ').map((e) => futureStem + e);

  let subjunctive = table(SUBJUNCTIVE, inf);
  if (!subjunctive) {
    const ends = (kind === 'ar' ? 'e es e emos éis en' : 'a as a amos áis an').split(' ');
    const yo = present[0].slice(0, -1);
    subjunctive = ends.map((e, i) => {
      let s = yo;
      if ((i === 3 || i === 4) && change) s = kind === 'ir' ? (change === 'í' ? stem : weakStem) : stem;
      else if ((i === 3 || i === 4) && ['poder', 'querer', 'jugar', 'oler', 'reunir', 'prohibir'].includes(inf)) s = stem;
      return spell(s, inf, e) + e;
    });
  }
  const third = preterite[5].slice(0, -3);
  const past = ['ra', 'ras', 'ra', 'ramos', 'rais', 'ran'].map((e, i) => (i === 3 ? accentLast(third) : third) + e);

  const participle =
    PARTICIPLE[inf] || (PARTICIPLE[root] && pre + PARTICIPLE[root]) || (kind === 'ar' ? `${stem}ado` : `${stem}${/[aeo]$/.test(stem) ? 'í' : 'i'}do`);
  const gerund = GERUND[inf] || (GERUND[root] && pre + GERUND[root]) || (kind === 'ar' ? `${stem}ando` : yVerb ? `${stem}yendo` : `${weakStem}iendo`);
  const command = COMMAND[inf] || (COMMAND[root] && (root === 'hacer' ? `${pre}haz` : accentLast(pre + COMMAND[root]))) || present[2];
  const commandAll = `${inf.slice(0, -1)}d`;

  const PRON = ['me', 'te', 'se', 'nos', 'os', 'se'];
  const pron = (forms) => (reflexive ? forms.map((f, i) => `${PRON[i]} ${f}`) : forms);
  return {
    pres: pron(present),
    ind: pron(preterite),
    imp: pron(imperfect),
    fut: pron(future),
    cond: pron(conditional),
    sub: pron(subjunctive),
    pas: pron(past),
    perf: PERFECT.map((h, i) => `${reflexive ? `${PRON[i]} ` : ''}${h} ${participle}`),
    participle,
    gerund,
    command: [command, subjunctive[2], subjunctive[5], commandAll],
    bare: [present, preterite, imperfect, future, conditional, subjunctive].flat(),
    infinitive: inf,
  };
}
const PERFECT = list(PRESENT.haber);

/** Angehängte Pronomen abtrennen: verlo, dímelo, levantarme → mögliche Verbformen */
export function withoutPronouns(token) {
  const out = [];
  let t = token;
  for (let i = 0; i < 2; i++) {
    const m = t.match(/^(.{2,}?)(me|te|se|nos|os|lo|la|los|las|le|les)$/);
    if (!m) break;
    t = m[1];
    out.push(t, plainAccent(t), `${t}d`, `${plainAccent(t)}d`);
    if (m[2] === 'nos') out.push(`${plainAccent(t)}s`); // vámonos
  }
  return out;
}
