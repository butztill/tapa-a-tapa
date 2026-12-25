import type { ReactNode } from 'react';

/** serve = mit Oliventeller, wave = winkt, cheer = lässt die Muskeln spielen, sad = tröstet */
export type Pose = 'serve' | 'wave' | 'cheer' | 'sad';

const FUR = '#6b4430';
const FUR_DARK = '#4a2d20';
const FUR_LIGHT = '#8d5f43';
const CREAM = '#efd3b1';
const HORN = '#f7ead0';
const SHIRT = '#fffdf8';
const SHADE = '#e2d8c6';
const RED = '#c8321f';
const RED_DARK = '#962213';
const HOOF = '#2f1e17';

type Point = [number, number];
type Hand = 'open' | 'back' | 'fist';

/** Kräftiger Arm: aufgekrempelter Ärmel, Bizeps, Unterarm mit Fellkante, Hand. Punkte: Schulter, Ellbogen, Handgelenk. */
function Arm({ s, e, h, turn, hand = 'back', flex = false }: { s: Point; e: Point; h: Point; turn: number; hand?: Hand; flex?: boolean }) {
  const deg = (a: Point, b: Point) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  const len = Math.hypot(e[0] - s[0], e[1] - s[1]);
  /** Der Bizeps wölbt sich auf der Seite, zu der der Unterarm zeigt */
  const side = Math.sign((e[0] - s[0]) * (h[1] - e[1]) - (e[1] - s[1]) * (h[0] - e[0])) || 1;
  const bulge = flex ? 15 : 7;
  const fore = Math.hypot(h[0] - e[0], h[1] - e[1]);
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <circle cx={e[0]} cy={e[1]} r="20" fill={FUR} />
      {/* Unterarm, am Ellbogen dicker als am Handgelenk */}
      <g transform={`translate(${e}) rotate(${deg(e, h)})`}>
        <path d={`M-4 -19 C${fore * 0.3} -26 ${fore * 0.6} -19 ${fore} -13 L${fore} 13 C${fore * 0.6} 19 ${fore * 0.3} 26 -4 19Z`} fill={FUR} />
        <path d={`M${fore * 0.3} ${-side * 9} Q${fore * 0.55} ${-side * 11} ${fore * 0.8} ${-side * 6}`} stroke={FUR_LIGHT} strokeWidth="4" />
      </g>
      <g transform={`translate(${h}) rotate(${turn})`}>
        {hand === 'fist' ? (
          <>
            <rect x="-18" y="-22" width="36" height="32" rx="13" fill={FUR} />
            <path d="M-8 -20 V-9 M1 -21 V-9 M10 -20 V-9" stroke={FUR_DARK} strokeWidth="3" />
            <path d="M-12 -2 Q2 -7 11 -1" stroke={FUR_LIGHT} strokeWidth="8" />
          </>
        ) : (
          <>
            <g stroke={FUR} strokeWidth="12">
              <path d="M-11 -8 L-16 -25" />
              <path d="M-2 -10 L-3 -31" />
              <path d="M8 -8 L11 -27" />
              <path d="M12 2 L25 -8" />
            </g>
            <g stroke={HOOF} strokeWidth="8">
              <path d="M-16.4 -27 L-16.6 -28" />
              <path d="M-3 -33 L-3 -34" />
              <path d="M11.4 -29 L11.6 -30" />
              <path d="M26.5 -9.4 L27 -10" />
            </g>
            <circle r="18" fill={FUR} />
            {hand === 'open' && <ellipse cy="-1" rx="11" ry="10" fill={CREAM} />}
          </>
        )}
      </g>
      {/* Oberarm mit Bizeps und Trizeps */}
      <g transform={`translate(${s}) rotate(${deg(s, e)})`}>
        <g transform={`scale(1 ${side})`}>
          <path d={`M0 -24 C${len * 0.35} ${-28} ${len * 0.75} -26 ${len + 6} -17 C${len + 20} -8 ${len + 18} 14 ${len} 19 C${len * 0.86} ${22 + bulge} ${len * 0.45} ${24 + bulge} ${len * 0.2} 22 L0 24Z`} fill={FUR} />
          <path d={`M${len * 0.42} ${12 + bulge * 0.7} Q${len * 0.62} ${18 + bulge * 0.8} ${len * 0.84} ${11 + bulge * 0.5}`} stroke={FUR_LIGHT} strokeWidth="5" />
          <path d={`M${len * 0.4} -2 Q${len * 0.6} 4 ${len * 0.86} -1`} stroke={FUR_DARK} strokeWidth="3" />
        </g>
        {/* Ärmel, fransig aufgekrempelt */}
        <path d={`M-8 -30 C6 -34 ${len * 0.3} -32 ${len * 0.4} -29 L${len * 0.34} -15 L${len * 0.42} -4 L${len * 0.34} 8 L${len * 0.41} 18 L${len * 0.36} 30 C${len * 0.2} 33 4 33 -8 30Z`} fill={SHIRT} stroke={SHADE} strokeWidth="2" />
      </g>
    </g>
  );
}

