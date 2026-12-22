import type { Word } from '../data';
import { speak } from '../lib/tts';

export const PERSONS = ['yo', 'tú', 'él / ella', 'nosotros', 'vosotros', 'ellos / ellas'];
export const PERSONS_DE = ['ich', 'du', 'er / sie', 'wir', 'ihr', 'sie (mehrere)'];

/** Alle Präsensformen eines Verbs zum Nachschlagen und Anhören (nur Spanisch, sonst leer) */
export function WordForms({ w }: { w: Word }) {
  if (!w.forms) return null;
  return (
    <div className="verb-forms">
      {w.forms.map((f, i) => (
        <button key={i} type="button" className="verb-form" onClick={() => void speak(f)}>
          <span className="tiny muted">{PERSONS[i]}</span>
          <strong>{f}</strong>
        </button>
      ))}
    </div>
  );
}
