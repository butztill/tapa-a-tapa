import { Paw, type Coat } from './figure';

/** plan = Hand in der Hüfte, rechts die Planrolle; cheer = hält den Diamanten hoch */
export type TrianaPose = 'plan' | 'cheer';

const FUR = '#d79a55';
const FUR_DARK = '#a86a2e';
const CREAM = '#fbeed6';
const SPOT = '#4a3020';
const INK = '#221d26';
const INK_LIGHT = '#443b4d';
const JACKET = '#1f6f6b';
const JACKET_DARK = '#134a48';
const RED = '#c8321f';
const GOLD = '#e8a317';
const COAT: Coat = { fur: FUR, dark: FUR_DARK, light: CREAM, palm: '#e9b3a4', hoof: INK };

export function Diamond({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} strokeLinejoin="round">
      <path d="M-22 -8 L-12 -22 H12 L22 -8 L0 20Z" fill="#8fdcf0" stroke="#2f8fb0" strokeWidth="2.5" />
      <path d="M-22 -8 H22 M-12 -22 L-8 -8 L0 20 L8 -8 L12 -22 M-8 -8 L0 -22 L8 -8" fill="none" stroke="#fff" strokeWidth="2" opacity="0.85" />
      <path d="M-34 -30 L-28 -25 M34 -30 L28 -25 M0 -42 V-33" stroke={GOLD} strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

function Plan() {
  return (
    <g strokeLinejoin="round">
      <rect x="-12" y="-54" width="24" height="104" rx="6" fill="#dfeaf6" stroke="#1d4e89" strokeWidth="2.5" />
      <ellipse cy="-52" rx="12" ry="5" fill="#fff" stroke="#1d4e89" strokeWidth="2.5" />
      <path d="M-12 -30 L12 -20 M-12 26 L12 36" stroke="#1d4e89" strokeWidth="2" opacity="0.5" />
      <rect x="-13" y="-6" width="26" height="9" fill={RED} />
    </g>
  );
}

function Head({ mask, happy }: { mask: boolean; happy: boolean }) {
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      {/* Ohren mit den schwarzen Pinseln der Luchse */}
      {[1, -1].map((m) => (
        <g key={m} transform={m < 0 ? 'translate(300 0) scale(-1 1)' : undefined}>
          <path d="M100 74 C90 50 88 34 92 16 C110 24 126 36 136 52Z" fill={FUR} />
          <path d="M92 16 C90 4 84 -6 78 -14 C92 -10 102 0 108 24Z" fill={INK} />
          <path d="M103 64 C98 50 97 42 98 32 C109 38 117 46 124 55Z" fill="#e9b3a4" />
          {/* Backenbart */}
          <path d="M100 92 C88 108 82 128 84 156 L96 145 L100 162 L110 148 L118 160 L128 140Z" fill={CREAM} />
          <path d="M92 120 C89 132 88 140 90 150 M104 128 C102 138 102 146 103 154" stroke={SPOT} strokeWidth="4" />
        </g>
      ))}
      <path d="M150 42 C184 42 204 62 204 92 C204 126 180 150 150 150 C120 150 96 126 96 92 C96 62 116 42 150 42Z" fill={FUR} />
      {/* helle Augenpartie und Schnauze */}
      <path d="M104 98 Q112 78 134 86 Q140 104 128 116 Q112 116 104 98Z M196 98 Q188 78 166 86 Q160 104 172 116 Q188 116 196 98Z" fill={CREAM} />
      <path d="M150 104 C166 104 178 114 176 128 C174 142 162 150 150 150 C138 150 126 142 124 128 C122 114 134 104 150 104Z" fill={CREAM} />
      {/* Zeichnung auf der Stirn */}
      <path d="M150 48 V66 M136 50 L138 66 M164 50 L162 66 M122 58 L126 70 M178 58 L174 70" stroke={SPOT} strokeWidth="5" />
      <path d="M102 106 L114 112 M198 106 L186 112" stroke={SPOT} strokeWidth="4" />
      {mask && <path d="M97 84 Q122 72 150 86 Q178 72 203 84 Q206 104 190 114 Q168 118 150 100 Q132 118 110 114 Q94 104 97 84Z" fill={INK} />}
      {/* Mandelaugen mit Lidstrich */}
      {[1, -1].map((m) => (
        <g key={m} transform={m < 0 ? 'translate(300 0) scale(-1 1)' : undefined}>
          <path d="M108 95 Q120 80 139 100 Q122 110 108 95Z" fill={mask ? '#f6f0c8' : '#fffdf8'} />
          <ellipse cx="124" cy="96" rx="8" ry="8.500" fill="#7ba428" />
          <ellipse cx="124" cy="96" rx="3.200" ry="7" fill={INK} />
          <path d="M139 101 Q120 78 105 91 L98 84" stroke={mask ? INK_LIGHT : INK} strokeWidth="5" />
        </g>
      ))}
      <circle cx="127" cy="92" r="2.400" fill="#fff" />
      <circle cx="179" cy="92" r="2.400" fill="#fff" />
      <path d="M141 112 H159 Q157 122 150 123 Q143 122 141 112Z" fill="#b8564a" />
      {happy ? (
        <>
          <path d="M132 128 Q150 136 168 128 Q164 145 150 145 Q136 145 132 128Z" fill="#6d1f1b" />
          <path d="M138 131 L141 138 L144 132 M156 132 L159 138 L162 131" fill="#fff" />
        </>
      ) : (
        <path d="M150 123 V129 Q140 138 131 129 M150 129 Q162 140 173 125" stroke={SPOT} strokeWidth="4" />
      )}
      <path d="M130 122 h.1 M126 129 h.1 M170 122 h.1 M174 129 h.1" stroke={SPOT} strokeWidth="4" />
    </g>
  );
}