function Plate() {
  return (
    <g>
      <ellipse cy="6" rx="49" ry="9" fill="#d9cdb8" />
      <ellipse rx="50" ry="10" fill="#fffdf8" stroke="#1d4e89" strokeWidth="2.5" />
      {[
        [-22, -8],
        [2, -9],
        [25, -7],
        [-10, -22],
        [14, -22],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <ellipse rx="13" ry="10" fill="#7c8c34" />
          <ellipse cx="-4" cy="-4" rx="4.5" ry="2" fill="#b9c66b" />
          <circle cx="8" r="3.4" fill="#c8452c" />
        </g>
      ))}
      <path d="M-10 -14 L6 -52" stroke="#c79a5b" strokeWidth="3" strokeLinecap="round" />
      <circle cx="6" cy="-53" r="4" fill="#e8a317" />
    </g>
  );
}

function Face({ pose }: { pose: Pose }) {
  const sad = pose === 'sad';
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      {pose === 'cheer' ? (
        <g stroke={HOOF} strokeWidth="5">
          <path d="M116 96 Q125 83 134 96" />
          <path d="M166 96 Q175 83 184 96" />
        </g>
      ) : (
        [125, 175].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="94" rx="12" ry="13.5" fill="#fffdf8" />
            <circle cx={x + (x < 150 ? 2 : -2)} cy={sad ? 97 : 95} r="8.6" fill="#d98a16" />
            <circle cx={x + (x < 150 ? 2 : -2)} cy={sad ? 97 : 95} r="5.4" fill={HOOF} />
            <circle cx={x + (x < 150 ? 5 : 1)} cy={sad ? 93 : 91} r="2.7" fill="#fff" />
            <path d={`M${x - 13} 92 Q${x} 76 ${x + 13} 92`} stroke={FUR_DARK} strokeWidth="4.5" />
          </g>
        ))
      )}
      <g stroke={FUR_DARK} strokeWidth="6.5">
        <path d={sad ? 'M110 78 Q119 69 134 69' : 'M109 72 Q121 63 135 71'} />
        <path d={sad ? 'M190 78 Q181 69 166 69' : 'M191 72 Q179 63 165 71'} />
      </g>
      {/* Schnauze */}
      <path d="M150 104 C176 104 192 117 191 135 C190 154 172 163 150 163 C128 163 110 154 109 135 C108 117 124 104 150 104Z" fill={CREAM} />
      <path d="M150 107 C167 107 177 113 176 121 C175 129 162 131 150 131 C138 131 125 129 124 121 C123 113 133 107 150 107Z" fill="#7b4a44" />
      <ellipse cx="137" cy="120" rx="5" ry="3.8" fill={HOOF} transform="rotate(-18 137 120)" />
      <ellipse cx="163" cy="120" rx="5" ry="3.8" fill={HOOF} transform="rotate(18 163 120)" />
      <path d="M139 112 Q149 109 158 112" stroke="#a87068" strokeWidth="3" />
      {/* Nasenring */}
      <path d="M143 129 A8 8.5 0 1 0 157 129" stroke="#e8a317" strokeWidth="3.6" />
      {pose === 'cheer' ? (
        <g>
          <path d="M128 143 Q150 150 172 143 Q169 162 150 162 Q131 162 128 143Z" fill="#6d1f1b" />
          <path d="M138 157 Q150 149 162 157 Q157 162 150 162 Q143 162 138 157Z" fill="#e8837a" />
        </g>
      ) : (
        <path d={sad ? 'M134 154 Q150 145 166 154' : 'M127 142 Q133 154 150 152 Q167 154 173 142'} stroke={FUR_DARK} strokeWidth="4" />
      )}
    </g>
  );
}

