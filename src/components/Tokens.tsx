import { COURSE } from '@course';
/** Zeichen auf einem Mahjong-Stein oder einer Bronzemünze, statt Emojis.
 */
/** Andere Kurse haben eigene Bilder für dieselben Stellen (COURSE.glyphs) */
const glyph = (c: string) => COURSE.glyphs?.[c] ?? c;

type Size = 's' | 'm' | 'l';

export function Tile({ c, size = 'm' }: { c: string; size?: Size }) {
  return (
    <span className={`mj mj-size-${size}`} aria-hidden>
      {glyph(c)}
    </span>
  );
}

/** Münzen gibt es für Erreichtes; `off` = noch nicht verdient */
export function Coin({ c, size = 'm', off = false }: { c: string; size?: Size; off?: boolean }) {
  return (
    <span className={`coin coin-size-${size} ${off ? 'off' : ''}`} aria-hidden>
      {glyph(c)}
    </span>
  );
}
