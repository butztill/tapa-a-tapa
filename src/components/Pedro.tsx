import type { ReactNode } from 'react';
import { CarlosFigure, CarlosHead, type Look } from './Carlos';
import { Arm, BowTie, Boutonniere, Paw, SHADE, SHIRT } from './figure';

/** wave = winkt, cheer = lässt die Muskeln spielen, couple = der linke Arm liegt um Carlos, rechts die Rose,
 * beside = der linke Arm hängt, hold = er reicht zu Carlos’ Hand */
export type PedroPose = 'wave' | 'cheer' | 'couple' | 'beside' | 'hold';

interface Mood {
  pose: PedroPose;
  /** Blickrichtung; ohne Angabe zwinkert er dem Betrachter zu */
  look?: Look;
  blush?: boolean;
  /** hält eine Rose statt der Hand in der Hüfte (nur beside und hold) */
  rose?: boolean;
  /** festlich: weiße Weste, Fliege und Blume */
  wedding?: boolean;
}

const COAT = { fur: '#c9ced8', dark: '#7d8696', light: '#eef1f6', palm: '#e9c3bd', hoof: '#3a404d' };
const MANE = '#454d5e';
const MANE_LIGHT = '#6f7a90';
const BLACK = '#232733';
const BLACK_LIGHT = '#3b4152';
const GOLD = '#e8a317';
const BLUE = '#1d4e89';
const BLUE_DARK = '#133459';

function Rose() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M0 26 Q4 -4 0 -34" stroke="#4f7a2f" strokeWidth="4" fill="none" />
      <path d="M1 -8 Q16 -20 20 -8 Q10 0 1 -8Z" fill="#5f8f39" />
      <circle cy="-44" r="14" fill="#c8321f" />
      <path d="M-14 -46 Q-8 -30 4 -31 Q14 -34 14 -46 Q8 -38 0 -40 Q-8 -40 -14 -46Z" fill="#962213" />
      <path d="M-6 -48 Q0 -55 6 -49 Q4 -43 -2 -45" stroke="#7d1a0e" strokeWidth="2.5" fill="none" />
    </g>
  );
}

