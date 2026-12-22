import type { Course } from './types';

/** Erfolge, die es in der Probeversion noch nicht geben kann oder die nur zu HSK passen */
const SKIP = new Set(['l150', 'w600', 'w1200', 'hsk2', 'hsk3', 'hsk4', 'exam4', 'story1', 'story12']);
const TEXT: Record<string, { title?: string; desc: string }> = {
  w150: { desc: 'Lerne 150 Wörter.' },
  hsk1: { title: 'Erste Etappe', desc: 'Schließe alle Einheiten der Stufe A1 ab.' },
  exam1: { desc: 'Bestehe die Abschlussprüfung.' },
};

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
  footer: 'Das ist eine Probeversion mit den ersten Einheiten. Mehr folgt, paso a paso.',
  about: [
    'Tapa a Tapa · Spanisch (Spanien) für Deutschsprachige. Probeversion mit den ersten Einheiten.',
    'Wörter, Sätze und Erklärungen sind für diese App geschrieben. Vorgelesen wird mit der Stimme deines Geräts.',
  ],
  blitzEvery: 2,
  bosses: [
    { icon: '🐂', name: 'Sturer Stier' },
    { icon: '🐉', name: 'Drache von Sant Jordi' },
    { icon: '🦊', name: 'Schlauer Fuchs' },
  ],
  level: (n) => ['', 'A1'][n] || `Stufe ${n}`,
  examLabel: () => 'Abschlussprüfung',
  examNote: 'Bestanden ab 60 %. Geprüft wird nur, was in dieser Probeversion vorkommt.',
  estimates: ['Anfänger', 'Erste Schritte in A1'],
  praise: ['Richtig!', 'Super!', 'Sehr gut!', 'Klasse!', '¡Muy bien!', 'Genau!', '¡Eso es!'],
  glyphs: {
    好: '🫒', 棒: '🏆', 再: '↻', 胜: '🏆', 负: '🍋', 平: '=', 等: '⏳', 考: '🎓', 验: '✓', 查: '🔍', 斗: '⚔️',
    听: '👂', 句: '🧩', 说: '💬', 打: '⌨️', 新: '✨', 对: '🔗', 空: '▁',
    初: '🌱', 勤: '🐝', 书: '📚', 字: '50', 词: '150', 言: '300', 玉: '⚓', 火: '🔥', 周: '7', 月: '30', 百: '100',
    千: '1k', 万: '10k', 学: '🎒', 一: 'A1', 全: '💯', 读: '👓', 戏: '🎭', 角: '🌟', 电: '⚡', 星: '⭐', 答: '✍️',
  },
  searchHint: 'Suche: hola, Kaffee …',
  voice: {
    any: /^(es|spa)([-_]|$)/i,
    best: /^(es|spa)[-_](ES|ESP)/i,
    label: 'Spanisch (Spanien)',
    adjective: 'spanische',
    test: '¡Hola! Bienvenido a Tapa a Tapa.',
  },
  achievements: (list) => list.filter((a) => !SKIP.has(a.id)).map((a) => ({ ...a, ...TEXT[a.id] })),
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
