import { createElement, type ReactNode } from 'react';

/** Baukasten für die Pets, alle selbst gezeichnet auf 120 × 120 */

export const INK = '#33211a';
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Das gemeinsame Gesicht: Knopfaugen, Lächeln, rote Backen. `g` = halber Augenabstand */
export function Face({ x = 60, y, g = 10, s = 1, eye = INK, ink = INK, mouth = true }: { x?: number; y: number; g?: number; s?: number; eye?: string; ink?: string; mouth?: boolean }) {
  return (
    <g>
      {[-g, g].map((d) => (
        <g key={d}>
          {eye !== INK && <circle cx={x + d} cy={y} r={5.4 * s} fill={eye} />}
          <circle cx={x + d} cy={y} r={(eye === INK ? 4 : 3.4) * s} fill={ink} />
          <circle cx={x + d + 1.3 * s} cy={y - 1.4 * s} r={1.4 * s} fill="#fff" />
          <ellipse cx={x + d * 1.55} cy={y + 6 * s} rx={3.6 * s} ry={2.2 * s} fill="#f2788f" opacity="0.55" />
        </g>
      ))}
      {mouth && <path d={`M${x - 4 * s} ${y + 4.5 * s} Q${x} ${y + 9.5 * s} ${x + 4 * s} ${y + 4.5 * s}`} stroke={ink} strokeWidth={2 * s} strokeLinecap="round" fill="none" />}
    </g>
  );
}

/** Rundbogen als Öffnung: Mitte x, Oberkante y, halbe Breite w, Unterkante b */
export const arch = (x: number, y: number, w: number, b: number) => `M${x - w} ${b}V${y + w}A${w} ${w} 0 0 1 ${x + w} ${y + w}V${b}Z`;

export type Art = Record<string, ReactNode>;

// Kurze Formen, damit eine Zeichnung in ein paar Zeilen passt
export const g = (...kids: ReactNode[]) => createElement('g', null, ...kids);
/** Gruppe verschoben, gedreht und skaliert */
export const at = (x: number, y: number, rot: number, scale: number | string, ...kids: ReactNode[]) => createElement('g', { transform: `translate(${x} ${y}) rotate(${rot}) scale(${scale})` }, ...kids);
export const p = (d: string, fill: string, stroke?: string, w = 2.5) => <path d={d} fill={fill} stroke={stroke} strokeWidth={stroke && w} strokeLinejoin="round" />;
/** Linie mit runden Enden */
export const l = (d: string, stroke: string, w = 3, dash?: string) => <path d={d} fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />;
export const c = (x: number, y: number, r: number, fill: string, stroke?: string, w = 2.5) => <circle cx={x} cy={y} r={r} fill={fill} stroke={stroke} strokeWidth={stroke && w} />;
export const e = (x: number, y: number, rx: number, ry: number, fill: string, rot = 0) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={fill} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} />;
export const r = (x: number, y: number, w: number, h: number, rx: number, fill: string, rot = 0) => <rect x={x} y={y} width={w} height={h} rx={rx} fill={fill} transform={rot ? `rotate(${rot} ${x + w / 2} ${y + h / 2})` : undefined} />;
export const dots = (at: [number, number][], radius: number, fill: string) => g(...at.map(([x, y]) => c(x, y, radius, fill)));
export const face = (x: number, y: number, gap = 10, s = 1, o: { eye?: string; ink?: string; mouth?: boolean } = {}) => <Face x={x} y={y} g={gap} s={s} {...o} />;
/** nur Augen und Backen, für Tiere mit Schnauze oder Schnabel */
export const eyes = (x: number, y: number, gap = 10, s = 1, eye?: string) => face(x, y, gap, s, { eye, mouth: false });
export const both = (fn: (side: 1 | -1) => ReactNode) => g(fn(-1), fn(1));
/** spiegelt eine Hälfte an der Mittelachse */
export const mirror = (...kids: ReactNode[]) => g(...kids, createElement('g', { transform: 'translate(120 0) scale(-1 1)' }, ...kids));

// ---------- Tiere ----------
export const sit = (fur: string, belly: string, feet: string) => g(e(60, 87, 25, 22, fur), e(60, 92, 15, 15, belly), mirror(e(45, 106, 10, 5.5, feet)));
export const muzzle = (y: number, rx: number, ry: number, fill: string, nose = INK) =>
  g(e(60, y, rx, ry, fill), p(`M53 ${y - 6} Q60 ${y - 10} 67 ${y - 6} Q66 ${y} 60 ${y} Q54 ${y} 53 ${y - 6}Z`, nose), l(`M52 ${y + 3} Q57 ${y + 7} 60 ${y + 1} Q63 ${y + 7} 68 ${y + 3}`, INK, 2));
