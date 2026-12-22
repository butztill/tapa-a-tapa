import type { Word } from '../data';

export type Spelling = 'exact' | 'accents' | 'article' | 'wrongArticle' | 'wrong';

const clean = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFC')
    .replace(/[¿?¡!.,…]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
const ARTICLE = /^(el|la|los|las) /;
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Prüft ein getipptes spanisches Wort: Akzente sind verzeihlich, ein falscher Artikel nicht */
export function checkSpelling(input: string, w: Pick<Word, 'h'>): Spelling {
  const given = clean(input);
  const target = clean(w.h);
  if (given === target) return 'exact';
  if (plain(given) === plain(target)) return 'accents';
  const noun = target.replace(ARTICLE, '');
  if (noun === target) return 'wrong';
  if (plain(given) === plain(noun)) return 'article';
  if (plain(given.replace(ARTICLE, '')) === plain(noun)) return 'wrongArticle';
  return 'wrong';
}