/** Triana, die Iberische Luchsin mit dem großen Plan. Selbst gezeichnet, in Lederjacke und rotem Halstuch. */
export function TrianaFigure({ pose, mask = false }: { pose: TrianaPose; mask?: boolean }) {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="160" cy="433" rx="84" ry="10" fill="var(--az-shadow)" />
      {/* kurzer Schwanz mit schwarzer Spitze */}
      <path d="M200 306 C222 302 236 310 244 326" stroke={FUR} strokeWidth="22" fill="none" />
      <path d="M238 314 L246 330" stroke={INK} strokeWidth="24" fill="none" />
      {/* Beine und Stiefel */}
      <path d="M116 298 H204 C214 326 208 366 202 408 H170 L160 334 L150 408 H118 C112 366 106 326 116 298Z" fill={INK} />
      <path d="M160 334 V312 M126 330 Q121 356 126 384 M194 330 Q199 356 194 384" stroke={INK_LIGHT} strokeWidth="4" fill="none" />
      {[134, 186].map((x) => (
        <path key={x} d={`M${x - 17} 378 H${x + 17} L${x + 19} 414 Q${x + 26} 422 ${x + 25} 433 H${x - 25} Q${x - 26} 422 ${x - 19} 414Z`} fill="#7d3a22" stroke="#5a2715" strokeWidth="2.500" />
      ))}
      {/* Hals */}
      <path d="M134 146 H186 L194 190 H126Z" fill={FUR_DARK} />
      {/* Arm mit Plan oder Diamant */}
      {pose === 'cheer' ? (
        <>
          <path d="M214 206 L262 188 L268 134" stroke={JACKET} strokeWidth="32" fill="none" />
          <path d="M268 146 V136" stroke={JACKET_DARK} strokeWidth="34" fill="none" strokeLinecap="butt" />
          <g transform="translate(268 112)">
            <Paw coat={COAT} open />
          </g>
          <Diamond x={268} y={62} k={1.15} />
        </>
      ) : (
        <>
          <g transform="translate(272 172) rotate(16)">
            <Plan />
          </g>
          <path d="M214 206 L258 246 L270 196" stroke={JACKET} strokeWidth="32" fill="none" />
          <path d="M267 208 L269 199" stroke={JACKET_DARK} strokeWidth="34" fill="none" strokeLinecap="butt" />
          <g transform="translate(272 176) rotate(20) scale(0.95)">
            <Paw coat={COAT} />
          </g>
        </>
      )}
      <path d="M106 206 L58 250 L104 288" stroke={JACKET} strokeWidth="32" fill="none" />
      {/* Oberkörper: schwarzer Rolli, offene Jacke, Gürtel */}
      <path d="M160 180 C190 180 218 184 226 206 C226 240 204 268 206 306 H114 C116 268 94 240 94 206 C102 184 130 180 160 180Z" fill={INK} />
      <path d="M136 184 C112 184 98 192 93 206 C92 240 114 264 110 312 L138 316 C142 274 134 226 136 184Z M184 184 C208 184 222 192 227 206 C228 240 206 264 210 312 L182 316 C178 274 186 226 184 184Z" fill={JACKET} />
      <path d="M136 186 C134 226 142 274 138 314 M184 186 C186 226 178 274 182 314" stroke={JACKET_DARK} strokeWidth="4" fill="none" />
      <path d="M136 184 L112 192 L126 224 L139 216Z M184 184 L208 192 L194 224 L181 216Z" fill={JACKET_DARK} />
      <path d="M138 300 H182" stroke="#7d3a22" strokeWidth="13" strokeLinecap="butt" />
      <rect x="150" y="291" width="20" height="18" rx="4" fill={GOLD} />
      <path d="M94 282 L104 290" stroke={JACKET_DARK} strokeWidth="32" fill="none" strokeLinecap="butt" />
      <g transform="translate(114 298) rotate(112) scale(0.9)">
        <Paw coat={COAT} />
      </g>
      {/* Halstuch */}
      <path d="M118 166 Q160 192 202 166 L208 184 Q186 200 172 202 L160 228 L148 202 Q134 200 112 184Z" fill={RED} />
      <path d="M112 182 Q160 206 208 182" stroke="#962213" strokeWidth="2.500" fill="none" />
      <g transform="translate(10 20)">
        <Head mask={mask} happy={pose === 'cheer'} />
      </g>
    </g>
  );
}

/** Kopf für kleine Stellen */
export function TrianaHead() {
  return (
    <svg className="carlos-head" viewBox="66 -18 168 184" aria-hidden>
      <Head mask={false} happy={false} />
    </svg>
  );
}