/** Vogel von vorn; `top` liegt über dem Kopf, `mask` unter den Augen */
export const bird = (o: { body: string; belly: string; wing: string; beak: string; feet?: string; eye?: string; mask?: ReactNode; top?: ReactNode; back?: ReactNode; bill?: ReactNode }) =>
  g(
    o.back,
    l('M50 98 V107 M70 98 V107 M43 108 H55 M65 108 H77', o.feet ?? '#e08a1c', 4),
    p('M60 14 C84 14 88 36 87 54 C92 82 80 102 60 102 C40 102 28 82 33 54 C32 36 36 14 60 14Z', o.body),
    e(60, 80, 19, 20, o.belly),
    mirror(p('M34 54 C20 64 20 84 28 94 C38 90 42 74 40 58Z', o.wing)),
    o.mask,
    eyes(60, 38, 12, 1, o.eye),
    o.bill ?? p('M52 43 Q60 39 68 43 L60 54Z', o.beak),
    o.top,
  );

// ---------- Essen und Trinken ----------
export const plate = (y = 98) => <ellipse cx="60" cy={y} rx="53" ry="11" fill="#fffdf8" stroke="#1d4e89" strokeWidth="2.5" />;
/** Schale mit Inhalt; oberer Rand bei y = 54 */
export const bowl = (clay: string, rim: string, fill: string) => g(p('M42 102 H78 L82 109 H38Z', rim), p('M12 54 C12 88 36 105 60 105 C84 105 108 88 108 54Z', clay), e(60, 54, 48, 16, rim), e(60, 54, 42, 12, fill));
/** flache Tonschale, von oben gesehen */
export const cazuela = (fill: string) => g(l('M8 58 H2 M112 58 H118', '#96441f', 9), p('M8 56 C8 92 30 106 60 106 C90 106 112 92 112 56Z', '#b85c33'), e(60, 56, 52, 27, '#cf774a'), e(60, 56, 45, 21.5, fill));
export const steam = (x: number, y: number) => l(`M${x - 10} ${y} q-6 -7 0 -13 t0 -13 M${x + 10} ${y} q-6 -7 0 -13 t0 -13`, '#c9d1d8', 4);

// ---------- Menschen ----------
type Arm = 'up' | 'hip' | 'wide' | 'front' | 'down' | 'chest';
const ARM: Record<Arm, [string, number, number]> = {
  up: ['M47 59 L31 47 L37 20', 37, 15],
  hip: ['M47 59 L31 69 L45 79', 45, 79],
  wide: ['M47 59 L29 58 L15 44', 14, 41],
  front: ['M47 59 L36 74 L52 78', 53, 78],
  down: ['M47 59 L37 72 L35 86', 35, 89],
  chest: ['M47 59 L33 66 L46 58', 47, 57],
};
export interface PersonLook {
  skin?: string;
  hair: string;
  top: string;
  /** Ärmel, sonst wie das Oberteil */
  sleeve?: string;
  bottom: string;
  shoes?: string;
  skirt?: boolean;
  /** linker und rechter Arm vom Betrachter aus */
  arms: [Arm, Arm];
  back?: ReactNode;
  /** liegt auf dem Körper, unter dem Kopf */
  body?: ReactNode;
  /** Haare und Hut über dem Gesicht */
  head?: ReactNode;
  front?: ReactNode;
}
/** Kleine Figur mit großem Kopf: Kopfmitte 60/35, Taille bei y = 79, Boden bei y = 108 */
export function person({ skin = '#f3caa5', hair, top, sleeve = top, bottom, shoes = '#33211a', skirt, arms, back, body, head, front }: PersonLook) {
  const arm = (kind: Arm) => g(l(ARM[kind][0], sleeve, 9), c(ARM[kind][1], ARM[kind][2], 5.4, skin));
  const right = (kind: Arm) => createElement('g', { transform: 'translate(120 0) scale(-1 1)' }, arm(kind));
  return g(
    back,
    skirt
      ? g(l('M52 98 V106 M68 98 V106', skin, 6), e(50, 107, 7, 4, shoes), e(70, 107, 7, 4, shoes), p('M49 76 H71 C78 84 88 92 93 101 Q60 110 27 101 C32 92 42 84 49 76Z', bottom))
      : g(p('M48 76 H72 L74 104 H63 L60 86 L57 104 H46Z', bottom), e(50, 106, 8, 4.5, shoes), e(70, 106, 8, 4.5, shoes)),
    p('M45 55 Q60 49 75 55 L71 80 H49Z', top),
    body,
    arm(arms[0]),
    right(arms[1]),
    c(60, 35, 19.5, hair),
    e(60, 37, 16.5, 16.5, skin),
    face(60, 37, 7.5, 0.85),
    head,
    front,
  );
}
