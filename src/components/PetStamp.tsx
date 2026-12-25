import { RARITY_NAMES, type Rarity } from '../lib/pets';

const poly = (n: number, at: (i: number) => number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI - Math.PI / 2;
    return `${(Math.cos(a) * at(i)).toFixed(1)},${(Math.sin(a) * at(i)).toFixed(1)}`;
  }).join(' ');

/** Je Seltenheit eine eigene Form, damit man sie nicht nur an der Farbe erkennt */
const SHAPE: Record<Rarity, JSX.Element> = {
  c: <circle r="45" />,
  u: <rect x="-41" y="-41" width="82" height="82" rx="14" />,
  r: <polygon points={poly(6, () => 49)} strokeWidth="6" stroke="var(--stamp)" strokeLinejoin="round" />,
  e: <polygon points={poly(16, (i) => (i % 2 ? 41 : 50))} strokeWidth="6" stroke="var(--stamp)" strokeLinejoin="round" />,
  l: <polygon points={poly(10, (i) => (i % 2 ? 33 : 56))} strokeWidth="9" stroke="var(--stamp)" strokeLinejoin="round" />,
};

/** Seltenheits-Stempel: klein mit Anfangsbuchstabe, mit `label` groß und mit vollem Namen. `off` = noch nicht bekommen */
export function PetStamp({ r, label = false, off = false }: { r: Rarity; label?: boolean; off?: boolean }) {
  const name = RARITY_NAMES[r];
  return (
    <svg className={`pet-stamp stamp-${r} ${off ? 'off' : ''}`} viewBox="-64 -64 128 128" aria-hidden>
      <g fill="var(--stamp)">{SHAPE[r]}</g>
      <circle r="31" fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="5 4" opacity="0.7" />
      <text y={label ? 1 : 15} textAnchor="middle" fontSize={label ? 32 : 42} fontWeight="800" fill="#fff">
        {name[0]}
      </text>
      {label && (
        <g>
          <rect x="-62" y="6" width="124" height="25" rx="5" fill="#fffdf8" stroke="var(--stamp)" strokeWidth="3.5" />
          <text y="23.5" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="var(--stamp)" letterSpacing="0.3">
            {name.toUpperCase()}
          </text>
        </g>
      )}
    </svg>
  );
}
