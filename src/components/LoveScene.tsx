import { COUPLE, ENGAGED, HOLDING, MARRIED, MET, loveDistance, loveStage } from '../lib/romance';
import { CarlosFigure } from './Carlos';
import { CoupleFigure, Heart, PedroFigure } from './Pedro';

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

/** Blumenbogen über den Kacheln, dazu Konfetti */
function FlowerArch() {
  const n = 17;
  return (
    <g>
      <path d="M44 290 V120 C44 -26 328 -26 328 120 V290" fill="none" stroke="#5f8f39" strokeWidth="9" strokeLinecap="round" />
      {Array.from({ length: n }, (_, i) => {
        // gleichmäßig über linken Pfosten, Bogen und rechten Pfosten verteilt
        const t = i / (n - 1);
        const [x, y] = t < 0.25 ? [44, 280 - t * 640] : t > 0.75 ? [328, 280 - (1 - t) * 640] : [186 - 142 * Math.cos((t - 0.25) * 2 * Math.PI), 120 - 110 * Math.sin((t - 0.25) * 2 * Math.PI)];
        const color = ['#c8321f', '#fffdf8', '#e8a317'][i % 3];
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${i * 40})`}>
            <path d="M0 0 Q14 -14 24 0 Q14 10 0 0Z M0 0 Q-14 14 -24 0 Q-14 -10 0 0Z" fill="#6fa344" />
            {[0, 72, 144, 216, 288].map((a) => (
              <circle key={a} transform={`rotate(${a})`} cy="-7" r="6" fill={color} stroke="rgba(40,25,5,.16)" strokeWidth="1" />
            ))}
            <circle r="4" fill={i % 3 === 2 ? '#c8321f' : '#e8a317'} />
          </g>
        );
      })}
      {[
        [84, 66], [118, 38], [150, 72], [224, 46], [258, 64], [292, 90], [74, 118], [300, 134], [186, 32], [104, 92], [270, 106], [204, 78],
      ].map(([x, y], i) => (
        <rect key={x} transform={`translate(${x} ${y}) rotate(${i * 50})`} width="9" height="5" rx="1.5" fill={['#1d4e89', '#c8321f', '#e8a317', '#5f8f39'][i % 4]} />
      ))}
    </g>
  );
}

const WIDTH = 372;
/** Unterkante der Hufe im Bild */
const FLOOR = 304;

/** Carlos und Pedro vor spanischen Kacheln: Mit jeder gelernten Station stehen sie näher beieinander */
export function LoveScene({ love }: { love: number }) {
  const stage = loveStage(love);
  const gap = loveDistance(love);
  const scale = Math.min(0.68, WIDTH / (gap + 366));
  const met = stage >= MET;
  const crush = stage >= MET + 2;
  const inner = stage >= HOLDING ? 'hold' : 'beside';
  return (
    <svg className="azulejos" viewBox={`0 0 ${WIDTH} 314`} aria-hidden>
      <g transform="translate(65 30)">
        <Tile x={0} y={0} turn={180} />
        <Tile x={122} y={0} turn={270} />
        <Tile x={0} y={122} turn={90} />
        <Tile x={122} y={122} turn={0} />
      </g>
      {stage >= MARRIED && <FlowerArch />}
      <g transform={`translate(${(WIDTH - (gap + 320) * scale) / 2} ${FLOOR - 440 * scale}) scale(${scale})`}>
        {stage >= COUPLE ? (
          <CoupleFigure engaged={stage >= ENGAGED} married={stage >= MARRIED} />
        ) : (
          <>
            <g transform={`translate(${gap} -8)`}>
              {/* Fremde sehen aneinander vorbei, danach schaut erst Carlos hin, dann auch Pedro */}
              <PedroFigure pose={inner} look={met ? -1 : 1} blush={crush} rose={stage >= MET + 3} />
            </g>
            <CarlosFigure pose={inner} look={stage ? 1 : -1} blush={stage === 1 || crush} />
            {crush && <Heart x={160 + gap / 2} y={stage >= MET + 3 ? 60 : 84} k={stage >= MET + 3 ? 1.5 : 1} />}
            {stage >= HOLDING && <Heart x={182 + gap / 2} y={30} k={0.8} />}
          </>
        )}
      </g>
    </svg>
  );
}
