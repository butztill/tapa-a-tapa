import { COURSE } from '@course';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { WORDS, shortGloss } from '../data';
import type { Exercise, TipId } from '../lib/exercises';
import { Carlos } from '../components/Carlos';
import { AudioButton } from '../components/common';
import { PERSONS, PERSONS_DE } from '../components/WordForms';
import { tenseInfo } from '../lib/tenses';
import { checkSpelling } from '../lib/spelling';
import { playSound } from '../lib/sound';
import { speak } from '../lib/tts';
import type { ExProps, Tip } from './Session';

/** Aufgaben und Erklärkarten, die es nur im Spanischkurs gibt */

function Say({ children }: { children: string }) {
  return (
    <button type="button" className="tip-say" onClick={() => void speak(children)}>
      <strong lang={COURSE.lang}>{children}</strong>
    </button>
  );
}

function Options({ options, answer, sel, locked, onPick }: { options: string[]; answer: string; sel: string | null; locked: boolean; onPick: (o: string) => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const o = options[Number(e.key) - 1];
      if (o && !locked) onPick(o);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });
  return (
    <div className="options options-grid">
      {options.map((o, i) => (
        <button
          key={o}
          className={`option ${locked ? (o === answer ? 'correct' : o === sel ? 'wrong' : 'dim') : o === sel ? 'selected' : ''}`}
          disabled={locked}
          onClick={() => {
            onPick(o);
            playSound('tap');
          }}
        >
          <span className="opt-num">{i + 1}</span>
          <span className="opt-label">
            <span className="hz opt-hz" lang={COURSE.lang}>{o}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

const ARTICLES = ['el', 'la'];

export function ArticleEx({ ex, locked, setReady, registerCheck }: ExProps<Extract<Exercise, { kind: 'article' }>>) {
  const w = WORDS[ex.word];
  const answer = w.art!;
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => {
    setReady(sel !== null);
    registerCheck(
      sel === null
        ? null
        : () => ({
            correct: sel === answer,
            solution: (
              <span>
                <strong lang={COURSE.lang}>{w.h}</strong> – {w.g}
              </span>
            ),
            speakText: w.h,
          }),
    );
  }, [sel, answer, w, setReady, registerCheck]);
  return (
    <div className="ex">
      <h2 className="ex-title">el oder la?</h2>
      <div className="prompt-word">
        <span className="hz prompt-hz" lang={COURSE.lang}>
          <span className="measure-gap">{locked ? answer : sel || '＿'}</span> {w.h.replace(/^(el|la) /, '')}
        </span>
        <div className="muted">{shortGloss(w.g)}</div>
      </div>
      <Options options={ARTICLES} answer={answer} sel={sel} locked={locked} onPick={setSel} />
    </div>
  );
}

/** Gesuchte Form, Zeitform und die Person, wie sie davor steht */
export function conjParts(ex: Extract<Exercise, { kind: 'conj' }>) {
  const w = WORDS[ex.word];
  const tense = tenseInfo(ex.tense);
  return {
    answer: (ex.tense ? w.tenses![ex.tense] : w.forms!)[ex.person],
    tense,
    person: `${tense.before ? `${tense.before} ` : ''}${PERSONS[ex.person]}`,
  };
}

export function ConjEx({ ex, locked, setReady, registerCheck }: ExProps<Extract<Exercise, { kind: 'conj' }>>) {
  const w = WORDS[ex.word];
  const { answer, tense, person } = conjParts(ex);
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => {
    setReady(sel !== null);
    registerCheck(
      sel === null
        ? null
        : () => ({
            correct: sel === answer,
            solution: (
              <span>
                <strong lang={COURSE.lang}>
                  {person} {answer}
                </strong>{' '}
                – {w.h}: {shortGloss(w.g)}
              </span>
            ),
            speakText: `${person.split(' / ')[0]} ${answer}`,
          }),
    );
  }, [sel, answer, person, w, setReady, registerCheck]);
  return (
    <div className="ex">
      <h2 className="ex-title">Welche Form passt?</h2>
      <div className="prompt-word">
        <span className="hz prompt-hz" lang={COURSE.lang}>
          {person} <span className="measure-gap">{locked ? answer : sel || '＿＿'}</span>
        </span>
        <div className="muted">
          {PERSONS_DE[ex.person]} · <strong lang={COURSE.lang}>{w.h}</strong> ({shortGloss(w.g)})
        </div>
        {ex.tense && (
          <div className="small">
            <span className="tag">{tense.name}</span> <span className="muted">{tense.hint}</span>
          </div>
        )}
      </div>
      <Options options={ex.options} answer={answer} sel={sel} locked={locked} onPick={setSel} />
    </div>
  );
}

const SPECIAL = ['á', 'é', 'í', 'ó', 'ú', 'ñ', '¿', '¡'];

export function TypeWordEx({ ex, locked, setReady, registerCheck }: ExProps<Extract<Exercise, { kind: 'type' }>>) {
  const w = WORDS[ex.word];
  const [val, setVal] = useState('');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    input.current?.focus();
  }, []);
  useEffect(() => {
    setReady(val.trim().length > 0);
    registerCheck(
      !val.trim()
        ? null
        : () => {
            const r = checkSpelling(val, w);
            const notes: Record<string, string> = {
              accents: 'Fast perfekt, achte noch auf Akzente und ñ.',
              article: `Richtig. Lern den Artikel gleich mit: ${w.h}.`,
              wrongArticle: `Das Wort stimmt, aber es heißt ${w.h}.`,
            };
            return {
              correct: r !== 'wrong' && r !== 'wrongArticle',
              note: notes[r],
              solution: (
                <span>
                  <strong lang={COURSE.lang}>{w.h}</strong> – {w.g}
                </span>
              ),
              speakText: w.h,
            };
          },
    );
  }, [val, w, setReady, registerCheck]);
  return (
    <div className="ex">
      <h2 className="ex-title">Schreib es auf Spanisch</h2>
      <div className="prompt-de">„{w.g}“</div>
      <input
        ref={input}
        className="text-input"
        lang={COURSE.lang}
        value={val}
        disabled={locked}
        onChange={(e) => setVal(e.target.value)}
        placeholder={w.art ? 'mit Artikel, z. B. la casa' : 'Spanisch'}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
      />
      {!locked && (
        <div className="key-row">
          {SPECIAL.map((c) => (
            <button
              key={c}
              type="button"
              className="btn btn-sm"
              // Tastatur offen lassen
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => {
                const el = input.current;
                const at = el?.selectionStart ?? val.length;
                const end = el?.selectionEnd ?? at;
                setVal(val.slice(0, at) + c + val.slice(end));
                requestAnimationFrame(() => el?.setSelectionRange(at + 1, at + 1));
              }}
            >
              {c}
            </button>
          ))}
        </div>
      )}
      {locked && <AudioButton text={w.h} />}
    </div>
  );
}

