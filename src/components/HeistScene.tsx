import { HEIST } from '../data';
import { TrianaFigure } from './Triana';

const COLS = 4;
/** Mittelpunkte der Zettel, im Zickzack von oben links nach unten */
const pin = (i: number): [number, number] => {
  const row = Math.floor(i / COLS);
  const col = row % 2 ? COLS - 1 - (i % COLS) : i % COLS;
  return [198 + col * 45, 58 + row * 62 + (i % 2) * 7];
};

/** Triana vor ihrer Planwand: Jede geschaffte Mission kommt als Zettel dazu, der rote Faden verbindet sie */
export function HeistScene({ done, mask = false }: { /** je Mission: geschafft? */ done: boolean[]; mask?: boolean }) {
  const won = done.length > 0 && done[done.length - 1];
  const thread = HEIST.map((_, i) => pin(i)).filter((_, i) => done[i]);
  return (
    <svg className="azulejos" viewBox="0 0 372 314" aria-hidden>
      <rect x="142" y="14" width="222" height="216" rx="8" fill="#7a4a28" />
      <rect x="150" y="22" width="206" height="200" rx="3" fill="#d9ae78" />
      <path d="M162 34 h.1 M196 30 h.1 M238 214 h.1 M330 206 h.1 M344 40 h.1 M168 204 h.1 M286 30 h.1 M214 94 h.1 M262 152 h.1" stroke="#b98a52" strokeWidth="5" strokeLinecap="round" />
      {HEIST.map((m, i) => {
        const [x, y] = pin(i);
        return (
          <g key={m.id} transform={`translate(${x} ${y}) rotate(${((i * 37) % 13) - 6})`}>
            {done[i] ? (
              <>
                <rect x="-19" y="-21" width="38" height="44" rx="2" fill="rgba(60,30,5,.25)" transform="translate(2 3)" />
                <rect x="-19" y="-21" width="38" height="44" rx="2" fill="#fffdf8" />
                <text y="9" textAnchor="middle" fontSize="23">
                  {m.icon}
                </text>
              </>
            ) : (
              <>
                <rect x="-19" y="-21" width="38" height="44" rx="2" fill="none" stroke="#b98a52" strokeWidth="2" strokeDasharray="5 5" />
                <text y="9" textAnchor="middle" fontSize="20" fontWeight="700" fill="#b98a52">
                  ?
                </text>
              </>
            )}
          </g>
        );
      })}
      <path d={thread.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y - 18}`).join(' ')} fill="none" stroke="#c8321f" strokeWidth="2.5" />
      {thread.map(([x, y]) => (
        <circle key={`${x},${y}`} cx={x} cy={y - 18} r="4" fill="#c8321f" stroke="#962213" />
      ))}
      <g transform="translate(-28 2) scale(0.69)">
        <TrianaFigure pose={won ? 'cheer' : 'plan'} mask={mask} />
      </g>
    </svg>
  );
}
