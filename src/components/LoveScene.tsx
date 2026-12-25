import { COUPLE, ENGAGED, HOLDING, MET, loveDistance, loveStage } from '../lib/romance';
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
      <g transform={`translate(${(WIDTH - (gap + 320) * scale) / 2} ${FLOOR - 440 * scale}) scale(${scale})`}>
        {stage >= COUPLE ? (
          <CoupleFigure engaged={stage >= ENGAGED} />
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
