import { COURSE } from '@course';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { WORDS } from '../data';
import { useClock } from '../lib/clock';
import {
  LIVES,
  MEMORY_PAIRS,
  PINATA_LIVES,
  SOPA_SIZE,
  bareWord,
  bingoBoard,
  bingoLine,
  claimFor,
  claimMs,
  glossOf,
  letterWords,
  makeSopa,
  memoryCards,
  plainLetters,
  rainMs,
  rainPlates,
  sopaCells,
  wordStream,
  type GameResult,
} from '../lib/games';
import { forgottenFirst } from '../lib/blitz';
import { shuffle } from '../lib/exercises';
import { navigate } from '../lib/router';
import { playSound, vibrate } from '../lib/sound';
import { speak, stopSpeaking } from '../lib/tts';
import { AudioButton, Header, ProgressBar } from '../components/common';

/** Die Spiele, die es nur im Tab „Minispiele“ gibt */

export interface PlayProps {
  onDone: (r: GameResult) => void;
}

export const leaveGame = () => navigate('/spiele', true);

function Hearts({ left, of = LIVES }: { left: number; of?: number }) {
  return (
    <span className="hearts" role="img" aria-label={`${left} von ${of} Leben`}>
      {Array.from({ length: of }, (_, i) => (
        <span key={i} className={i < left ? '' : 'gone'}>
          ♥
        </span>
      ))}
    </span>
  );
}

/** Stoppuhr; steht, sobald `running` falsch ist */
function useStopwatch(running = true) {
  const ms = useRef(0);
  const [secs, setSecs] = useState(0);
  useClock((dt) => {
    if (!running) return;
    ms.current += dt;
    setSecs(Math.floor(ms.current / 1000));
  });
  return { ms, secs, total: () => Math.max(1, Math.round(ms.current / 1000)) };
}

/** Aufruf nach einer Pause; entfällt, wenn das Spiel vorher verlassen wird */
function useLater() {
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  return useCallback((fn: () => void, ms: number) => void timers.current.push(window.setTimeout(fn, ms)), []);
}

const addTo = (list: string[], w: string) => (list.includes(w) ? list : [...list, w]);

// ---------- Tapas-Regen ----------
const TAPAS = ['🫒', '🍤', '🧀', '🥖', '🍅', '🥘', '🌶️', '🦑', '🥔', '🍢'];

interface Wave {
  nr: number;
  word: string;
  plates: string[];
  tapas: string[];
  /** Vorsprung je Teller, damit nicht alle auf einer Höhe fallen */
  ahead: number[];
}