function PedroHead({ pose, look, blush }: Mood) {
  const eye = 128 + (look ? look * 4 - 2 : 0);
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      {/* Mähne hinter dem Kopf, fällt auf eine Schulter */}
      <path d="M112 50 C84 66 86 98 78 122 C72 142 84 152 74 178 C92 174 98 160 100 148 C104 166 98 176 104 190 C118 170 120 140 118 110Z" fill={MANE} />
      <path d="M96 84 C92 108 88 122 88 142 M106 96 C104 122 106 140 104 160" stroke={MANE_LIGHT} strokeWidth="3.5" />
      <path d="M186 52 C206 66 206 92 210 112 C202 110 196 104 190 98Z" fill={MANE} />
      {/* Ohren */}
      <path d="M116 66 C98 58 86 40 84 20 C104 24 122 38 130 56Z" fill={COAT.fur} />
      <path d="M114 58 C102 52 95 42 93 31 C106 36 116 44 121 54Z" fill={COAT.palm} />
      <path d="M184 66 C202 58 214 40 216 20 C196 24 178 38 170 56Z" fill={COAT.fur} />
      <path d="M186 58 C198 52 205 42 207 31 C194 36 184 44 179 54Z" fill={COAT.palm} />
      {/* langer, schmaler Kopf */}
      <path d="M150 42 C178 42 194 58 194 82 C194 102 184 112 181 128 C179 146 180 172 150 173 C120 172 121 146 119 128 C116 112 106 102 106 82 C106 58 122 42 150 42Z" fill={COAT.fur} />
      <path d="M150 74 C158 78 159 104 163 130 H137 C141 104 142 78 150 74Z" fill={COAT.light} />
      <path d="M114 104 Q118 114 126 118 M186 104 Q182 114 174 118" stroke={COAT.dark} strokeWidth="3" />
      {/* Maul */}
      <path d="M150 124 C170 124 183 134 182 150 C181 167 168 176 150 176 C132 176 119 167 118 150 C117 134 130 124 150 124Z" fill="#a9a3ae" />
      <path d="M133 142 Q137 134 143 141 M167 142 Q163 134 157 141" stroke={BLACK} strokeWidth="5" />
      {pose === 'cheer' ? (
        <path d="M130 154 Q150 160 170 154 Q167 171 150 171 Q133 171 130 154Z" fill="#6d1f1b" />
      ) : (
        <path d="M133 157 Q152 168 173 151" stroke={BLACK} strokeWidth="4" />
      )}
      {/* Augen mit langen Wimpern, eines zwinkert */}
      <g>
        <ellipse cx="126" cy="93" rx="11.5" ry="12.5" fill="#fffdf8" />
        <circle cx={eye} cy="94" r="8.2" fill="#2f7fc1" />
        <circle cx={eye} cy="94" r="5" fill={BLACK} />
        <circle cx={eye + 3} cy="90" r="2.6" fill="#fff" />
        <path d="M112 93 Q122 76 139 89 M113 92 L104 87 M117 85 L110 78" stroke={BLACK} strokeWidth="4.5" />
        {look ? (
          <>
            <ellipse cx="174" cy="93" rx="11.5" ry="12.5" fill="#fffdf8" />
            <circle cx={eye + 48} cy="94" r="8.2" fill="#2f7fc1" />
            <circle cx={eye + 48} cy="94" r="5" fill={BLACK} />
            <circle cx={eye + 51} cy="90" r="2.6" fill="#fff" />
            <path d="M188 93 Q178 76 161 89 M187 92 L196 87 M183 85 L190 78" stroke={BLACK} strokeWidth="4.5" />
          </>
        ) : (
          <path d={pose === 'cheer' ? 'M165 95 Q175 82 186 95' : 'M163 92 Q175 103 187 91 M186 92 L195 95 M180 97 L186 103'} stroke={BLACK} strokeWidth="4.5" />
        )}
      </g>
      {blush && <path d="M115 115 h7 M178 115 h7" stroke="#e88a8a" strokeWidth="10" opacity="0.75" />}
      <path d="M111 75 Q121 65 136 73 M165 73 Q178 65 189 77" stroke={MANE} strokeWidth="6" />
      {/* Sombrero cordobés, schräg aufgesetzt */}
      <g transform="rotate(-7 150 46)">
        <ellipse cx="150" cy="48" rx="72" ry="11" fill={BLACK} />
        <path d="M116 46 L119 12 Q150 5 181 12 L184 46 Q150 55 116 46Z" fill={BLACK_LIGHT} />
        <path d="M117 36 Q150 45 183 36 L184 46 Q150 55 116 46Z" fill={BLUE} />
        <ellipse cx="150" cy="12" rx="31" ry="4.5" fill="#4b5267" />
      </g>
      {/* Stirnlocke */}
      <path d="M130 54 C150 50 172 54 182 64 C174 66 172 74 164 80 C164 70 158 66 150 66 C150 76 144 82 136 86 C138 74 134 64 130 54Z" fill={MANE} />
      <path d="M142 57 Q160 57 170 64" stroke={MANE_LIGHT} strokeWidth="3" />
    </g>
  );
}

