import { ERSTE } from './pets/erste';
import { TIERE } from './pets/tiere';
import { ESSEN } from './pets/essen';
import { ORTE } from './pets/orte';
import { KULTUR } from './pets/kultur';
import { TANZ } from './pets/tanz';

const ART = { ...ERSTE, ...TIERE, ...ESSEN, ...ORTE, ...KULTUR, ...TANZ };

/** Alle Pets mit Bild, für den Abgleich mit der Liste in lib/pets.ts */
export const DRAWN = Object.keys(ART);

export function PetArt({ id, className = '' }: { id: string; className?: string }) {
  return (
    <svg className={`pet-art ${className}`} viewBox="-2 -6 124 124" aria-hidden>
      <ellipse cx="60" cy="109" rx="42" ry="6" fill="#1b1208" opacity="0.14" />
      {ART[id]}
    </svg>
  );
}
