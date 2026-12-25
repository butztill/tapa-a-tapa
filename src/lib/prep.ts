import { WORD_LIST, shortGloss, type Mission, type PrepWord } from '../data';
import { shuffle } from './exercises';

/** Eine Frage in der Vorbereitung: Bedeutung zum spanischen Wort oder umgekehrt */
export interface PrepQuestion {
  word: PrepWord;
  dir: 'es' | 'de';
  options: string[];
  answer: string;
}

const side = (w: { h: string; g: string }, dir: PrepQuestion['dir']) => (dir === 'es' ? shortGloss(w.g) : w.h);

/** Jedes Wort in beiden Richtungen, erst alle vom Spanischen aus. Falsche Antworten zuerst aus derselben Geschichte. */
export function prepQuestions(mission: Mission, line: Mission[]): PrepQuestion[] {
  const own = mission.prep || [];
  const others = [...shuffle(own), ...shuffle(line.flatMap((m) => m.prep || [])), ...shuffle(WORD_LIST)];
  const ask = (word: PrepWord, dir: PrepQuestion['dir']): PrepQuestion => {
    const answer = side(word, dir);
    const wrong: string[] = [];
    for (const o of others) {
      const text = side(o, dir);
      if (o.h !== word.h && shortGloss(o.g) !== shortGloss(word.g) && !wrong.includes(text)) wrong.push(text);
      if (wrong.length === 3) break;
    }
    return { word, dir, answer, options: shuffle([answer, ...wrong]) };
  };
  return [...shuffle(own).map((w) => ask(w, 'es')), ...shuffle(own).map((w) => ask(w, 'de'))];
}