/** Kopf mit Hörnern, Ohren und Mähne */
function Head({ pose }: { pose: Pose }) {
  const droop = pose === 'sad' ? 22 : 0;
  return (
    <g>
      {/* Hörner */}
      {[1, -1].map((m) => (
        <g key={m} transform={m < 0 ? 'translate(300 0) scale(-1 1)' : undefined}>
          <path d="M112 62 C86 62 64 48 65 12 C78 30 94 36 122 38Z" fill={HORN} />
          <path d="M65 12 C68 20 72 26 78 31 C74 37 72 40 71 44 C66 35 64 25 65 12Z" fill={FUR_DARK} />
          <path d="M92 38 Q88 46 90 57" stroke="#d8c49c" strokeWidth="3" fill="none" strokeLinecap="round" />
          <g transform={`rotate(${-droop} 104 76)`}>
            <path d="M106 66 C84 56 62 62 48 80 L58 81 L54 90 L66 88 L66 97 C82 99 96 94 107 86Z" fill={FUR} />
            <path d="M102 72 C86 67 72 71 62 80 C76 88 90 86 102 81Z" fill="#d99a86" />
          </g>
        </g>
      ))}
      {/* Kopf mit Fellkante an den Wangen */}
      <path
        d="M150 38 C184 38 204 56 204 84 L212 93 L203 98 L209 109 L199 110 L202 122 L191 121 C188 146 172 158 150 158 C128 158 112 146 109 121 L98 122 L101 110 L91 109 L97 98 L88 93 L96 84 C96 56 116 38 150 38Z"
        fill={FUR}
      />
      <path d="M150 74 C160 74 163 90 165 108 L135 108 C137 90 140 74 150 74Z" fill={FUR_LIGHT} />
      <Face pose={pose} />
      {/* Mähne */}
      <path d="M106 60 C108 36 128 22 152 24 C176 22 194 38 195 60 L184 55 L183 69 L172 59 L166 77 L156 62 L147 81 L139 63 L129 73 L126 58 L115 67 L115 56Z" fill={FUR_DARK} />
      <path d="M132 34 Q144 28 156 31 M124 46 Q132 38 142 38" stroke={FUR_LIGHT} strokeWidth="3.5" strokeLinecap="round" fill="none" />
    </g>
  );
}

const HIP_ARM = <Arm s={[91, 212]} e={[40, 254]} h={[86, 290]} turn={104} />;
const ARMS: Record<Pose, ReactNode> = {
  serve: (
    <>
      {HIP_ARM}
      <Arm s={[229, 212]} e={[282, 238]} h={[296, 176]} turn={4} hand="open" />
      <g transform="translate(292 144)">
        <Plate />
      </g>
    </>
  ),
  wave: (
    <>
      {HIP_ARM}
      <Arm s={[229, 212]} e={[284, 226]} h={[302, 164]} turn={14} hand="open" />
    </>
  ),
  cheer: (
    <>
      <Arm s={[91, 208]} e={[30, 204]} h={[44, 138]} turn={14} hand="fist" flex />
      <Arm s={[229, 208]} e={[290, 204]} h={[276, 138]} turn={-14} hand="fist" flex />
    </>
  ),
  sad: (
    <>
      <Arm s={[91, 214]} e={[62, 264]} h={[70, 316]} turn={174} />
      <Arm s={[229, 214]} e={[258, 264]} h={[250, 316]} turn={186} />
    </>
  ),
};

