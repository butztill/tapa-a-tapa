import type { ReactNode } from 'react';

/** Die Pets der Sammlung, alle selbst gezeichnet auf 120 × 120 */

const INK = '#33211a';
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Das gemeinsame Gesicht: Knopfaugen, Lächeln, rote Backen. `g` = halber Augenabstand */
function Face({ x = 60, y, g = 10, s = 1, eye = INK, ink = INK, mouth = true }: { x?: number; y: number; g?: number; s?: number; eye?: string; ink?: string; mouth?: boolean }) {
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

/** Sitzender Körper für Vierbeiner, der Kopf kommt darüber */
function Sitting({ fur, belly, feet, children }: { fur: string; belly: string; feet: string; children: ReactNode }) {
  return (
    <>
      <ellipse cx="60" cy="87" rx="25" ry="22" fill={fur} />
      <ellipse cx="60" cy="92" rx="15" ry="15" fill={belly} />
      <ellipse cx="45" cy="106" rx="10" ry="5.5" fill={feet} />
      <ellipse cx="75" cy="106" rx="10" ry="5.5" fill={feet} />
      {children}
    </>
  );
}

/** Rundbogen als Öffnung: Mitte x, Oberkante y, halbe Breite w, Unterkante b */
const arch = (x: number, y: number, w: number, b: number) => `M${x - w} ${b}V${y + w}A${w} ${w} 0 0 1 ${x + w} ${y + w}V${b}Z`;

const ART: Record<string, ReactNode> = {
  // ---------- Tiere ----------
  lagartija: (
    <g strokeLinecap="round" fill="none">
      <path d="M56 78 C54 98 40 104 26 98 C16 93 18 82 27 83" stroke="#6d9a2f" strokeWidth="8" />
      <path d="M50 56 L34 48 L30 38 M76 54 L92 60 L98 52 M48 78 L32 74 L25 64 M68 80 L84 86 L88 97" stroke="#6d9a2f" strokeWidth="7" />
      <path d="M57 80 C54 68 66 62 63 44" stroke="#86b83c" strokeWidth="25" />
      <path d="M57 82 C54 68 66 62 63 50" stroke="#c9dd6e" strokeWidth="5" strokeDasharray="1 9" />
      <path d="M62 10 C80 10 86 26 82 38 C78 50 48 50 43 38 C39 26 46 10 62 10Z" fill="#86b83c" />
      <Face x={62} y={29} g={11} />
    </g>
  ),
  gaviota: (
    <g>
      <path d="M50 92 V106 M70 92 V106 M43 107 H54 M65 107 H76" stroke="#ee9a1c" strokeWidth="4.5" strokeLinecap="round" />
      <ellipse cx="60" cy="72" rx="29" ry="25" fill="#fff" />
      <path d="M33 58 C18 66 14 84 20 96 C34 94 42 82 42 66Z M87 58 C102 66 106 84 100 96 C86 94 78 82 78 66Z" fill="#a9b7c4" />
      <path d="M16 82 C15 89 17 93 20 96 C26 95 30 93 33 90Z M104 82 C105 89 103 93 100 96 C94 95 90 93 87 90Z" fill="#3c454f" />
      <circle cx="60" cy="38" r="24" fill="#fff" />
      <Face y={34} g={12} mouth={false} />
      <path d="M50 42 Q60 36 70 42 L62 56 Q60 58 58 56Z" fill="#f6b51e" />
      <circle cx="61" cy="51" r="2.6" fill="#d8402a" />
    </g>
  ),
  cabra: (
    <Sitting fur="#e9dcc8" belly="#fff8ec" feet="#5a463b">
      <path d="M46 26 C42 8 28 6 20 14 C30 14 34 22 36 34Z M74 26 C78 8 92 6 100 14 C90 14 86 22 84 34Z" fill="#8b7355" />
      <path d="M38 40 L14 42 Q20 56 38 52Z M82 40 L106 42 Q100 56 82 52Z" fill="#d9c5a8" />
      <path d="M36 38 C36 18 84 18 84 38 C84 52 78 72 60 72 C42 72 36 52 36 38Z" fill="#e9dcc8" />
      <path d="M53 70 L60 88 L67 70Z" fill="#cbb594" />
      <path d="M52 22 L60 36 L68 22Z" fill="#b08d66" />
      <ellipse cx="60" cy="62" rx="14" ry="10" fill="#fff8ec" />
      <path d="M55 58 L57 60 M65 58 L63 60" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M54 65 Q60 70 66 65" stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none" />
      <Face y={44} g={14} mouth={false} />
    </Sitting>
  ),
  cerdo: (
    <Sitting fur="#5d4c4a" belly="#75615e" feet="#2c2220">
      <path d="M36 32 C22 14 14 28 22 46 Q32 48 40 42Z M84 32 C98 14 106 28 98 46 Q88 48 80 42Z" fill="#463837" />
      <ellipse cx="60" cy="47" rx="30" ry="27" fill="#5d4c4a" />
      <Face y={42} g={15} eye="#fff" mouth={false} />
      <ellipse cx="60" cy="57" rx="13" ry="9.5" fill="#d79a92" />
      <ellipse cx="55" cy="57" rx="2.4" ry="3.6" fill="#6b3a38" />
      <ellipse cx="65" cy="57" rx="2.4" ry="3.6" fill="#6b3a38" />
      <path d="M50 69 Q60 75 70 69" stroke="#2c2220" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <g transform="translate(97 98)">
        <path d="M-8 -4 C-8 10 -2 13 0 15 C2 13 8 10 8 -4Z" fill="#c98f3e" />
        <path d="M-10 -3 C-10 -13 10 -13 10 -3Z" fill="#7a5a2c" />
        <path d="M0 -10 V-15" stroke="#7a5a2c" strokeWidth="3" strokeLinecap="round" />
      </g>
    </Sitting>
  ),
  ciguena: (
    <g>
      <path d="M52 78 V97 M64 78 V97" stroke="#d8402a" strokeWidth="4" strokeLinecap="round" />
      <path d="M26 96 H92 L84 110 H34Z" fill="#8a6237" />
      <path d="M22 97 L48 102 L74 95 L97 101 M28 105 L56 98 L88 107" stroke="#6a4824" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M70 66 C84 58 74 44 74 32" stroke="#fff" strokeWidth="15" strokeLinecap="round" fill="none" />
      <ellipse cx="56" cy="66" rx="28" ry="18" fill="#fff" transform="rotate(-8 56 66)" />
      <path d="M12 74 C24 56 44 56 62 66 C48 84 28 84 12 74Z" fill="#2f353c" />
      <path d="M26 65 C38 58 50 59 62 66 C52 70 38 70 26 65Z" fill="#eef1f4" />
      <circle cx="74" cy="27" r="16" fill="#fff" />
      <path d="M85 27 L116 42 L83 38Z" fill="#e2502f" />
      <Face x={75} y={24} g={7} mouth={false} s={0.85} />
    </g>
  ),
  burro: (
    <Sitting fur="#8f8d92" belly="#dcd8d4" feet="#4a474c">
      <path d="M45 30 C30 24 24 6 32 2 C44 4 52 16 53 28Z M75 30 C90 24 96 6 88 2 C76 4 68 16 67 28Z" fill="#8f8d92" />
      <path d="M44 25 C36 19 32 10 34 7 C41 10 47 18 49 26Z M76 25 C84 19 88 10 86 7 C79 10 73 18 71 26Z" fill="#e3b9b0" />
      <path d="M36 42 C36 20 84 20 84 42 C84 54 80 76 60 76 C40 76 36 54 36 42Z" fill="#8f8d92" />
      <path d="M52 18 C56 26 64 26 68 18 L65 34 Q60 38 55 34Z" fill="#4a474c" />
      <ellipse cx="60" cy="65" rx="18" ry="12" fill="#eeeae4" />
      <ellipse cx="54" cy="61" rx="2.2" ry="3" fill="#4a474c" />
      <ellipse cx="66" cy="61" rx="2.2" ry="3" fill="#4a474c" />
      <path d="M53 69 Q60 74 67 69" stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <Face y={45} g={14} mouth={false} />
    </Sitting>
  ),
  flamenco: (
    <g>
      <path d="M56 78 V108 M56 108 H68 M66 78 L78 92 L62 94" stroke="#d9587a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M78 64 C100 54 60 42 74 26" stroke="#f58aa6" strokeWidth="12" strokeLinecap="round" fill="none" />
      <path d="M18 60 C28 44 60 42 82 58 C86 74 70 84 54 82 C36 80 26 72 18 60Z" fill="#f58aa6" />
      <path d="M18 60 C32 54 52 56 66 66 C52 78 32 74 18 60Z" fill="#e4688b" />
      <path d="M18 60 L10 54 L14 64 L8 68 L24 68Z" fill="#c94a70" />
      <circle cx="74" cy="25" r="16" fill="#f58aa6" />
      <path d="M86 22 C100 22 104 32 97 44 C94 38 90 36 83 35Z" fill="#fff3e2" />
      <path d="M100 30 C102 35 100 40 97 44 C95 40 93 38 91 37Z" fill={INK} />
      <Face x={73} y={23} g={7} s={0.85} mouth={false} />
    </g>
  ),
  camaleon: (
    <g>
      <path d="M4 92 C36 84 80 98 116 86" stroke="#8a6237" strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M98 84 l8 -12 q8 6 -2 13Z" fill="#6d9a2f" />
      <path d="M30 66 C10 66 8 88 22 90 C34 90 34 76 25 77" stroke="#3f9c6d" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M44 74 V88 M66 76 V90" stroke="#2f7d55" strokeWidth="8" strokeLinecap="round" />
      <path d="M22 66 C26 38 58 32 74 44 L82 68 C70 84 36 84 22 66Z" fill="#4fb37f" />
      <path d="M36 52 L42 74 M50 45 L54 78 M64 44 L66 76" stroke="#f1c24b" strokeWidth="5" strokeLinecap="round" />
      <path d="M66 40 C68 20 82 10 92 14 C104 22 110 40 108 54 C104 68 80 72 70 62Z" fill="#4fb37f" />
      <path d="M72 40 C74 24 84 14 92 14 L82 40Z" fill="#2f7d55" />
      <circle cx="90" cy="38" r="12" fill="#a6dcae" />
      <circle cx="92" cy="38" r="6" fill={INK} />
      <circle cx="94" cy="36" r="2" fill="#fff" />
      <path d="M84 60 Q98 62 106 52" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <ellipse cx="81" cy="54" rx="4" ry="2.4" fill="#f2788f" opacity="0.6" />
    </g>
  ),
  oso: (
    <Sitting fur="#80532f" belly="#a8774c" feet="#5c3a1f">
      <circle cx="35" cy="25" r="11" fill="#80532f" />
      <circle cx="85" cy="25" r="11" fill="#80532f" />
      <circle cx="35" cy="25" r="5.5" fill="#c4966a" />
      <circle cx="85" cy="25" r="5.5" fill="#c4966a" />
      <ellipse cx="60" cy="45" rx="33" ry="29" fill="#80532f" />
      <ellipse cx="60" cy="56" rx="15" ry="11.5" fill="#dcb68c" />
      <path d="M53 50 Q60 46 67 50 Q66 57 60 57 Q54 57 53 50Z" fill={INK} />
      <path d="M60 57 V60 M53 60 Q57 65 60 60 Q63 65 67 60" stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none" />
      <Face y={41} g={15} mouth={false} />
    </Sitting>
  ),
  perro: (
    <Sitting fur="#7b4a2c" belly="#f5e6d2" feet="#f5e6d2">
      {[[38, 78], [82, 78], [36, 90], [84, 90]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="8" fill="#7b4a2c" />)}
      <circle cx="60" cy="44" r="27" fill="#8f5836" />
      {[[34, 28], [44, 18], [57, 13], [71, 16], [83, 25], [28, 42], [26, 55], [30, 67], [92, 42], [94, 55], [90, 67]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="11" fill="#7b4a2c" />
          <path d={`M${x - 5} ${y + 1} a5 5 0 1 1 6 4`} stroke="#a26b45" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </g>
      ))}
      <ellipse cx="60" cy="57" rx="16" ry="11" fill="#f5e6d2" />
      <path d="M56 63 H65 V69 A4.5 4.5 0 0 1 56 69Z" fill="#ee7285" />
      <path d="M50 60 Q56 66 60 61 Q64 66 70 60" stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <ellipse cx="60" cy="52" rx="6" ry="4.4" fill={INK} />
      <Face y={41} g={13} mouth={false} />
    </Sitting>
  ),
  lobo: (
    <Sitting fur="#7d7468" belly="#e8dfd0" feet="#4d463e">
      <path d="M86 94 C108 98 112 78 102 68 C104 82 92 80 82 84Z" fill="#5d554b" />
      <path d="M34 36 L30 4 L54 22Z M86 36 L90 4 L66 22Z" fill="#5d554b" />
      <path d="M38 28 L35 13 L47 23Z M82 28 L85 13 L73 23Z" fill="#d9a88f" />
      <path d="M60 16 C82 16 90 32 90 42 L100 56 L88 58 L86 66 L60 76 L34 66 L32 58 L20 56 L30 42 C30 32 38 16 60 16Z" fill="#7d7468" />
      <path d="M60 46 C70 40 84 48 88 58 L86 66 L60 76 L34 66 L32 58 C36 48 50 40 60 46Z" fill="#f3ebdd" />
      <path d="M60 18 L66 40 L60 50 L54 40Z" fill="#5d554b" />
      <path d="M53 55 Q60 51 67 55 Q65 62 60 62 Q55 62 53 55Z" fill={INK} />
      <path d="M52 65 Q57 69 60 64 Q63 69 68 65" stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none" />
      <Face y={42} g={15} eye="#f6c343" mouth={false} />
    </Sitting>
  ),
  lince: (
    <Sitting fur="#d09a55" belly="#fff3e0" feet="#fff3e0">
      {[[40, 80], [46, 74], [38, 92], [80, 80], [74, 74], [82, 92]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.8" fill="#5b3b1e" />)}
      <path d="M36 36 L28 8 L54 24Z M84 36 L92 8 L66 24Z" fill="#d09a55" />
      <path d="M31 19 L25 -1 L41 16Z M89 19 L95 -1 L79 16Z" fill={INK} />
      <path d="M39 29 L36 19 L48 25Z M81 29 L84 19 L72 25Z" fill="#fff3e0" />
      <path d="M60 18 C82 18 90 34 90 46 C92 56 98 62 96 76 C86 76 78 70 72 70 H48 C42 70 34 76 24 76 C22 62 28 56 30 46 C30 34 38 18 60 18Z" fill="#d09a55" />
      <path d="M33 54 C38 62 44 66 48 66 L44 71 C38 71 32 76 24 76 C23 67 27 60 33 54Z M87 54 C82 62 76 66 72 66 L76 71 C82 71 88 76 96 76 C97 67 93 60 87 54Z" fill="#fff3e0" />
      <path d="M30 70 L38 62 M90 70 L82 62" stroke="#5b3b1e" strokeWidth="3" strokeLinecap="round" />
      <path d="M52 22 V31 M60 20 V32 M68 22 V31" stroke="#5b3b1e" strokeWidth="3.4" strokeLinecap="round" />
      <ellipse cx="60" cy="59" rx="14" ry="10" fill="#fff3e0" />
      <path d="M55 53 H65 L60 59Z" fill="#c4615c" />
      <path d="M53 62 Q57 66 60 60 Q63 66 67 62" stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none" />
      <Face y={44} g={14} eye="#a9cf52" mouth={false} s={1.1} />
    </Sitting>
  ),

  // ---------- Essen und Trinken ----------
  tortilla: (
    <g>
      <ellipse cx="60" cy="98" rx="54" ry="11" fill="#fffdf8" stroke="#1d4e89" strokeWidth="2.5" />
      <path d="M14 56 V80 C14 104 106 104 106 80 V56Z" fill="#f3c24a" />
      <ellipse cx="60" cy="54" rx="46" ry="19" fill="#d9902c" />
      <ellipse cx="60" cy="52" rx="42" ry="16" fill="#eba93a" />
      <g fill="#c4761d" opacity="0.75">
        <ellipse cx="40" cy="48" rx="9" ry="4" />
        <ellipse cx="70" cy="44" rx="11" ry="3.6" />
        <ellipse cx="64" cy="58" rx="12" ry="4" />
        <ellipse cx="88" cy="54" rx="6" ry="3" />
      </g>
      <g fill="#fbe39a">
        <ellipse cx="26" cy="86" rx="6" ry="3" />
        <ellipse cx="94" cy="84" rx="6" ry="3" />
        <ellipse cx="60" cy="95" rx="7" ry="2" />
      </g>
      <Face y={80} g={14} s={1.1} />
    </g>
  ),
  gazpacho: (
    <g>
      <path d="M42 104 H78 L82 110 H38Z" fill="#8f3f20" />
      <path d="M12 50 C12 86 36 106 60 106 C84 106 108 86 108 50Z" fill="#c4633a" />
      <path d="M13 58 C40 74 80 74 107 58" stroke="#fbe6cf" strokeWidth="4" strokeDasharray="7 6" fill="none" />
      <ellipse cx="60" cy="50" rx="48" ry="16" fill="#a54d29" />
      <ellipse cx="60" cy="50" rx="42" ry="12" fill="#e8502f" />
      <g>
        <rect x="38" y="42" width="9" height="8" rx="2" fill="#7fb342" transform="rotate(14 42 46)" />
        <rect x="56" y="46" width="9" height="8" rx="2" fill="#fbe6b0" transform="rotate(-12 60 50)" />
        <rect x="72" y="41" width="9" height="8" rx="2" fill="#7fb342" transform="rotate(22 76 45)" />
        <rect x="50" y="38" width="7" height="6" rx="2" fill="#fff" />
        <path d="M68 40 C70 24 82 18 90 20 C90 32 80 40 68 40Z" fill="#4d8f3a" />
      </g>
      <Face y={81} g={13} s={1.1} />
    </g>
  ),
  churros: (
    <g>
      {[[38, 10, -12], [58, 4, 3], [76, 12, 16]].map(([x, y, r]) => (
        <g key={x} transform={`rotate(${r} ${x} 60)`}>
          <rect x={x - 8} y={y} width="16" height="64" rx="8" fill="#d28a35" />
          <path d={`M${x - 3} ${y + 6} V60 M${x + 3} ${y + 6} V60`} stroke="#a9651d" strokeWidth="2.4" strokeLinecap="round" />
          <path d={`M${x - 5} ${y + 12} h1 M${x + 5} ${y + 20} h1 M${x} ${y + 28} h1`} stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      ))}
      <path d="M92 66 C116 62 114 94 88 92" stroke="#fffdf8" strokeWidth="8" fill="none" />
      <path d="M22 56 H98 L92 96 C90 106 82 109 74 109 H46 C38 109 30 106 28 96Z" fill="#fffdf8" />
      <path d="M22 56 H98 L97 64 C90 64 90 76 84 76 C78 76 80 66 72 66 C64 66 66 72 60 72 C53 72 54 64 46 64 C38 64 40 70 34 70 C27 70 30 62 23 62Z" fill="#5a2f1c" />
      <Face y={86} g={13} s={1.1} />
    </g>
  ),
  pan: (
    <g>
      <path d="M16 46 C10 24 34 14 60 14 C86 14 110 24 104 46 C102 54 98 56 98 60 V94 C98 104 92 108 84 108 H36 C28 108 22 104 22 94 V60 C22 56 18 54 16 46Z" fill="#b8742f" />
      <path d="M23 44 C20 28 40 21 60 21 C80 21 100 28 97 44 C95 50 91 54 91 58 V92 C91 98 88 101 82 101 H38 C32 101 29 98 29 92 V58 C29 54 25 50 23 44Z" fill="#f4d9a4" />
      <path d="M32 44 C30 32 46 30 58 32 C74 26 92 34 87 48 C83 58 87 72 83 84 C79 96 58 92 48 94 C34 94 35 80 37 70 C39 60 34 54 32 44Z" fill="#e2523a" />
      <g fill="#fbd7a0">
        <ellipse cx="46" cy="42" rx="2" ry="3.4" />
        <ellipse cx="72" cy="40" rx="2" ry="3.4" transform="rotate(30 72 40)" />
        <ellipse cx="48" cy="84" rx="2" ry="3.4" transform="rotate(-30 48 84)" />
        <ellipse cx="76" cy="82" rx="2" ry="3.4" />
      </g>
      <path d="M56 40 Q64 36 62 46 M74 72 q6 2 2 6" stroke="#f1c232" strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <Face y={59} g={13} s={1.15} />
    </g>
  ),
  croqueta: (
    <g>
      <ellipse cx="60" cy="100" rx="52" ry="10" fill="#fffdf8" stroke="#1d4e89" strokeWidth="2.5" />
      <rect x="42" y="16" width="62" height="42" rx="21" fill="#c07a2a" transform="rotate(16 73 37)" />
      <g fill="#eebd6a">{[[62, 26], [76, 28], [90, 38], [84, 48]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.4" />)}</g>
      <rect x="14" y="46" width="88" height="54" rx="27" fill="#d9943a" />
      <path d="M26 58 Q34 51 48 51" stroke="#f3c983" strokeWidth="5" strokeLinecap="round" fill="none" />
      <g fill="#b06b1f">{[[24, 72], [32, 86], [46, 93], [62, 54], [74, 92], [88, 84], [94, 70], [82, 58]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.4" />)}</g>
      <g fill="#f3c983">{[[28, 78], [40, 88], [54, 58], [90, 76], [84, 66], [70, 52]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" />)}</g>
      <Face x={58} y={71} g={14} s={1.15} />
    </g>
  ),
  sangria: (
    <g>
      <path d="M88 44 C116 40 114 84 86 82" stroke="#cfe3ec" strokeWidth="8" fill="none" />
      <path d="M26 24 L16 18 L32 16 H90 L94 98 C94 106 88 110 80 110 H36 C28 110 24 106 24 98Z" fill="#dcecf3" />
      <path d="M29 42 H90 L92 96 C92 102 88 106 80 106 H36 C30 106 27 102 27 96Z" fill="#a51e3a" />
      <path d="M29 42 H90 L90.4 52 Q60 60 28.6 52Z" fill="#c93752" />
      <path d="M58 4 L48 60" stroke="#8a6237" strokeWidth="5" strokeLinecap="round" />
      <g transform="translate(74 38)">
        <circle r="15" fill="#f08a1d" />
        <circle r="12" fill="#ffc766" />
        <path d="M0 -11 V11 M-9.5 -5.5 L9.5 5.5 M9.5 -5.5 L-9.5 5.5" stroke="#f08a1d" strokeWidth="2" />
      </g>
      <rect x="33" y="36" width="14" height="14" rx="3" fill="#fff" opacity="0.75" transform="rotate(-14 40 43)" />
      <Face x={58} y={76} g={13} s={1.15} ink="#2a0a12" />
    </g>
  ),
  jamon: (
    <g>
      <path d="M12 102 H108 V110 H12Z" fill="#8a6237" />
      <path d="M92 102 V34 M28 102 V80" stroke="#8a6237" strokeWidth="7" strokeLinecap="round" />
      <path d="M100 12 L110 18 L104 30 L94 26Z" fill="#2f2320" />
      <path d="M100 24 C86 26 78 34 62 36 C34 38 10 56 14 78 C18 98 50 96 68 82 C82 70 88 50 104 32Z" fill="#c88a3c" />
      <path d="M62 36 C34 38 10 56 14 78 C18 98 50 96 68 82 C78 72 78 38 62 36Z" fill="#fbe3cf" />
      <path d="M58 43 C38 45 18 60 21 76 C25 90 48 88 62 77 C70 69 70 44 58 43Z" fill="#b8343a" />
      <path d="M52 48 Q38 52 30 64 M62 56 Q58 48 52 50 M30 80 Q42 86 56 76" stroke="#f0a9a0" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <Face x={45} y={64} g={10} />
    </g>
  ),
  horchata: (
    <g>
      <path d="M72 2 L62 34" stroke="#d8402a" strokeWidth="6" strokeLinecap="round" />
      <g transform="rotate(12 92 70)">
        <rect x="84" y="26" width="18" height="80" rx="9" fill="#d8953c" />
        <path d="M89 34 V94" stroke="#fff3dc" strokeWidth="4" strokeLinecap="round" />
      </g>
      <path d="M20 24 H84 L77 102 C76 108 72 110 66 110 H38 C32 110 28 108 27 102Z" fill="#dcecf3" />
      <path d="M23.5 36 H80.5 L75 99 C74 104 71 106 65 106 H39 C33 106 30 104 29.4 99Z" fill="#fdf4e1" />
      <ellipse cx="52" cy="36" rx="28.5" ry="6" fill="#fffdf6" />
      <path d="M29 48 L32 88" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <g fill="#a97a43">
        <ellipse cx="14" cy="102" rx="8" ry="6" />
        <ellipse cx="22" cy="107" rx="8" ry="5" fill="#c1935a" />
      </g>
      <Face x={52} y={66} g={12} s={1.1} />
    </g>
  ),
  crema: (
    <g>
      <path d="M10 56 L18 92 C22 106 98 106 102 92 L110 56Z" fill="#b85c33" />
      {range(9).map((i) => <path key={i} d={`M${20 + i * 10} ${72 - Math.abs(4 - i)} V${97 + Math.min(4, 4 - Math.abs(4 - i))}`} stroke="#96441f" strokeWidth="3" strokeLinecap="round" />)}
      <ellipse cx="60" cy="54" rx="52" ry="26" fill="#d17a4d" />
      <ellipse cx="60" cy="53" rx="46" ry="21.5" fill="#f7d98a" />
      <path d="M18 52 C20 36 44 32 62 32 C86 32 104 42 102 54 C98 68 78 73 60 73 C36 73 17 66 18 52Z" fill="#c87a1f" />
      <path d="M28 46 C36 38 48 37 56 38 M90 46 L78 50 L82 58 M34 62 L44 60" stroke="#f3b557" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M82 40 L112 10" stroke="#c9d1d8" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="82" cy="41" rx="9" ry="6" fill="#dfe5ea" transform="rotate(-45 82 41)" />
      <Face x={58} y={52} g={13} s={1.05} />
    </g>
  ),
  pulpo: (
    <g>
      <ellipse cx="60" cy="96" rx="54" ry="14" fill="#a87338" />
      <ellipse cx="60" cy="93" rx="50" ry="11" fill="#d3a05c" />
      <path d="M36 66 C30 84 14 76 14 90 M44 72 C44 92 28 88 30 100 M56 74 C58 92 50 96 52 103 M68 74 C68 90 78 94 74 103 M78 70 C80 88 94 86 92 98 M84 64 C92 80 106 74 106 88" stroke="#b0405a" strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M60 10 C86 10 94 32 90 52 C88 68 82 78 60 78 C38 78 32 68 30 52 C26 32 34 10 60 10Z" fill="#c9506b" />
      <path d="M42 26 Q48 18 58 17" stroke="#eb91a2" strokeWidth="5" strokeLinecap="round" fill="none" />
      <g fill="#e8502f">{[[72, 22], [80, 32], [66, 30], [40, 38], [76, 42]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.4" />)}</g>
      <g fill="#fff">{[[64, 22], [74, 28], [36, 46], [84, 46]].map(([x, y]) => <rect key={x} x={x} y={y} width="3.4" height="3.4" rx="0.8" />)}</g>
      <Face y={54} g={14} s={1.2} />
    </g>
  ),
  roscon: (
    <g>
      <ellipse cx="60" cy="74" rx="52" ry="36" fill="#a9651d" />
      <ellipse cx="60" cy="70" rx="52" ry="35" fill="#dc9a45" />
      <ellipse cx="60" cy="58" rx="19" ry="11" fill="#fff6e6" />
      <path d="M41 58 A19 11 0 0 1 79 58 A19 8 0 0 0 41 58Z" fill="#a9651d" />
      <path d="M22 48 Q36 38 50 37" stroke="#f3c983" strokeWidth="4" strokeLinecap="round" fill="none" />
      <g strokeLinecap="round" strokeWidth="8">
        <path d="M22 64 L25 72" stroke="#d8303a" />
        <path d="M30 90 L38 94" stroke="#4d9a3a" />
        <path d="M82 94 L90 90" stroke="#d8303a" />
        <path d="M98 64 L95 72" stroke="#f0a01d" />
        <path d="M92 46 L85 43" stroke="#4d9a3a" />
      </g>
      <g fill="#fff">{[[34, 60], [44, 96], [74, 98], [88, 62], [30, 78], [90, 80]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.2" />)}</g>
      <path d="M36 36 L30 8 L45 20 L60 2 L75 20 L90 8 L84 36 Q60 44 36 36Z" fill="#f6c21c" />
      <path d="M36 36 Q60 44 84 36 L85.4 29 Q60 37 34.6 29Z" fill="#dc9a12" />
      <circle cx="60" cy="24" r="4" fill="#d8303a" />
      <Face y={83} g={12} s={1.05} />
    </g>
  ),
  paella: (
    <g>
      <path d="M8 50 C-4 54 -4 72 8 74 M112 50 C124 54 124 72 112 74" stroke="#d8402a" strokeWidth="6" fill="none" transform="translate(6 0) scale(0.9 1)" />
      <circle cx="60" cy="62" r="50" fill="#2f353c" />
      <circle cx="60" cy="62" r="44" fill="#f2b632" />
      <g fill="#ffd979">{range(22).map((i) => <ellipse key={i} cx={60 + Math.cos(i * 2.4) * (10 + i * 1.45)} cy={62 + Math.sin(i * 2.4) * (10 + i * 1.45)} rx="3" ry="1.6" transform={`rotate(${i * 47} ${60 + Math.cos(i * 2.4) * (10 + i * 1.45)} ${62 + Math.sin(i * 2.4) * (10 + i * 1.45)})`} />)}</g>
      {[[35, 40, -45], [86, 84, 135]].map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${r})`} fill="none" strokeLinecap="round">
          <path d="M-9 7 A10 10 0 1 1 9 7" stroke="#ea6a40" strokeWidth="8" />
          <path d="M-9 7 A10 10 0 1 1 9 7" stroke="#ffc9a8" strokeWidth="3" strokeDasharray="0.1 6" />
          <path d="M9 7 L14 12 M9 7 L6 14" stroke="#c93d22" strokeWidth="4" />
        </g>
      ))}
      {[[85, 40, 30], [36, 88, 200]].map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d="M-13 0 C-8 -13 8 -13 13 0 C8 11 -8 11 -13 0Z" fill="#26303f" />
          <ellipse rx="8" ry="5" fill="#f28e3a" />
        </g>
      ))}
      <path d="M48 20 A14 14 0 0 0 74 20Z" fill="#ffe45c" stroke="#e8b90f" strokeWidth="3" />
      <g fill="#5a9e36">{[[24, 58], [98, 60], [62, 100], [52, 36], [70, 40], [54, 94]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.4" />)}</g>
      <path d="M22 70 L30 76 M94 70 L102 68 M66 90 L74 92" stroke="#d8303a" strokeWidth="5" strokeLinecap="round" />
      <Face y={61} g={14} s={1.25} />
    </g>
  ),

  // ---------- Sehenswürdigkeiten ----------
  molino: (
    <g>
      <path d="M4 110 C24 94 96 94 116 110Z" fill="#c9a659" />
      <path d="M38 48 H82 L88 104 H32Z" fill="#fffdf8" />
      <path d="M74 48 H82 L88 104 H78Z" fill="#e4dccb" />
      <path d="M32 100 L33 92 H87 L88 100 V104 H32Z" fill="#2b64a6" />
      <path d="M34 50 L60 20 L86 50Z" fill="#4a4c55" />
      <g transform="translate(0 -6) rotate(45 60 42)">
        {range(4).map((i) => (
          <g key={i} transform={`rotate(${i * 90} 60 42)`}>
            <path d="M60 42 V-2" stroke="#6a4824" strokeWidth="3.4" strokeLinecap="round" />
            <path d="M61 30 V0 H73 V30Z" fill="#fbeed4" stroke="#8a6237" strokeWidth="2" />
            <path d="M61 10 H73 M61 20 H73 M67 0 V30" stroke="#8a6237" strokeWidth="1.4" />
          </g>
        ))}
      </g>
      <circle cx="60" cy="36" r="5" fill="#6a4824" />
      <Face y={78} g={11} s={1.1} />
    </g>
  ),
  alcala: (
    <g>
      <path d="M4 104 H116 V110 H4Z" fill="#b5ac9c" />
      <path d="M8 50 H34 V24 H86 V50 H112 V104 H8Z" fill="#e6dccb" />
      <path d="M5 46 H115 V53 H5Z M31 22 H89 V29 H31Z" fill="#c9bca5" />
      <path d="M44 22 Q60 2 76 22Z" fill="#d6cab5" />
      <path d="M60 10 V2 M34 20 V10 M86 20 V10" stroke="#a89a82" strokeWidth="4" strokeLinecap="round" />
      <path d={`${arch(60, 66, 9, 104)} ${arch(38, 70, 7, 104)} ${arch(82, 70, 7, 104)}`} fill="#7fb0d8" />
      <path d="M13 72 H25 V104 H13Z M95 72 H107 V104 H95Z" fill="#7fb0d8" />
      <path d="M28.5 54 V104 M49 54 V104 M71 54 V104 M91.5 54 V104" stroke="#c9bca5" strokeWidth="3" />
      <Face y={40} g={12} />
    </g>
  ),
  casas: (
    <g>
      <path d="M0 110 V84 L14 74 L30 78 L44 70 L112 70 L104 84 L110 96 L100 110Z" fill="#b59a78" />
      <path d="M20 84 L24 104 M50 78 L46 106 M76 80 L82 104" stroke="#92785a" strokeWidth="4" strokeLinecap="round" />
      <path d="M18 34 H56 V78 H18Z" fill="#f2dcb3" />
      <path d="M52 20 H98 V74 H52Z" fill="#fbeed4" />
      <path d="M12 36 L37 22 L60 36Z" fill="#b4532c" />
      <path d="M46 23 L75 6 L104 23Z" fill="#c4633a" />
      <g fill="#7a4e27">
        <path d="M86 50 H114 V55 H86Z M86 68 H114 V73 H86Z" />
        <path d="M10 56 H26 V61 H10Z" />
      </g>
      <path d="M90 42 V50 M97 42 V50 M104 42 V50 M111 42 V50 M88 41 H113 M90 60 V68 M97 60 V68 M104 60 V68 M111 60 V68 M88 59 H113 M98 74 L110 72 M12 48 V56 M19 48 V56 M11 47 H24" stroke="#7a4e27" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M32 44 h10 v13 h-10Z M32 64 h10 v10 h-10Z" fill="#5b7fa6" />
      <Face x={74} y={42} g={10} s={1.05} />
    </g>
  ),
  acueducto: (
    <g>
      <path d="M0 106 H120 V110 H0Z" fill="#b9a06a" />
      <path d="M4 22 H116 V106 H4Z" fill="#cdb48c" />
      <path d="M2 18 H118 V26 H2Z M4 58 H116 V63 H4Z" fill="#a98f66" />
      <path d={range(4).map((i) => `${arch(18 + i * 28, 66, 9, 106)}${i === 1 || i === 2 ? '' : arch(18 + i * 28, 31, 8, 58)}`).join(' ')} fill="#8fc1e6" />
      <path d="M8 74 h4 M34 84 h-4 M60 72 h4 M60 92 h-4 M88 80 h4 M112 94 h-4 M36 30 h6 M82 32 h6 M34 52 h6 M80 52 h6 M6 40 h3" stroke="#a98f66" strokeWidth="3" strokeLinecap="round" />
      <Face y={40} g={13} s={1.1} />
    </g>
  ),
  giralda: (
    <g>
      <path d="M22 102 H98 V110 H22Z" fill="#b08a5a" />
      <path d="M36 44 H84 V104 H36Z" fill="#e2b877" />
      <path d="M76 44 H84 V104 H76Z" fill="#c99a57" />
      <path d="M33 40 H87 V47 H33Z" fill="#b98446" />
      <path d="M42 24 H78 V40 H42Z" fill="#eccb92" />
      <path d={`${arch(50, 27, 3.6, 40)} ${arch(60, 27, 3.6, 40)} ${arch(70, 27, 3.6, 40)}`} fill="#6b4a2b" />
      <path d="M40 20 H80 V25 H40Z M50 12 H70 V20 H50Z" fill="#b98446" />
      <path d="M52 12 Q60 2 68 12Z" fill="#dba653" />
      <path d="M60 6 V0 M56 2 H64" stroke="#7a5a2c" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M41 52 L46 57 L41 62 L46 67 L41 72 L46 77 L41 82 L46 87 L41 92 L46 97 M79 52 L74 57 L79 62 L74 67 L79 72 L74 77 L79 82 L74 87 L79 92 L74 97" stroke="#a9713a" strokeWidth="2" fill="none" />
      <path d={arch(60, 82, 6, 104)} fill="#6b4a2b" />
      <Face y={63} g={8.5} s={0.95} />
    </g>
  ),
  hercules: (
    <g>
      <path d="M0 96 Q15 88 30 96 T60 96 T90 96 T120 96 V110 H0Z" fill="#3a86c0" />
      <path d="M18 104 C26 86 94 86 102 104Z" fill="#6f9a45" />
      <path d="M62 14 L118 0 V26Z M58 14 L2 0 V26Z" fill="#ffe28a" opacity="0.75" />
      <path d="M38 38 H82 V94 H38Z" fill="#d8c5a2" />
      <path d="M38 80 L82 52 V60 L38 88Z" fill="#bfa87f" />
      <path d="M74 38 H82 V94 H74Z" fill="#bfa87f" />
      <path d="M46 24 H74 V38 H46Z" fill="#cbb58e" />
      <path d="M35 36 H85 V41 H35Z M44 21 H76 V26 H44Z" fill="#a98f66" />
      <path d="M52 8 H68 V21 H52Z" fill="#fff2b0" />
      <path d="M50 8 Q60 -2 70 8Z" fill="#a98f66" />
      <path d={arch(60, 78, 5.5, 94)} fill="#6b5638" />
      <Face y={56} g={10} />
    </g>
  ),
  mezquita: (
    <g>
      <path d="M6 14 H114 V60 H6Z" fill="#e9c98e" />
      {[33, 87].map((x) => (
        <g key={x} fill="none">
          <path d={`M${x - 20} 58 A20 20 0 0 1 ${x + 20} 58`} stroke="#fff3df" strokeWidth="13" />
          <path d={`M${x - 20} 58 A20 20 0 0 1 ${x + 20} 58`} stroke="#c23a26" strokeWidth="13" strokeDasharray="7 7" />
          <path d={`M${x - 13} 64 V58 A13 13 0 0 1 ${x + 13} 58 V64Z`} fill="#3d2a3d" />
        </g>
      ))}
      <path d="M20 58 H46 V104 H20Z M74 58 H100 V104 H74Z" fill="#3d2a3d" />
      {[13, 60, 107].map((x) => (
        <g key={x}>
          <path d={`M${x - 6} 66 H${x + 6} V102 H${x - 6}Z`} fill="#8f98a8" />
          <path d={`M${x - 9} 57 H${x + 9} L${x + 6} 67 H${x - 6}Z M${x - 8} 101 H${x + 8} V108 H${x - 8}Z`} fill="#f0dcae" />
        </g>
      ))}
      <path d="M4 10 H116 V17 H4Z" fill="#b98446" />
      <path d="M0 106 H120 V111 H0Z" fill="#caa56b" />
      <g>
        <path d="M44 66 Q60 58 76 66 V84 Q60 92 44 84Z" fill="#f0dcae" />
        <Face y={73} g={9} />
      </g>
    </g>
  ),
  drac: (
    <g>
      <path d="M30 96 C12 96 6 80 16 72 C24 66 32 74 26 80" stroke="#2a8fa8" strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M36 88 L24 104 M56 92 L50 108 M78 90 L86 106 M88 80 L104 92" stroke="#e8a317" strokeWidth="10" strokeLinecap="round" />
      <path d="M24 90 C24 62 52 50 74 56 L92 74 C84 100 44 106 24 90Z" fill="#36a7bd" />
      <g strokeWidth="1.6" stroke="#fffdf8">
        <path d="M34 78 L44 70 L50 80 L40 88Z" fill="#e8a317" />
        <path d="M50 80 L44 70 L56 64 L62 76Z" fill="#1d4e89" />
        <path d="M62 76 L56 64 L70 62 L76 74Z" fill="#e2602f" />
        <path d="M40 88 L50 80 L58 92 L46 97Z" fill="#7fb342" />
        <path d="M50 80 L62 76 L70 88 L58 92Z" fill="#f6d04d" />
        <path d="M62 76 L76 74 L80 86 L70 88Z" fill="#7a4fa0" />
      </g>
      <path d="M58 44 C54 22 72 12 86 14 C104 16 114 34 108 52 C102 68 78 72 66 62 C60 58 59 50 58 44Z" fill="#36a7bd" />
      <g strokeWidth="1.4" stroke="#fffdf8">
        <path d="M66 24 L76 16 L80 26 L70 32Z" fill="#f6d04d" />
        <path d="M80 26 L76 16 L90 14 L94 24Z" fill="#e2602f" />
        <path d="M94 24 L90 14 L104 24 L102 32Z" fill="#7fb342" />
      </g>
      <Face x={85} y={42} g={12} s={1.15} eye="#fff" />
    </g>
  ),
  oro: (
    <g>
      <path d="M0 98 Q15 91 30 98 T60 98 T90 98 T120 98 V110 H0Z" fill="#4f93b8" />
      <path d="M30 46 H90 V100 H30Z" fill="#e9c27c" />
      <path d="M30 46 H44 V100 H30Z M76 46 H90 V100 H76Z" fill="#d2a559" />
      <path d="M28 40 h8 v-6 h8 v6 h8 v-6 h8 v6 h8 v-6 h8 v6 h8 v-6 h8 v14 h-64Z" fill="#c4934a" />
      <path d="M44 20 H76 V38 H44Z" fill="#e9c27c" />
      <path d="M43 18 h6 v-5 h6 v5 h10 v-5 h6 v5 h6 v7 h-34Z" fill="#c4934a" />
      <path d="M53 13 V8 Q60 0 67 8 V13Z" fill="#f6c21c" />
      <path d={`${arch(52, 27, 3, 37)} ${arch(60, 27, 3, 37)} ${arch(68, 27, 3, 37)} ${arch(37, 56, 3, 68)} ${arch(83, 56, 3, 68)} ${arch(60, 84, 5, 100)}`} fill="#7a5429" />
      <Face y={64} g={11} s={1.1} />
    </g>
  ),
  alhambra: (
    <g>
      <path d="M0 62 L22 34 L38 50 L62 22 L88 48 L102 36 L120 58 V80 H0Z" fill="#b9cfe4" />
      <path d="M62 22 L72 32 L64 36 L58 32 L52 34Z M22 34 L28 40 L20 42 L15 42Z M102 36 L109 45 L98 44Z" fill="#fff" />
      <path d="M0 98 C30 84 90 84 120 98 V110 H0Z" fill="#5d8a3f" />
      <path d="M10 62 H110 V98 H10Z" fill="#d07a4d" />
      <path d="M36 38 H84 V98 H36Z" fill="#df8f60" />
      <path d="M8 60 v-7 h7 v5 h7 v-5 h7 v5 h7 v9 h-28Z M84 58 h7 v-5 h7 v5 h7 v-5 h7 v14 h-28Z M34 36 v-9 h8 v6 h8 v-6 h8 v6 h4 v-6 h8 v6 h8 v-6 h8 v14 h-52Z" fill="#b8623a" />
      <path d={`${arch(22, 74, 4, 88)} ${arch(98, 74, 4, 88)} ${arch(50, 76, 5, 96)} ${arch(70, 76, 5, 96)}`} fill="#5e2d1c" />
      <path d="M8 104 C0 90 4 72 8 66 C12 72 16 90 8 104Z M112 104 C104 90 108 72 112 66 C116 72 120 90 112 104Z M30 108 C24 98 27 86 30 82 C33 86 36 98 30 108Z M90 108 C84 98 87 86 90 82 C93 86 96 98 90 108Z" fill="#2f5f35" />
      <Face y={56} g={12} s={1.1} />
    </g>
  ),
  teide: (
    <g>
      <path d="M2 100 L44 28 Q60 20 76 28 L118 100Z" fill="#8a5a44" />
      <path d="M76 28 L118 100 H84 L70 60Z" fill="#6f4433" />
      <path d="M44 28 Q60 20 76 28 L88 49 L78 44 L72 54 L62 44 L52 56 L46 44 L32 49Z" fill="#fff" />
      <ellipse cx="60" cy="27" rx="15" ry="4.5" fill="#5b2d1f" />
      <path d="M54 22 C46 14 56 10 52 2 M66 22 C74 14 64 10 70 2" stroke="#c9d1d8" strokeWidth="5" strokeLinecap="round" fill="none" />
      <g fill="#fff">
        <ellipse cx="16" cy="102" rx="22" ry="10" />
        <ellipse cx="46" cy="106" rx="24" ry="8" />
        <ellipse cx="80" cy="105" rx="26" ry="9" />
        <ellipse cx="108" cy="101" rx="18" ry="10" />
      </g>
      <Face y={72} g={15} s={1.25} />
    </g>
  ),
  sagrada: (
    <g>
      <path d="M8 104 H112 V110 H8Z" fill="#a98f66" />
      {[[22, 26, 8], [98, 26, 8], [41, 10, 9], [79, 10, 9]].map(([x, y, w]) => (
        <g key={x}>
          <path d={`M${x - w} 104 C${x - w} 70 ${x - w + 2} 44 ${x} ${y + 4} C${x + w - 2} 44 ${x + w} 70 ${x + w} 104Z`} fill={y === 10 ? '#d8b98a' : '#c7a573'} />
          <path d={`M${x} ${y + 18} V${y + 24} M${x} ${y + 30} V${y + 37} M${x} ${y + 43} V${y + 50}`} stroke="#7d5f39" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx={x} cy={y + 2} r="4" fill="#e2502f" />
          <path d={`M${x - 5} ${y + 2} H${x + 5} M${x} ${y - 4} V${y + 7}`} stroke="#f6d04d" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ))}
      <path d="M50 104 C50 60 54 34 60 14 C66 34 70 60 70 104Z" fill="#e6cda2" />
      <path d="M60 14 V2 M54.5 6 H65.5" stroke="#f6c21c" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M24 104 V82 L60 50 L96 82 V104Z" fill="#f0dcb6" />
      <path d="M24 82 L60 50 L96 82" stroke="#b08a5a" strokeWidth="4" strokeLinejoin="round" fill="none" />
      <path d={`${arch(34, 90, 5, 104)} ${arch(86, 90, 5, 104)} ${arch(60, 91, 6, 104)}`} fill="#7d5f39" />
      <Face y={77} g={11} s={1.05} />
    </g>
  ),

  // ---------- Kultur ----------
  abanico: (
    <g transform="translate(8.4 10) scale(0.86)">
      {range(9).map((i) => {
        const a = ((-80 + i * 20 - 90) * Math.PI) / 180;
        const p = (r: number, d: number) => `${60 + Math.cos(a + d) * r} ${92 + Math.sin(a + d) * r}`;
        return (
          <g key={i}>
            <path d={`M60 92 L${p(36, -0.09)} L${p(36, 0.09)}Z`} fill="#7a4e27" />
            <path d={`M${p(32, -0.175)} L${p(80, -0.175)} L${p(84, 0)} L${p(80, 0.175)} L${p(32, 0.175)}Z`} fill={i % 2 ? '#c8321f' : '#df4a30'} />
            <path d={`M${p(79, -0.175)} L${p(84, 0)} L${p(79, 0.175)}`} stroke="#f6c21c" strokeWidth="3" strokeLinejoin="round" fill="none" />
            <circle cx={60 + Math.cos(a) * 69} cy={92 + Math.sin(a) * 69} r="3" fill="#fff3df" />
          </g>
        );
      })}
      <circle cx="60" cy="92" r="5" fill="#f6c21c" />
      <path d="M60 97 C56 104 64 106 60 114" stroke="#f6c21c" strokeWidth="3" strokeLinecap="round" fill="none" />
      <Face y={44} g={14} s={1.2} />
    </g>
  ),
  castanuelas: (
    <g>
      <path d="M36 34 C30 6 60 6 62 24 C64 6 96 8 86 40" stroke="#d8303a" strokeWidth="5" strokeLinecap="round" fill="none" />
      <g transform="rotate(14 84 72)">
        <path d="M70 38 H98 C99 46 112 56 112 74 C112 94 100 102 84 102 C68 102 56 94 56 74 C56 56 69 46 70 38Z" fill="#6b3a1c" />
        <circle cx="84" cy="76" r="15" fill="#532a12" />
      </g>
      <g transform="rotate(-10 42 72)">
        <path d="M28 36 H56 C57 44 74 54 74 76 C74 98 60 106 42 106 C24 106 10 98 10 76 C10 54 27 44 28 36Z" fill="#95552a" />
        <path d="M20 70 C21 62 26 58 31 55" stroke="#c98a56" strokeWidth="5" strokeLinecap="round" fill="none" />
        <circle cx="35" cy="43" r="3" fill="#532a12" />
        <circle cx="49" cy="43" r="3" fill="#532a12" />
        <Face x={42} y={76} g={13} s={1.15} />
      </g>
    </g>
  ),
  botijo: (
    <g>
      <path d="M42 34 C42 6 78 6 78 34" stroke="#c4683c" strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M22 44 L12 26 L26 22 L38 42Z" fill="#c4683c" />
      <ellipse cx="19" cy="24" rx="8" ry="4" fill="#8f4522" transform="rotate(-16 19 24)" />
      <path d="M84 40 L92 22 L98 25 L94 46Z" fill="#c4683c" />
      <path d="M60 28 C92 28 106 46 106 68 C106 90 88 104 78 106 H42 C32 104 14 90 14 68 C14 46 28 28 60 28Z" fill="#dd8250" />
      <path d="M40 104 H80 L84 110 H36Z" fill="#a9532b" />
      <path d="M24 54 C28 44 38 38 48 37" stroke="#f3b48c" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M20 90 Q28 84 34 90 T48 91 T62 91 T76 91 T90 90 T100 88" stroke="#fff0dc" strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <g fill="#7fc4ea">
        <path d="M104 18 C108 24 110 26 108 30 A4 4 0 0 1 101 29 C100 26 103 23 104 18Z" />
      </g>
      <Face y={65} g={15} s={1.2} />
    </g>
  ),
  azulejo: (
    <g>
      <rect x="10" y="14" width="100" height="96" rx="8" fill="#cbbfa9" />
      <rect x="10" y="10" width="100" height="96" rx="8" fill="#fffdf8" />
      <rect x="16" y="16" width="88" height="84" rx="4" fill="none" stroke="#1d4e89" strokeWidth="3.4" />
      <g fill="#2b64a6">
        <path d="M18 18 H48 A30 30 0 0 1 18 48Z M102 18 V48 A30 30 0 0 1 72 18Z M18 98 V68 A30 30 0 0 1 48 98Z M102 98 H72 A30 30 0 0 1 102 68Z" />
      </g>
      <g fill="#f3bd54">
        <path d="M18 18 H34 A16 16 0 0 1 18 34Z M102 18 V34 A16 16 0 0 1 86 18Z M18 98 V82 A16 16 0 0 1 34 98Z M102 98 H86 A16 16 0 0 1 102 82Z" />
      </g>
      <path d="M60 22 Q66 30 60 36 Q54 30 60 22Z M60 80 Q66 86 60 94 Q54 86 60 80Z M22 58 Q30 52 36 58 Q30 64 22 58Z M84 58 Q90 52 98 58 Q90 64 84 58Z" fill="#c8321f" />
      <circle cx="60" cy="58" r="22" fill="#fff3df" stroke="#1d4e89" strokeWidth="2.4" />
      <Face y={55} g={10} s={1.05} />
    </g>
  ),
  guitarra: (
    <g transform="translate(5 9) scale(0.9) rotate(24 60 60)">
      <path d="M53 -4 H67 L69 14 H51Z" fill="#4a2a16" />
      <path d="M48 0 h5 M48 7 h5 M67 0 h5 M67 7 h5" stroke="#f6e3c0" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M55 12 H65 V60 H55Z" fill="#5e3519" />
      <path d="M55 20 H65 M55 28 H65 M55 36 H65" stroke="#d9c49a" strokeWidth="1.6" />
      <path d="M60 42 C76 42 84 48 82 58 C81 64 86 68 91 76 C100 94 86 114 60 114 C34 114 20 94 29 76 C34 68 39 64 38 58 C36 48 44 42 60 42Z" fill="#a85a22" />
      <path d="M60 46 C73 46 80 51 78 59 C77 66 83 71 87 78 C94 94 82 110 60 110 C38 110 26 94 33 78 C37 71 43 66 42 59 C40 51 47 46 60 46Z" fill="#e2a04a" />
      <circle cx="60" cy="62" r="10.5" fill="#3a1f10" stroke="#8f4a1c" strokeWidth="3" />
      <path d="M57 14 V100 M60 14 V100 M63 14 V100" stroke="#fff6e0" strokeWidth="1" />
      <path d="M48 99 H72 V104 H48Z" fill="#5e3519" />
      <Face y={83} g={14} s={1.1} />
    </g>
  ),
  baraja: (
    <g>
      <rect x="36" y="10" width="66" height="96" rx="8" fill="#c8321f" transform="rotate(12 69 58)" />
      <rect x="42" y="17" width="54" height="82" rx="5" fill="none" stroke="#fbd9c4" strokeWidth="2" strokeDasharray="5 4" transform="rotate(12 69 58)" />
      <g transform="rotate(-6 52 60)">
        <rect x="17" y="9" width="70" height="102" rx="8" fill="#fffdf5" stroke="#d9cdb8" strokeWidth="1.5" />
        <rect x="23" y="15" width="58" height="90" rx="3" fill="none" stroke="#1d4e89" strokeWidth="1.8" />
        <text x="27" y="29" fontSize="12" fontWeight="700" fill="#1d4e89" fontFamily="system-ui, sans-serif">1</text>
        <text x="70" y="101" fontSize="12" fontWeight="700" fill="#1d4e89" fontFamily="system-ui, sans-serif">1</text>
        {range(12).map((i) => <path key={i} d="M52 32 L56 42 H48Z" fill={i % 2 ? '#c8321f' : '#e8a317'} transform={`rotate(${i * 30} 52 60)`} />)}
        <circle cx="52" cy="60" r="21" fill="#f6c21c" stroke="#c98a0e" strokeWidth="3" />
        <Face x={52} y={57} g={9} />
      </g>
    </g>
  ),
  alpargata: (
    <g>
      <path d="M20 58 C14 40 20 24 32 22 C40 22 42 30 44 38 C62 40 96 54 108 74 C114 84 112 92 104 92 H22 C14 92 14 70 20 58Z" fill="#2b64a6" />
      <path d="M44 38 C48 44 40 58 28 58 C22 58 20 58 20 58 C14 40 20 24 32 22 C40 22 42 30 44 38Z" fill="#163e6f" />
      <path d="M60 43 C70 46 82 52 92 60 L88 70 C76 60 66 56 56 54Z" fill="#fffdf8" />
      <path d="M34 26 C52 10 60 22 48 30 M34 26 C16 6 6 20 22 28" stroke="#c8321f" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M14 88 H110 C114 88 116 104 108 104 H18 C8 104 8 88 14 88Z" fill="#d9b06a" />
      <path d="M16 96 H108" stroke="#a87c39" strokeWidth="3.4" strokeDasharray="6 4" />
      <Face x={62} y={70} g={13} s={1.1} ink="#0d1f38" eye="#fff" />
    </g>
  ),
  vestido: (
    <g>
      <path d="M44 6 L48 24 M76 6 L72 24" stroke="#c8321f" strokeWidth="6" strokeLinecap="round" />
      <path d="M40 22 Q60 32 80 22 L76 50 H44Z" fill="#d8303a" />
      <path d="M34 22 C28 30 32 38 42 36 L46 24Z M86 22 C92 30 88 38 78 36 L74 24Z" fill="#fff3df" />
      <path d="M44 48 H76 C80 66 98 80 108 100 Q100 110 92 102 Q84 112 76 104 Q68 112 60 104 Q52 112 44 104 Q36 112 28 102 Q20 110 12 100 C22 80 40 66 44 48Z" fill="#d8303a" />
      <path d="M24 82 Q32 92 40 84 Q50 94 60 86 Q70 94 80 84 Q88 92 96 82 M14 98 Q20 108 28 100 Q36 110 44 102 Q52 110 60 102 Q68 110 76 102 Q84 110 92 100 Q100 108 106 98" stroke="#fff3df" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <g fill="#fff3df">{[[52, 34], [68, 34], [60, 42], [48, 78], [72, 79], [34, 94], [52, 97], [70, 97], [87, 94], [60, 78]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.8" />)}</g>
      <path d="M42 48 H78 V53 H42Z" fill="#8f1a22" />
      <Face y={64} g={9} />
    </g>
  ),
  peineta: (
    <g>
      <path d="M30 34 C6 48 4 90 14 110 H34 L40 70Z M90 34 C114 48 116 90 106 110 H86 L80 70Z" fill="#33303a" opacity="0.85" />
      <path d="M16 70 q4 5 0 10 q4 5 0 10 q4 5 2 12 M104 70 q-4 5 0 10 q-4 5 0 10 q-4 5 -2 12" stroke="#a9a4b5" strokeWidth="2" fill="none" />
      <path d="M24 74 C14 30 34 6 60 6 C86 6 106 30 96 74 Q60 88 24 74Z" fill="#a85a22" />
      <path d="M30 68 C24 34 38 14 60 14 C82 14 96 34 90 68 Q60 78 30 68Z" fill="#cf8238" />
      <g fill="#7a3b12">
        <path d="M60 18 Q67 26 60 34 Q53 26 60 18Z M42 26 Q52 30 48 40 Q39 36 42 26Z M78 26 Q68 30 72 40 Q81 36 78 26Z" />
        <circle cx="36" cy="48" r="4" />
        <circle cx="84" cy="48" r="4" />
        <circle cx="38" cy="60" r="3" />
        <circle cx="82" cy="60" r="3" />
      </g>
      <path d="M34 76 V104 M44 78 V108 M54.5 79 V110 M65.5 79 V110 M76 78 V108 M86 76 V104" stroke="#a85a22" strokeWidth="5.5" strokeLinecap="round" />
      <Face y={52} g={12} s={1.15} />
    </g>
  ),
  menina: (
    <g>
      <path d="M46 56 C22 60 4 78 6 102 Q60 118 114 102 C116 78 98 60 74 56Z" fill="#efc3c2" />
      <path d="M46 58 C40 74 38 92 38 109 M74 58 C80 74 82 92 82 109 M26 68 C18 80 16 94 17 105 M94 68 C102 80 104 94 103 105" stroke="#d2989b" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M8 94 Q60 110 112 94" stroke="#c23a4a" strokeWidth="4" fill="none" />
      <path d="M44 50 H76 L70 74 L60 80 L50 74Z" fill="#dccfb8" />
      <path d="M46 54 C32 58 24 68 22 78 M74 54 C88 58 96 68 98 78" stroke="#f3e9da" strokeWidth="11" strokeLinecap="round" />
      <path d="M46 54 C32 58 24 68 22 78 M74 54 C88 58 96 68 98 78" stroke="#c23a4a" strokeWidth="2.4" strokeDasharray="4 6" fill="none" />
      <circle cx="22" cy="81" r="5" fill="#f6d3b8" />
      <circle cx="98" cy="81" r="5" fill="#f6d3b8" />
      <path d="M60 4 C88 4 98 22 94 46 C90 54 82 54 78 48 H42 C38 54 30 54 26 46 C22 22 32 4 60 4Z" fill="#c9973f" />
      <path d="M30 30 Q34 42 29 48 M90 30 Q86 42 91 48" stroke="#a87424" strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx="60" cy="34" r="21" fill="#f9dcc4" />
      <path d="M39 32 C40 14 62 10 81 32 C70 28 62 24 58 18 C54 26 46 30 39 32Z" fill="#c9973f" />
      <path d="M84 14 l10 -6 v12Z M84 14 l-8 -7 l-1 11Z" fill="#c23a4a" />
      <circle cx="60" cy="60" r="5" fill="#c23a4a" />
      <Face y={37} g={9} />
    </g>
  ),
  falla: (
    <g>
      <g strokeLinecap="round" strokeWidth="3.4">
        <path d="M18 24 V14 M18 34 V40 M9 28 H3 M27 28 H33 M12 21 L8 17 M24 21 L28 17" stroke="#f6c21c" />
        <path d="M102 20 V11 M102 30 V36 M93 25 H88 M111 25 H116 M96 18 L92 14 M108 18 L112 14" stroke="#7a4fa0" />
      </g>
      <path d="M60 4 C66 20 86 26 90 44 C96 38 96 32 95 28 C108 44 112 66 106 82 C100 100 82 106 60 106 C38 106 20 100 14 82 C8 66 14 48 26 36 C26 44 28 48 32 50 C34 30 56 24 60 4Z" fill="#ee5a24" />
      <path d="M61 26 C66 40 82 46 84 62 C88 60 90 56 90 52 C98 66 96 84 88 92 C80 100 40 100 32 92 C24 84 24 68 32 58 C34 62 36 64 40 66 C40 48 58 42 61 26Z" fill="#fba92c" />
      <path d="M60 50 C64 58 76 64 76 78 C76 92 70 98 60 98 C50 98 44 92 44 78 C44 66 58 62 60 50Z" fill="#ffe58a" />
      <path d="M30 102 H90 L94 111 H26Z" fill="#8a6237" />
      <Face y={78} g={14} s={1.2} />
    </g>
  ),
  quijote: (
    <g>
      <path d="M104 4 V110" stroke="#8a6237" strokeWidth="5" strokeLinecap="round" />
      <path d="M104 -2 L110 14 H98Z" fill="#b9c3cc" />
      <path d="M34 78 C34 66 86 66 86 78 L92 110 H28Z" fill="#8d99a5" />
      <path d="M60 72 V110 M34 90 Q60 100 86 90" stroke="#697580" strokeWidth="3" fill="none" />
      <path d="M84 78 L102 84" stroke="#8d99a5" strokeWidth="11" strokeLinecap="round" />
      <circle cx="103" cy="84" r="6" fill="#f2c9a6" />
      <path d="M36 70 Q60 86 84 70 L80 78 Q60 90 40 78Z" fill="#fffdf8" />
      <path d="M39 34 H81 V50 C81 66 72 74 60 74 C48 74 39 66 39 50Z" fill="#f2c9a6" />
      <path d="M44 56 C50 50 57 52 60 56 C63 52 70 50 76 56 C72 60 65 60 60 58 C55 60 48 60 44 56Z" fill="#8b8a8c" />
      <path d="M52 63 H68 L60 90Z" fill="#8b8a8c" />
      <path d="M60 44 L56 53 H63" stroke="#c9946c" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M34 32 C34 4 86 4 86 32Z" fill="#e3b23c" />
      <path d="M20 32 Q60 20 100 32 Q96 40 82 38 Q60 32 38 38 Q24 40 20 32Z" fill="#c4901d" />
      <path d="M42 24 C44 16 50 13 56 12" stroke="#fbe39a" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M44 38.5 L53 40 M76 38.5 L67 40" stroke="#8b8a8c" strokeWidth="3" strokeLinecap="round" />
      <Face y={46} g={10} s={0.9} mouth={false} />
      <circle cx="26" cy="92" r="17" fill="#c8321f" stroke="#e3b23c" strokeWidth="4" />
      <path d="M26 81 V103 M15 92 H37" stroke="#e3b23c" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
};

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
