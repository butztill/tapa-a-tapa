import type { Achievement } from '../lib/achievements';
import type { Word } from '../data';

/**
 * Alles, was am Kurs hängt und nicht an der App selbst. Stammt aus der gemeinsamen Basis mit Hànzì Weg
 * (github.com/butztill/MandarinApp). `@course` zeigt auf es.ts.
 */
export interface Course {
  id: 'zh' | 'es';
  /** Name der App */
  name: string;
  /** Sprache als BCP-47-Kürzel, für Vorlesen, Spracherkennung und lang-Attribute */
  lang: string;
  /** „Übersetze ins …“ */
  into: string;
  /** Kürzel für die Kartenrichtung */
  short: string;
  /** „Zeit für ein paar Minuten …“ */
  language: string;
  /** Mit Schriftzeichen, Pinyin, Tönen und Zählwörtern */
  hanzi: boolean;
  /** Vorsilbe aller Speicherschlüssel: Jeder Kurs hat seinen eigenen Lernstand */
  store: string;
  /** Wo es neue Versionen zum Herunterladen gibt */
  releasesUrl: string;
  duel: { prefix: string; share: string };
  /** Trennt die Wörter eines Satzes */
  joiner: '' | ' ';
  /** erste Einheit, dort liegt die Grundlagen-Lektion */
  firstUnit: string;
  basics: { label: string; desc: string };
  /** Zeichen im Kopf der Startseite */
  mark: string;
  firstStage: string;
  footer: string;
  about: string[];
  /** Nach so vielen Einheiten kommt eine Blitzrunde */
  blitzEvery: number;
  bosses: { icon: string; name: string }[];
  /** Name der Stufe, z. B. „HSK 1“ */
  level(n: number): string;
  examLabel(n: number): string;
  examNote: string;
  /** Niveau nach so vielen fertigen Stufen */
  estimates: string[];
  praise: string[];
  /** Ersatz für die Zeichen auf Steinen und Münzen */
  glyphs?: Record<string, string>;
  searchHint: string;
  voice: {
    /** passende Sprache, bevorzugte Variante zuerst */
    any: RegExp;
    best: RegExp;
    /** Name der Stimme in den Systemeinstellungen */
    label: string;
    adjective: string;
    test: string;
  };
  achievements(list: Achievement[]): Achievement[];
  /** Taugt b als falsche Antwort zu a besonders gut? */
  similar(a: Word, b: Word): boolean;
  cert: { heading: string; level(n: number): string; seal: [string, string, string, string]; note: string; file: string };
}