/** Carlos, der Stier: Maskottchen der App. Selbst gezeichnet, in der weiß-roten Kleidung von San Fermín. */
export function Figure({ pose }: { pose: Pose }) {
  return (
    <g>
      <ellipse cx="160" cy="433" rx="100" ry="10" fill="var(--az-shadow)" />
      {/* Schwanz */}
      <path d="M206 322 C250 330 262 364 246 388" stroke={FUR} strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M252 376 L262 394 L253 393 L257 409 L245 400 L239 414 L234 398 L225 401 L235 380Z" fill={FUR_DARK} />
      {/* kräftige Beine */}
      <path d="M108 314 H212 C224 340 224 372 217 406 H172 L161 352 L148 406 H103 C96 372 96 340 108 314Z" fill={SHIRT} stroke={SHADE} strokeWidth="2" strokeLinejoin="round" />
      <path d="M161 352 L160 324 M118 342 Q112 362 117 380 M202 342 Q208 362 203 380" stroke={SHADE} strokeWidth="3" strokeLinecap="round" fill="none" />
      {[125, 195].map((x) => (
        <g key={x}>
          <path d={`M${x - 22} 403 L${x - 26} 420 L${x - 14} 414 L${x - 8} 423 L${x} 415 L${x + 8} 423 L${x + 14} 414 L${x + 26} 420 L${x + 22} 403Z`} fill={FUR} />
          <path d={`M${x - 24} 433 Q${x - 23} 417 ${x - 2} 417 L${x - 1} 433Z M${x + 24} 433 Q${x + 23} 417 ${x + 2} 417 L${x + 1} 433Z`} fill={HOOF} />
        </g>
      ))}
      {/* Stiernacken */}
      <path d="M112 150 H208 L232 192 H88Z" fill={FUR_DARK} />
      {ARMS[pose]}
      {/* breiter Rücken, schmale Taille */}
      <path d="M160 176 C196 176 232 180 243 206 C246 246 220 284 212 320 H108 C100 284 74 246 77 206 C88 180 124 176 160 176Z" fill={SHIRT} stroke={SHADE} strokeWidth="2" />
      {/* offenes Hemd: Brustmuskeln und Bauch */}
      <path d="M118 176 L128 236 Q138 280 152 304 H168 Q182 280 192 236 L202 176Z" fill={FUR} />
      <path d="M160 206 V296 M126 228 Q142 246 159 234 M194 228 Q178 246 161 234 M144 260 Q152 265 159 261 M176 260 Q168 265 161 261 M149 280 Q154 284 159 281 M171 280 Q166 284 161 281" stroke={FUR_DARK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M136 184 L143 212 L149 204 L160 228 L171 204 L177 212 L184 184Z" fill={CREAM} />
      <path d="M118 176 L128 236 Q138 280 152 304 M202 176 L192 236 Q182 280 168 304" stroke={SHADE} strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M88 236 Q104 252 124 243 M232 236 Q216 252 196 243" stroke={SHADE} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      {/* Schärpe */}
      <path d="M107 300 Q160 316 213 300 L214 324 Q160 339 106 324Z" fill={RED} />
      <path d="M107 312 Q160 328 213 312" stroke={RED_DARK} strokeWidth="2.5" fill="none" />
      <path d="M122 320 L113 372 L124 366 L131 374 L138 323Z" fill={RED} stroke={RED_DARK} strokeWidth="1.5" strokeLinejoin="round" />
      {/* die Hand in der Hüfte liegt vor der Schärpe */}
      {(pose === 'serve' || pose === 'wave') && (
        <g transform="translate(86 290) rotate(104)" strokeLinecap="round" fill="none">
          <path d="M-11 -8 L-16 -25 M-2 -10 L-3 -31 M8 -8 L11 -27" stroke={FUR} strokeWidth="12" />
          <path d="M-16.4 -27 L-16.6 -28 M-3 -33 L-3 -34 M11.4 -29 L11.6 -30" stroke={HOOF} strokeWidth="8" />
          <circle r="18" fill={FUR} />
        </g>
      )}
      {/* Halstuch */}
      <path d="M108 162 Q160 194 212 162 L217 180 Q190 198 176 202 L162 230 L146 202 Q130 198 103 180Z" fill={RED} />
      <path d="M103 178 Q160 206 217 178" stroke={RED_DARK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <g transform="translate(17.5 14) scale(0.95)">
        <Head pose={pose} />
      </g>
    </g>
  );
}

/** Ganze Figur; ohne eigene Bedeutung für Vorleseprogramme */
export function Carlos({ pose, className = '' }: { pose: Pose; className?: string }) {
  return (
    <svg className={`carlos ${className}`} viewBox="-10 14 360 432" aria-hidden>
      <Figure pose={pose} />
    </svg>
  );
}

/** Nur der Kopf, für kleine Stellen */
export function CarlosHead({ pose = 'wave' }: { pose?: Pose }) {
  return (
    <svg className="carlos-head" viewBox="44 6 212 164" aria-hidden>
      <Head pose={pose} />
    </svg>
  );
}