export function RainGame({ onDone }: PlayProps) {
  const next = useMemo(wordStream, []);
  const make = (nr: number): Wave => {
    const word = next();
    return { nr, word, plates: rainPlates(word), tapas: shuffle(TAPAS).slice(0, 3), ahead: shuffle([0, 0.12, 0.24]) };
  };
  const [wave, setWave] = useState(() => make(0));
  /** 0 = oben, 1 = der richtige Teller liegt am Boden */
  const [fall, setFall] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [missed, setMissed] = useState<string[]>([]);
  const time = useStopwatch();
  const later = useLater();
  const settled = useRef(false);
  const target = wave.plates.indexOf(wave.word);
  const y = (i: number) => Math.min(1, fall + wave.ahead[i] - wave.ahead[target]);

  const settle = (plate: string | null) => {
    if (settled.current) return;
    settled.current = true;
    const ok = plate === wave.word;
    setPicked(plate ?? '');
    playSound(ok ? 'correct' : 'wrong');
    if (!ok) vibrate(80);
    const now = { right: right + (ok ? 1 : 0), lives: lives - (ok ? 0 : 1), missed: ok ? missed : addTo(missed, wave.word) };
    setRight(now.right);
    setLives(now.lives);
    setMissed(now.missed);
    later(
      () => {
        if (!now.lives) return onDone({ secs: time.total(), right: now.right, total: wave.nr + 1, missed: now.missed });
        settled.current = false;
        setFall(0);
        setPicked(null);
        setWave(make(wave.nr + 1));
      },
      ok ? 260 : 1100,
    );
  };

  // Bild für Bild fallen lassen; im Hintergrund gibt der Browser keine Bilder aus, dann steht der Regen
  useEffect(() => {
    if (picked !== null) return;
    const ms = rainMs(right);
    let last = 0;
    let id = requestAnimationFrame(function step(t) {
      const dt = last ? Math.min(100, t - last) : 0;
      last = t;
      setFall((f) => f + dt / ms);
      id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wave, picked]);
  useEffect(() => {
    if (fall >= 1) settle(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fall]);
  useDigits((n) => wave.plates[n] && settle(wave.plates[n]));

  return (
    <div className="screen blitz rain">
      <Header title={`${right} gefangen`} onBack={leaveGame} right={<Hearts left={lives} />} />
      <div className="card duel-q">
        <div className="small muted">Fang diese Tapa</div>
        <div className="duel-de">{glossOf(wave.word)}</div>
      </div>
      <div className="rain-sky">
        {wave.plates.map((p, i) => (
          <button
            key={`${wave.nr}-${p}`}
            className={`rain-plate ${picked === null ? '' : p === wave.word ? 'right' : p === picked ? 'wrong' : 'dim'}`}
            style={{ left: `${(i * 100) / 3}%`, ['--y' as string]: y(i) } as CSSProperties}
            // Schon das Aufsetzen des Fingers zählt: Der Teller bewegt sich ja weiter
            onPointerDown={() => settle(p)}
            onClick={() => settle(p)}
          >
            <span className="rain-dish" aria-hidden>
              {wave.tapas[i]}
            </span>
            <span className="hz" lang={COURSE.lang}>
              {WORDS[p].h}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Am PC: Antworten mit den Zifferntasten (0 = erste Antwort) */
export function useDigits(pick: (index: number) => void) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (/^[1-9]$/.test(e.key)) pick(Number(e.key) - 1);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });
}

// ---------- Piñata ----------
const KEYS = ['qwertyuiop', 'asdfghjklñ', 'zxcvbnm'];

export function PinataGame({ onDone }: PlayProps) {
  const words = useMemo(() => forgottenFirst(letterWords(4, 9)), []);
  const [i, setI] = useState(0);
  const [tried, setTried] = useState('');
  const [lives, setLives] = useState(PINATA_LIVES);
  const [solved, setSolved] = useState(0);
  const [hits, setHits] = useState(0);
  const time = useStopwatch();
  const later = useLater();
  const word = words[i % words.length];
  const letters = [...bareWord(word)];
  const plain = letters.map(plainLetters);
  const open = plain.every((c) => tried.includes(c));
  const lost = lives === 0;

  const press = (c: string) => {
    if (tried.includes(c) || open || lost) return;
    const all = tried + c;
    setTried(all);
    if (!plain.includes(c)) {
      playSound('wrong');
      vibrate(60);
      setLives(lives - 1);
      if (lives === 1) later(() => onDone({ secs: time.total(), right: solved, total: solved + 1, missed: [word] }), 2200);
      return;
    }
    setHits((h) => h + 1);
    if (!plain.every((x) => all.includes(x))) return playSound('match');
    playSound('correct');
    setSolved(solved + 1);
    setLives(Math.min(PINATA_LIVES, lives + 1));
    later(() => {
      setTried('');
      setI(i + 1);
    }, 1500);
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const c = e.key.length === 1 ? plainLetters(e.key) : '';
      if (/^[a-zñ]$/.test(c)) press(c);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  return (
    <div className="screen blitz pinata">
      <Header title={`${solved} ${solved === 1 ? 'Wort' : 'Wörter'}`} onBack={leaveGame} right={<Hearts left={lives} of={PINATA_LIVES} />} />
      <div className="pinata-stage" aria-hidden>
        <span key={hits} className={`pinata-body ${open ? 'burst' : hits ? 'hit' : ''}`}>
          {open ? '🎉' : '🪅'}
        </span>
        {open && ['🍬', '🍭', '🍫', '🍬', '🍭', '🍫'].map((c, n) => (
          <span key={n} className="pinata-candy" style={{ ['--n' as string]: n - 2.5 } as CSSProperties}>
            {c}
          </span>
        ))}
      </div>
      <div className="duel-de pinata-de">{glossOf(word)}</div>
      <div className="pinata-word hz" lang={COURSE.lang}>
        {letters.map((c, n) => {
          const known = tried.includes(plain[n]);
          return (
            <span key={n} className={known ? 'on' : lost ? 'miss' : ''}>
              {known || lost ? c : ''}
            </span>
          );
        })}
      </div>
      <div className="pinata-keys">
        {KEYS.map((row) => (
          <div key={row}>
            {[...row].map((c) => (
              <button key={c} className={tried.includes(c) ? (plain.includes(c) ? 'yes' : 'no') : ''} disabled={tried.includes(c)} onClick={() => press(c)}>
                {c}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- Sopa de letras ----------
export function SopaGame({ onDone }: PlayProps) {
  const sopa = useMemo(makeSopa, []);
  const [found, setFound] = useState<string[]>([]);
  const [from, setFrom] = useState<number | null>(null);
  const [to, setTo] = useState<number | null>(null);
  const [hints, setHints] = useState<string[]>([]);
  const time = useStopwatch(found.length < sopa.words.length);
  const later = useLater();
  const dragging = useRef(false);
  const line = from === null ? [] : sopaCells(from, to ?? from) || [from];
  const done = new Set(sopa.words.filter((w) => found.includes(w.word)).flatMap((w) => w.cells));
  const hinted = new Set(sopa.words.filter((w) => hints.includes(w.word) && !found.includes(w.word)).map((w) => w.cells[0]));

  /** Auswahl prüfen; gezählt werden die Buchstaben, auch rückwärts gezogen */
  const check = (a: number, b: number): boolean => {
    const cells = sopaCells(a, b);
    if (!cells) return false;
    const text = cells.map((c) => sopa.grid[c]).join('');
    const back = [...text].reverse().join('');
    const hit = sopa.words.find((w) => !found.includes(w.word) && (w.text === text || w.text === back));
    if (!hit) return false;
    // Steht das Wort zufällig noch einmal da, gilt die gezogene Stelle
    hit.cells = cells;
    const all = [...found, hit.word];
    setFound(all);
    playSound('correct');
    if (all.length === sopa.words.length) later(() => onDone({ secs: time.total(), right: all.length, total: all.length, missed: hints }), 900);
    return true;
  };
  const cellAt = (e: PointerEvent) => {
    const c = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>('[data-cell]')?.dataset.cell;
    return c === undefined ? null : Number(c);
  };
  const clear = () => {
    setFrom(null);
    setTo(null);
  };
  const down = (e: PointerEvent) => {
    const c = cellAt(e);
    if (c === null) return;
    dragging.current = true;
    // Zweites Antippen: Ende des Wortes
    if (from !== null && c !== from && check(from, c)) {
      dragging.current = false;
      return clear();
    }
    setFrom(c);
    setTo(c);
  };
  const move = (e: PointerEvent) => {
    if (!dragging.current) return;
    const c = cellAt(e);
    if (c !== null) setTo(c);
  };
  const up = () => {
    if (!dragging.current || from === null) return;
    dragging.current = false;
    // Nur getippt: Der Anfang bleibt markiert
    if (to === null || to === from) return;
    check(from, to);
    clear();
  };
  const open = sopa.words.filter((w) => !found.includes(w.word) && !hints.includes(w.word));

  return (
    <div className="screen blitz">
      <Header title={`${found.length} von ${sopa.words.length} gefunden`} onBack={leaveGame} right={<span className="duel-clock">{time.secs} s</span>} />
      <div className="sopa" style={{ gridTemplateColumns: `repeat(${SOPA_SIZE}, 1fr)` }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => ((dragging.current = false), clear())}>
        {sopa.grid.map((c, i) => (
          <span key={i} data-cell={i} className={`${done.has(i) ? 'found' : ''} ${line.includes(i) ? 'sel' : ''} ${hinted.has(i) ? 'hint' : ''}`}>
            {c}
          </span>
        ))}
      </div>
      <ul className="sopa-list">
        {sopa.words.map((w) => (
          <li key={w.word} className={found.includes(w.word) ? 'found' : ''}>
            <span>{glossOf(w.word)}</span>
            <strong lang={COURSE.lang}>{found.includes(w.word) ? WORDS[w.word].h : `${w.text.length} Buchstaben`}</strong>
          </li>
        ))}
      </ul>
      <button
        className="btn btn-block"
        disabled={!open.length}
        onClick={() => {
          setHints([...hints, open[0].word]);
          time.ms.current += 10_000;
        }}
      >
        Tipp (+10 s)
      </button>
    </div>
  );
}

// ---------- Memory ----------
export function MemoryGame({ onDone }: PlayProps) {
  const cards = useMemo(memoryCards, []);
  const [up, setUp] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [turns, setTurns] = useState(0);
  const time = useStopwatch(found.length < MEMORY_PAIRS);
  const later = useLater();

  const flip = (i: number) => {
    if (up.length === 2 || up.includes(i) || found.includes(cards[i].word)) return;
    playSound('tap');
    if (!up.length) return setUp([i]);
    setUp([up[0], i]);
    setTurns(turns + 1);
    const pair = cards[up[0]].word === cards[i].word;
    if (!pair) return later(() => setUp([]), 1000);
    const all = [...found, cards[i].word];
    later(() => {
      playSound('match');
      setFound(all);
      setUp([]);
      if (all.length === MEMORY_PAIRS) later(() => onDone({ secs: time.total(), right: MEMORY_PAIRS, total: turns + 1 }), 700);
    }, 350);
  };

  return (
    <div className="screen blitz">
      <Header title={`${found.length} von ${MEMORY_PAIRS} Paaren`} onBack={leaveGame} right={<span className="duel-clock">{time.secs} s</span>} />
      <div className="memory">
        {cards.map((c, i) => {
          const done = found.includes(c.word);
          const open = done || up.includes(i);
          return (
            <button key={i} className={`memory-card ${open ? 'open' : ''} ${done ? 'done' : ''} ${c.side}`} onClick={() => flip(i)} aria-label={open ? undefined : `Karte ${i + 1}, verdeckt`}>
              <span className="memory-back" aria-hidden />
              <span className="memory-front" lang={c.side === 'es' ? COURSE.lang : undefined}>
                {open && (c.side === 'es' ? WORDS[c.word].h : glossOf(c.word))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ---------- ¿Verdad o mentira? ----------
export function VerdadGame({ onDone }: PlayProps) {
  const next = useMemo(wordStream, []);
  const make = (nr: number) => {
    const word = next();
    return { nr, word, claim: claimFor(word) };
  };
  const [q, setQ] = useState(() => make(0));
  const [answer, setAnswer] = useState<boolean | 'late' | null>(null);
  const [right, setRight] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [missed, setMissed] = useState<string[]>([]);
  const [left, setLeft] = useState(claimMs(0));
  const time = useStopwatch();
  const later = useLater();
  const truth = q.word === q.claim;

  const give = (a: boolean | 'late') => {
    if (answer !== null) return;
    const ok = a === truth;
    setAnswer(a);
    playSound(ok ? 'correct' : 'wrong');
    if (!ok) vibrate(80);
    const now = { right: right + (ok ? 1 : 0), lives: lives - (ok ? 0 : 1), missed: ok ? missed : addTo(missed, q.word) };
    setRight(now.right);
    setLives(now.lives);
    setMissed(now.missed);
    later(
      () => {
        if (!now.lives) return onDone({ secs: time.total(), right: now.right, total: q.nr + 1, missed: now.missed });
        setAnswer(null);
        setLeft(claimMs(now.right));
        setQ(make(q.nr + 1));
      },
      ok ? 260 : 1500,
    );
  };
  useClock((dt) => {
    if (answer === null) setLeft((l) => Math.max(0, l - dt));
  });
  useEffect(() => {
    if (left <= 0) give('late');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === '1') give(true);
      if (e.key === 'ArrowRight' || e.key === '2') give(false);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });
  const ok = answer === null ? null : answer === truth;

  return (
    <div className="screen blitz">
      <Header title={`${right} richtig`} onBack={leaveGame} right={<Hearts left={lives} />} />
      <ProgressBar value={left / claimMs(right)} color="var(--tone4)" />
      <div className={`card duel-q verdad ${ok === null ? '' : ok ? 'yes' : 'no'}`}>
        <div className="hz duel-hz" lang={COURSE.lang}>
          {WORDS[q.word].h}
        </div>
        <div className="muted">heißt</div>
        <div className="duel-de">{glossOf(q.claim)}</div>
        <div className="small verdad-note" role="status">
          {ok === false && (truth ? 'Doch, das stimmt.' : `Nein, richtig ist: ${glossOf(q.word)}`)}
        </div>
      </div>
      <div className="verdad-answers">
        <button className="btn verdad-yes" onClick={() => give(true)}>
          <strong lang={COURSE.lang}>¡Verdad!</strong>
          <span className="small">Stimmt</span>
        </button>
        <button className="btn verdad-no" onClick={() => give(false)}>
          <strong lang={COURSE.lang}>¡Mentira!</strong>
          <span className="small">Stimmt nicht</span>
        </button>
      </div>
    </div>
  );
}

// ---------- Hör-Bingo ----------
export function BingoGame({ onDone }: PlayProps) {
  const board = useMemo(bingoBoard, []);
  const calls = useMemo(() => shuffle(board), [board]);
  const [i, setI] = useState(0);
  const [hit, setHit] = useState<Set<number>>(() => new Set());
  const [wrong, setWrong] = useState<number | null>(null);
  const [show, setShow] = useState(false);
  const [lives, setLives] = useState(LIVES);
  const [missed, setMissed] = useState<string[]>([]);
  const line = bingoLine(hit);
  const time = useStopwatch(!line && lives > 0);
  const later = useLater();
  const word = calls[i];

  useEffect(() => {
    const t = setTimeout(() => void speak(WORDS[word].h), 250);
    return () => clearTimeout(t);
  }, [word]);
  useEffect(() => () => stopSpeaking(), []);

  const tap = (n: number) => {
    if (line || !lives || wrong !== null || hit.has(n)) return;
    if (board[n] === word) {
      const all = new Set(hit).add(n);
      setHit(all);
      setShow(false);
      const won = bingoLine(all);
      playSound(won ? 'complete' : 'correct');
      if (won) later(() => onDone({ secs: time.total(), right: all.size, total: all.size + LIVES - lives, missed }), 1300);
      else setI(i + 1);
      return;
    }
    playSound('wrong');
    vibrate(80);
    setWrong(n);
    setShow(true);
    const m = addTo(missed, word);
    setMissed(m);
    setLives(lives - 1);
    later(() => {
      if (lives === 1) return onDone({ secs: time.total(), right: hit.size, total: hit.size + LIVES, lost: true, missed: m });
      setWrong(null);
    }, 900);
  };

  return (
    <div className="screen blitz">
      <Header title={line ? '¡Bingo!' : 'Hör-Bingo'} onBack={leaveGame} right={<Hearts left={lives} />} />
      <div className="bingo-call">
        <AudioButton text={WORDS[word].h} size="lg" />
        <AudioButton text={WORDS[word].h} slow />
        {show ? (
          <strong className="hz" lang={COURSE.lang}>
            {WORDS[word].h}
          </strong>
        ) : (
          <button className="link-btn small" onClick={() => setShow(true)}>
            Wort zeigen
          </button>
        )}
        <span className="duel-clock">{time.secs} s</span>
      </div>
      <div className="bingo">
        {board.map((w, n) => (
          <button key={w} className={`${hit.has(n) ? 'hit' : ''} ${line?.includes(n) ? 'line' : ''} ${wrong === n ? 'wrong' : ''}`} onClick={() => tap(n)} aria-pressed={hit.has(n)}>
            {glossOf(w)}
          </button>
        ))}
      </div>
    </div>
  );
}
