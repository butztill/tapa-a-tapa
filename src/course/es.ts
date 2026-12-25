import type { Course } from './types';

/** Titel und Texte der Erfolge, die in der gemeinsamen Basis auf HSK gemünzt sind */
const TEXT: Record<string, { title?: string; desc: string }> = {
  w150: { desc: 'Lerne 150 Wörter.' },
  w1200: { title: 'Wortschatz-Profi', desc: 'Lerne 1200 Wörter.' },
  hsk1: { title: 'A1 geschafft', desc: 'Schließe alle Einheiten der Stufe A1 ab.' },
  hsk2: { title: 'A1+ geschafft', desc: 'Schließe alle Einheiten der Stufe A1+ ab.' },
  hsk3: { title: 'A2 geschafft', desc: 'Schließe alle Einheiten der Stufe A2 ab.' },
  hsk4: { title: 'B1 geschafft', desc: 'Schließe alle Einheiten der Stufe B1 ab.' },
  exam1: { desc: 'Bestehe eine Abschlussprüfung.' },
  exam4: { title: 'Prüfung B1', desc: 'Bestehe die Abschlussprüfung der Stufe B1.' },
};
const LEVEL_NAMES = ['', 'A1', 'A1+', 'A2', 'B1'];

export const COURSE: Course = {
  id: 'es',
  name: 'Tapa a Tapa',
  lang: 'es-ES',
  into: 'Spanische',
  short: 'ES',
  language: 'Spanisch',
  hanzi: false,
  store: 'tapa-a-tapa',
  releasesUrl: 'https://github.com/butztill/tapa-a-tapa/releases/latest',
  duel: { prefix: 'TT1', share: '🫒 Tapa-a-Tapa-Duell' },
  joiner: ' ',
  firstUnit: 'e1u1',
  basics: { label: 'Grundlagen: Aussprache', desc: 'Wie klingen j, ll, ñ und z? Wo liegt die Betonung?' },
  mark: 'ñ',
  firstStage: 'Dein erstes Häppchen wartet',
  footer: 'Von den ersten Worten bis B1, paso a paso.',
  about: [
    'Tapa a Tapa · Spanisch (Spanien) für Deutschsprachige, von A1 bis B1.',
    'Wörter, Sätze und Erklärungen sind für diese App geschrieben. Vorgelesen wird mit der Stimme deines Geräts.',
  ],
  blitzEvery: 2,
  bosses: [
    { icon: '🐂', name: 'Sturer Stier' },
    { icon: '🐉', name: 'Drache von Sant Jordi' },
    { icon: '🦊', name: 'Schlauer Fuchs' },
    { icon: '🐺', name: 'Wolf der Sierra' },
    { icon: '🌬️', name: 'Riese von La Mancha' },
    { icon: '🏴‍☠️', name: 'Pirat von Cádiz' },
    { icon: '👻', name: 'Geist der Alhambra' },
    { icon: '🦅', name: 'Adler der Pyrenäen' },
  ],
  level: (n) => LEVEL_NAMES[n] || `Stufe ${n}`,
  examLabel: (n) => `Abschlussprüfung ${LEVEL_NAMES[n]}`,
  examNote: 'Bestanden ab 60 %. Geprüft wird, was bis zum Ende der Stufe vorkommt.',
  estimates: ['Anfänger', 'A1', 'A1+', 'A2', 'B1'],
  praise: ['Richtig!', 'Super!', 'Sehr gut!', 'Klasse!', '¡Muy bien!', 'Genau!', '¡Eso es!'],
  glyphs: {
    好: '🫒', 棒: '🏆', 再: '↻', 胜: '🏆', 负: '🍋', 平: '=', 等: '⏳', 考: '🎓', 验: '✓', 查: '🔍', 斗: '⚔️',
    听: '👂', 句: '🧩', 说: '💬', 打: '⌨️', 新: '✨', 对: '🔗', 空: '▁',
    初: '🌱', 勤: '🐝', 书: '📚', 字: '50', 词: '150', 言: '300', 玉: '⚓', 火: '🔥', 周: '7', 月: '30', 百: '100',
    千: '1k', 万: '10k', 学: '🎒', 一: 'A1', 全: '💯', 读: '👓', 戏: '🎭', 角: '🌟', 电: '⚡', 星: '⭐', 答: '✍️',
    师: '👩‍🏫', 龙: '600', 王: '👑', 二: 'A1+', 三: 'A2', 四: 'B1', 事: '📖', 史: '📜', 冠: '🏅', 恋: '🌹', 婚: '💍', 囍: '🎂', 猫: '🐾', 钻: '💎',
  },
  searchHint: 'Suche: hola, Kaffee …',
  voice: {
    any: /^(es|spa)([-_]|$)/i,
    best: /^(es|spa)[-_](ES|ESP)/i,
    label: 'Spanisch (Spanien)',
    adjective: 'spanische',
    test: '¡Hola! Bienvenido a Tapa a Tapa.',
  },
  achievements: (list) => list.map((a) => ({ ...a, ...TEXT[a.id] })),
  // Ein Verb zwischen lauter Nomen wäre sofort erkennbar
  similar: (a, b) => a.pos === b.pos,
  cert: {
    heading: 'DIPLOMA',
    level: () => '',
    seal: ['T', 'a', '&', 'T'],
    note: 'Übungsprüfung der App Tapa a Tapa, kein offizielles Sprachzeugnis',
    file: 'urkunde-spanisch',
  },
};
