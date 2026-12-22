import { useState } from 'react';
import type { Tense, Word } from '../data';
import { useAppState } from '../lib/store';
import { TENSES, knownTenses } from '../lib/tenses';
import { speak } from '../lib/tts';

export const PERSONS = ['yo', 'tú', 'él / ella', 'nosotros', 'vosotros', 'ellos / ellas'];
export const PERSONS_DE = ['ich', 'du', 'er / sie', 'wir', 'ihr', 'sie (mehrere)'];

/** Verbformen zum Nachschlagen und Anhören, neben der Gegenwart alle schon erklärten Zeitformen (nur Spanisch, sonst leer) */
export function WordForms({ w }: { w: Word }) {
  const lessons = useAppState((s) => s.lessons);
  const [tense, setTense] = useState<Tense | 'pres'>('pres');
  if (!w.forms) return null;
  const known = w.tenses ? knownTenses({ lessons }) : [];
  const forms = tense === 'pres' ? w.forms : w.tenses![tense];
  return (
    <>
      {known.length > 0 && (
        <div className="tense-row">
          {TENSES.filter((t) => t.id === 'pres' || known.includes(t.id)).map((t) => (
            <button key={t.id} type="button" className={`btn btn-sm ${t.id === tense ? 'btn-primary' : ''}`} aria-pressed={t.id === tense} onClick={() => setTense(t.id)}>
              {t.name}
            </button>
          ))}
        </div>
      )}
      <div className="verb-forms">
        {forms.map((f, i) => (
          <button key={i} type="button" className="verb-form" onClick={() => void speak(f)}>
            <span className="tiny muted">{PERSONS[i]}</span>
            <strong>{f}</strong>
          </button>
        ))}
      </div>
    </>
  );
}
