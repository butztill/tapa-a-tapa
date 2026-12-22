/** Stillleben der Startseite: vier spanische Kacheln, darauf ein Teller Oliven */
function Tile({ x, y, turn }: { x: number; y: number; turn: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn} 60 60)`}>
      <rect width="120" height="120" rx="5" fill="var(--az-bg)" stroke="var(--az-edge)" strokeWidth="2" />
      <path d="M0 0H70A70 70 0 0 1 0 70Z" fill="var(--az-blue)" />
      <path d="M0 0H48A48 48 0 0 1 0 48Z" fill="var(--az-bg)" />
      <path d="M0 0H30A30 30 0 0 1 0 30Z" fill="var(--az-sun)" />
      <path d="M120 120C92 112 78 98 70 70C98 78 112 92 120 120Z" fill="var(--az-blue)" />
      <path d="M120 120V84C112 88 108 94 106 106C94 108 88 112 84 120Z" fill="var(--az-sun)" />
      <circle cx="104" cy="22" r="7" fill="var(--az-terra)" />
      <circle cx="22" cy="104" r="7" fill="var(--az-terra)" />
    </g>
  );
}

const OLIVES = [
  [140, 150, -20],
  [172, 138, 25],
  [186, 168, -10],
  [152, 182, 40],
  [118, 172, 10],
];

export function Azulejos() {
  return (
    <svg className="azulejos" viewBox="0 0 304 320" aria-hidden>
      <g transform="translate(31 36)">
        <Tile x={0} y={0} turn={180} />
        <Tile x={122} y={0} turn={270} />
        <Tile x={0} y={122} turn={90} />
        <Tile x={122} y={122} turn={0} />
      </g>
      <ellipse cx="154" cy="170" rx="92" ry="88" fill="var(--az-shadow)" />
      <circle cx="152" cy="160" r="88" fill="#fffdf8" stroke="#d9cdb8" strokeWidth="2" />
      <circle cx="152" cy="160" r="66" fill="#f7efe2" stroke="#1d4e89" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
      {OLIVES.map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
          <ellipse rx="19" ry="14" fill="#7c8c34" />
          <ellipse cx="-5" cy="-5" rx="7" ry="3" fill="#b9c66b" />
          <circle cx="14" r="4.5" fill="#c8452c" />
        </g>
      ))}
      <path d="M96 236 224 92" stroke="#c79a5b" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