const HIP_ARM = <Arm coat={COAT} s={[229, 212]} e={[280, 254]} h={[234, 290]} turn={-104} />;
const ROSE_ARM = (
  <>
    <Arm coat={COAT} s={[229, 212]} e={[284, 238]} h={[296, 180]} turn={4} hand="open" />
    <g transform="translate(296 172) rotate(12)">
      <Rose />
    </g>
  </>
);
const ARMS: Record<PedroPose, ReactNode> = {
  wave: (
    <>
      <Arm coat={COAT} s={[91, 212]} e={[36, 226]} h={[18, 164]} turn={-14} hand="open" />
      {HIP_ARM}
    </>
  ),
  cheer: (
    <>
      <Arm coat={COAT} s={[91, 208]} e={[30, 204]} h={[44, 138]} turn={14} hand="fist" flex />
      <Arm coat={COAT} s={[229, 208]} e={[290, 204]} h={[276, 138]} turn={-14} hand="fist" flex />
    </>
  ),
  // Der linke Arm liegt hinter Carlos, seine Hand zeichnet das Paar davor
  couple: ROSE_ARM,
  beside: <Arm coat={COAT} s={[91, 214]} e={[62, 264]} h={[70, 316]} turn={174} />,
  hold: <Arm coat={COAT} s={[91, 214]} e={[58, 262]} h={[56, 318]} turn={190} />,
};

/** Pedro, das andalusische Pferd: Carlos’ Freund. Selbst gezeichnet, mit Weste und Sombrero cordobés. */
export function PedroFigure({ pose, look, blush, rose = false, wedding = false }: Mood) {
  const besides = pose === 'beside' || pose === 'hold';
  const hip = pose === 'wave' || (besides && !rose);
  return (
    <g>
      <ellipse cx="160" cy="433" rx="96" ry="10" fill="var(--az-shadow)" />
      {/* Schweif */}
      <path d="M204 318 C256 318 268 356 252 412 C244 398 240 396 232 406 C236 376 232 352 206 344Z" fill={MANE} />
      <path d="M222 332 C246 342 250 366 246 390" stroke={MANE_LIGHT} strokeWidth="4" strokeLinecap="round" fill="none" />
      {/* Beine */}
      <path d="M112 314 H208 C220 340 219 372 212 406 H172 L161 352 L148 406 H108 C101 372 100 340 112 314Z" fill={BLACK} />
      <path d="M161 352 L160 324 M121 342 Q115 362 120 384 M199 342 Q205 362 200 384" stroke={BLACK_LIGHT} strokeWidth="4" strokeLinecap="round" fill="none" />
      {[128, 192].map((x) => (
        <g key={x}>
          <path d={`M${x - 20} 403 L${x - 25} 421 L${x - 13} 415 L${x - 7} 424 L${x} 416 L${x + 7} 424 L${x + 13} 415 L${x + 25} 421 L${x + 20} 403Z`} fill={COAT.light} />
          <path d={`M${x - 23} 433 Q${x - 21} 417 ${x} 417 Q${x + 21} 417 ${x + 23} 433Z`} fill={COAT.hoof} />
        </g>
      ))}
      {/* kräftiger Hals */}
      <path d="M118 146 H202 L226 194 H94Z" fill={COAT.dark} />
      {ARMS[pose]}
      {besides && (rose ? ROSE_ARM : HIP_ARM)}
      <path d="M160 178 C194 178 230 182 241 206 C243 246 214 284 206 320 H114 C106 284 77 246 79 206 C90 182 126 178 160 178Z" fill={SHIRT} stroke={SHADE} strokeWidth="2" />
      {/* offenes Hemd */}
      <path d="M122 172 L130 236 Q140 280 153 304 H167 Q180 280 190 236 L198 172Z" fill={COAT.fur} />
      <path d="M160 206 V296 M128 226 Q143 245 159 233 M192 226 Q177 245 161 233 M145 260 Q152 265 159 261 M175 260 Q168 265 161 261 M150 280 Q154 284 159 281 M170 280 Q166 284 161 281" stroke={COAT.dark} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M130 172 H190 L176 200 Q160 210 144 200Z" fill={COAT.dark} opacity="0.55" />
      {/* Kragen */}
      <path d="M118 166 L102 186 L130 206 L134 182Z M202 166 L218 186 L190 206 L186 182Z" fill={SHIRT} stroke={SHADE} strokeWidth="2" strokeLinejoin="round" />
      {/* Weste mit goldener Borte */}
      <path d="M103 192 L128 208 Q130 262 150 306 L114 318 C107 284 88 252 90 212Z M217 192 L192 208 Q190 262 170 306 L206 318 C213 284 232 252 230 212Z" fill={wedding ? '#f3e6cd' : BLACK} />
      <path d="M128 210 Q130 262 149 303 M192 210 Q190 262 171 303" stroke={GOLD} strokeWidth="4" strokeDasharray="1 7" strokeLinecap="round" fill="none" />
      <path d="M100 236 Q110 246 122 242 M220 236 Q210 246 198 242" stroke={wedding ? SHADE : BLACK_LIGHT} strokeWidth="4" strokeLinecap="round" fill="none" />
      {wedding && (
        <>
          <Boutonniere x={208} y={226} color="#c8321f" />
          <BowTie x={160} y={198} color={BLUE} dark={BLUE_DARK} />
        </>
      )}
      {/* Schärpe */}
      <path d="M112 300 Q160 316 208 300 L209 324 Q160 339 111 324Z" fill={BLUE} />
      <path d="M112 312 Q160 328 208 312" stroke={BLUE_DARK} strokeWidth="2.5" fill="none" />
      {hip && (
        <g transform="translate(234 290) rotate(-104) scale(-1 1)">
          <Paw coat={COAT} />
        </g>
      )}
      <g transform="translate(17.5 12) scale(0.95)">
        <PedroHead pose={pose} look={look} blush={blush} />
      </g>
    </g>
  );
}