const SOUNDS: [string, ReactNode][] = [
  ['jamón', <>j wie „ch“ in „Bach“, auch g vor e und i</>],
  ['me llamo', <>ll wie „j“ in „ja“</>],
  ['mañana', <>ñ wie „nj“ in „Anja“</>],
  ['gracias', <>c vor e und i sowie z: in Spanien wie englisches „th“</>],
  ['hola', <>h bleibt immer stumm</>],
  ['queso', <>qu ist einfach „k“, das u hört man nicht</>],
];

export const TIPS_ES: Partial<Record<TipId, Tip>> = {
  welcome: {
    icon: '🫒',
    title: '¡Bienvenido! Willkommen!',
    body: () => (
      <>
        <Carlos pose="wave" className="tip-carlos" />
        <p><strong>Ich bin Carlos.</strong> Mit mir lernst du Spanisch, wie man es in Spanien spricht, in kleinen Häppchen. Drei Dinge vorab:</p>
        <ul className="plain">
          <li><strong>Fast wie geschrieben:</strong> Wer ein paar Regeln kennt, kann jedes Wort richtig vorlesen.</li>
          <li><strong>Zwei Artikel:</strong> Nomen sind männlich (el) oder weiblich (la). Ein „das“ gibt es nicht.</li>
          <li><strong>Verben verraten die Person:</strong> „hablo“ heißt schon „ich spreche“, das „yo“ lässt man meist weg.</li>
        </ul>
      </>
    ),
  },
  pinyin: {
    icon: 'ñ',
    title: 'So klingt Spanisch',
    body: () => (
      <>
        <p>Tippe auf ein Wort, um es zu hören:</p>
        <ul className="plain sound-list">
          {SOUNDS.map(([word, text]) => (
            <li key={word}>
              <Say>{word}</Say> <span className="small">{text}</span>
            </li>
          ))}
        </ul>
        <p className="small muted">
          Betont wird die vorletzte Silbe, wenn das Wort auf Vokal, n oder s endet, sonst die letzte. Ein Akzent (café) zeigt jede Ausnahme an.
        </p>
      </>
    ),
  },
  intro: {
    icon: '✨',
    title: 'Neue Wörter',
    body: () => (
      <p>
        Hör dir jedes neue Wort an und sprich es laut nach. Die Schildkröte liest langsam vor. Nomen lernst du immer <strong>mit Artikel</strong>, bei Verben siehst du alle Formen der Gegenwart.
      </p>
    ),
  },
  match: {
    icon: '🔗',
    title: 'Paare finden',
    body: () => <p>Tippe links ein spanisches Wort an und dann rechts die passende Bedeutung. Richtige Paare verschwinden.</p>,
  },
  build: {
    icon: '🧩',
    title: 'Sätze bauen',
    body: () => (
      <>
        <p>Tippe die Wörter in der richtigen Reihenfolge an. Noch einmal antippen legt ein Wort zurück. Es sind auch ein paar falsche dabei!</p>
        <p className="small">
          <strong>Gut zu wissen:</strong> Fragen und Ausrufe beginnen mit einem umgedrehten Zeichen: <Say>¿Qué tal?</Say>
        </p>
      </>
    ),
  },
  type: {
    icon: '⌨️',
    title: 'Selbst schreiben',
    body: () => <p>Tippe das spanische Wort, Nomen mit Artikel. Akzente und ñ findest du unter dem Eingabefeld. Fehlt nur ein Akzent, zählt die Antwort trotzdem.</p>,
  },
  article: {
    icon: '⚖️',
    title: 'el oder la?',
    body: () => (
      <>
        <p>
          Die Endung hilft fast immer: Wörter auf <strong>-o</strong> sind meist männlich (<Say>el vino</Say>), Wörter auf <strong>-a</strong> meist weiblich (<Say>la mesa</Say>).
        </p>
        <p className="small">
          Weiblich sind auch Wörter auf <strong>-ción</strong> und <strong>-dad</strong>. Den Rest lernst du am besten gleich mit Artikel, und Ausnahmen gibt es auch: <Say>el día</Say>
        </p>
      </>
    ),
  },
  conj: {
    icon: '🔁',
    title: 'Verbformen',
    body: () => (
      <>
        <p>Im Spanischen hat jede Person ihre eigene Endung. Bei Verben auf -ar zum Beispiel:</p>
        <p>
          yo habl<strong>o</strong> · tú habl<strong>as</strong> · él/ella habl<strong>a</strong> · nosotros habl<strong>amos</strong> · vosotros habl<strong>áis</strong> · ellos habl<strong>an</strong>
        </p>
        <p className="small muted">Beim höflichen „Sie“ (usted) nimmst du die Form von él/ella. Wähle in der Aufgabe die Form, die zur Person passt. Später kommen Vergangenheit, Zukunft und mehr dazu, dann steht die Zeitform unter dem Verb.</p>
      </>
    ),
  },
};
