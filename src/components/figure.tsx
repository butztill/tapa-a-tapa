/** Bauteile, die sich die Maskottchen Carlos und Pedro teilen */
export const SHIRT = '#fffdf8';
export const SHADE = '#e2d8c6';

type Point = [number, number];
export type Hand = 'open' | 'back' | 'fist';

export interface Coat {
  fur: string;
  dark: string;
  light: string;
  palm: string;
  hoof: string;
}

/** Hand mit vier Fingern und Daumen, zeigt nach oben */
export function Paw({ coat, open = false }: { coat: Coat; /** Handfläche statt Handrücken */ open?: boolean }) {
  return (
    <g strokeLinecap="round" fill="none">
      <path d="M-11 -8 L-16 -25 M-2 -10 L-3 -31 M8 -8 L11 -27 M12 2 L25 -8" stroke={coat.fur} strokeWidth="12" />
      <path d="M-16.4 -27 L-16.6 -28 M-3 -33 L-3 -34 M11.4 -29 L11.6 -30 M26.5 -9.4 L27 -10" stroke={coat.hoof} strokeWidth="8" />
      <circle r="18" fill={coat.fur} />
      {open && <ellipse cy="-1" rx="11" ry="10" fill={coat.palm} />}
    </g>
  );
}

/** Kräftiger Arm: aufgekrempelter Ärmel, Bizeps, Unterarm mit Fellkante, Hand. Punkte: Schulter, Ellbogen, Handgelenk. */
export function Arm({ coat, s, e, h, turn, hand = 'back', flex = false }: { coat: Coat; s: Point; e: Point; h: Point; turn: number; hand?: Hand; flex?: boolean }) {
  const { fur, dark, light } = coat;
  const deg = (a: Point, b: Point) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  const len = Math.hypot(e[0] - s[0], e[1] - s[1]);
  /** Der Bizeps wölbt sich auf der Seite, zu der der Unterarm zeigt */
  const side = Math.sign((e[0] - s[0]) * (h[1] - e[1]) - (e[1] - s[1]) * (h[0] - e[0])) || 1;
  const bulge = flex ? 15 : 7;
  const fore = Math.hypot(h[0] - e[0], h[1] - e[1]);
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <circle cx={e[0]} cy={e[1]} r="20" fill={fur} />
      {/* Unterarm, am Ellbogen dicker als am Handgelenk */}
      <g transform={`translate(${e}) rotate(${deg(e, h)})`}>
        <path d={`M-4 -19 C${fore * 0.3} -26 ${fore * 0.6} -19 ${fore} -13 L${fore} 13 C${fore * 0.6} 19 ${fore * 0.3} 26 -4 19Z`} fill={fur} />
        <path d={`M${fore * 0.3} ${-side * 9} Q${fore * 0.55} ${-side * 11} ${fore * 0.8} ${-side * 6}`} stroke={light} strokeWidth="4" />
      </g>
      <g transform={`translate(${h}) rotate(${turn})`}>
        {hand === 'fist' ? (
          <>
            <rect x="-18" y="-22" width="36" height="32" rx="13" fill={fur} />
            <path d="M-8 -20 V-9 M1 -21 V-9 M10 -20 V-9" stroke={dark} strokeWidth="3" />
            <path d="M-12 -2 Q2 -7 11 -1" stroke={light} strokeWidth="8" />
          </>
        ) : (
          <Paw coat={coat} open={hand === 'open'} />
        )}
      </g>
      {/* Oberarm mit Bizeps und Trizeps */}
      <g transform={`translate(${s}) rotate(${deg(s, e)})`}>
        <g transform={`scale(1 ${side})`}>
          <path d={`M0 -24 C${len * 0.35} ${-28} ${len * 0.75} -26 ${len + 6} -17 C${len + 20} -8 ${len + 18} 14 ${len} 19 C${len * 0.86} ${22 + bulge} ${len * 0.45} ${24 + bulge} ${len * 0.2} 22 L0 24Z`} fill={fur} />
          <path d={`M${len * 0.42} ${12 + bulge * 0.7} Q${len * 0.62} ${18 + bulge * 0.8} ${len * 0.84} ${11 + bulge * 0.5}`} stroke={light} strokeWidth="5" />
          <path d={`M${len * 0.4} -2 Q${len * 0.6} 4 ${len * 0.86} -1`} stroke={dark} strokeWidth="3" />
        </g>
        {/* Ärmel, fransig aufgekrempelt */}
        <path d={`M-8 -30 C6 -34 ${len * 0.3} -32 ${len * 0.4} -29 L${len * 0.34} -15 L${len * 0.42} -4 L${len * 0.34} 8 L${len * 0.41} 18 L${len * 0.36} 30 C${len * 0.2} 33 4 33 -8 30Z`} fill={SHIRT} stroke={SHADE} strokeWidth="2" />
      </g>
    </g>
  );
}