export function Pedro({ pose }: { pose: PedroPose }) {
  return (
    <svg className="carlos" viewBox="-10 4 360 442" aria-hidden>
      <PedroFigure pose={pose} />
    </svg>
  );
}

const HEART = 'M0 9 C-16 -2 -13 -15 -5.5 -15 C-2 -15 0 -12 0 -9 C0 -12 2 -15 5.5 -15 C13 -15 16 -2 0 9Z';

export function Heart({ x, y, k }: { x: number; y: number; k: number }) {
  return <path transform={`translate(${x} ${y}) scale(${k})`} d={HEART} fill="#c8321f" />;
}

/** Carlos und Pedro Arm in Arm, verlobt mit Ring und mehr Herzen, verheiratet im Festanzug */
export function CoupleFigure({ engaged = false, married = false }: { engaged?: boolean; married?: boolean }) {
  return (
    <g>
      <g transform="translate(200 -8)">
        <PedroFigure pose="couple" wedding={married} />
      </g>
      <CarlosFigure pose="couple" wedding={married} />
      {/* Carlos’ Ring */}
      {married && <path d="M345 270 L347 282" stroke={GOLD} strokeWidth="5" strokeLinecap="round" />}
      {/* Pedros Hand auf Carlos’ Schulter, Carlos’ Hand an Pedros Taille */}
      <g transform="translate(238 214) rotate(-70)">
        <Paw coat={COAT} />
        {engaged && <path d="M4 -18 L15 -21" stroke={GOLD} strokeWidth="5" strokeLinecap="round" />}
      </g>
      {[
        [262, 40, 1.5],
        [286, 12, 0.9],
        [240, 8, 0.7],
        ...(engaged ? [[214, 44, 0.8], [312, 38, 1], [262, 74, 0.8]] : []),
      ].map(([x, y, k]) => (
        <Heart key={`${x},${y}`} x={x} y={y} k={k} />
      ))}
    </g>
  );
}

export function Couple({ className = '', married = false }: { className?: string; married?: boolean }) {
  return (
    <svg className={`carlos couple ${className}`} viewBox="-30 -20 560 466" aria-hidden>
      <CoupleFigure engaged={married} married={married} />
    </svg>
  );
}

/** Beide Köpfe nebeneinander, für Hinweise */
export function CoupleHeads() {
  return (
    <span className="couple-heads">
      <CarlosHead />
      <PedroFace />
    </span>
  );
}

/** Pedros Kopf, für kleine Stellen */
export function PedroFace() {
  return (
    <svg className="carlos-head" viewBox="56 0 188 184" aria-hidden>
      <PedroHead pose="wave" />
    </svg>
  );
}
