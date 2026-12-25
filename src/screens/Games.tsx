import { COURSE } from '@course';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { DATES, MISSIONS, WORDS, getUnit } from '../data';
import { evaluateAchievements, type Achievement } from '../lib/achievements';
import { catchPet, type PetCatch } from '../lib/pets';
import { PENALTY_MS, freeBlitzQuestions } from '../lib/blitz';
import { useClock } from '../lib/clock';
import {
  ARCADE,
  GAMES,
  MIN_WORDS,
  RACES,
  SPRINT_MS,
  bestText,
  gameStars,
  glossOf,
  pairBoards,
  sprintQuestions,
  type GameId,
  type GameResult,
  type SprintQuestion,
} from '../lib/games';
import { itemUnlocked, unitItems } from '../lib/progress';
import { navigate } from '../lib/router';
import { playSound, vibrate } from '../lib/sound';
import { learnedWords } from '../lib/srs';
import { addXp, getState, markGame, useAppState, type AppState } from '../lib/store';
import { UNIT_GLYPHS } from '../lib/unitGlyphs';
import { CarlosHead } from '../components/Carlos';
import { CoupleHeads } from '../components/Pedro';
import { STAGES, currentStage, datesDone } from '../lib/romance';
import { Header, Icon, ProgressBar } from '../components/common';
import { StationDone } from '../components/StationDone';
import { Tile } from '../components/Tokens';
import { PERSONS_DE } from '../components/WordForms';
import { BingoGame, MemoryGame, PinataGame, RainGame, SopaGame, VerdadGame, leaveGame, useDigits, type PlayProps } from './Arcade';
import { BlitzPlay, BlitzRules, MissedWords } from './Blitz';
import { LearnTabs, TopStats } from './Learn';
import { MatchEx } from './Session';
import { conjParts } from './SessionEs';

const HOME = '/spiele';

function Stars({ n }: { n: number }) {
  return (
    <span className="item-stars" role="img" aria-label={`${n} von 3 Sternen`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={i <= n ? 'on' : ''}>
          <Icon name="star" size={14} />
        </span>
      ))}
    </span>
  );
}

export function GameRow({ icon, title, desc, need, stars, to }: { icon: string; title: string; desc: string; /** Bedingung, solange das Spiel gesperrt ist */ need?: string | false; stars?: number; to: string }) {
  return (
    <button className="list-row" disabled={!!need} onClick={() => navigate(to)}>
      <Tile c={icon} size="s" />
      <span className="list-row-text">
        <strong>{title}</strong>
        <span className="small muted block">{need || desc}</span>
      </span>
      {need ? <Icon name="lock" size={18} /> : stars !== undefined ? <Stars n={stars} /> : <Icon name="chev" size={18} />}
    </button>
  );
}

/** Missionen, die im Kurs schon offen sind */
const openMissions = (s: AppState) =>
  MISSIONS.filter((m) => {
    const unit = getUnit(m.unit)!;
    return itemUnlocked(s, unit, unitItems(unit).find((it) => it.kind === 'mission')!);
  });

/** Alle Spiele aus den Lektionen, frei anwählbar */
export function GamesScreen() {
  const state = useAppState((s) => s);
  const games = state.games || {};
  const learned = learnedWords().length;
  const few = learned < MIN_WORDS;
  const missions = openMissions(state);
  const closed = MISSIONS.length - missions.length;
  return (
    <div className="screen">
      <header className="home-head">
        <span className="brand-mark" role="img" aria-label={COURSE.name}>{COURSE.mark}</span>
        <TopStats />
      </header>
      <LearnTabs on="games" />
      <div className="games-hello">
        <CarlosHead />
        <p className="small">
          {few ? '¡Hola! Schließe im Kurs deine erste Lektion ab, dann spielen wir los.' : '¡Vamos! Wir spielen mit deinen gelernten Wörtern. Dein Wiederholplan ändert sich dadurch nicht.'}
        </p>
      </div>

      <h3 className="section-title">Spielhalle</h3>
      <div className="mode-grid">
        {ARCADE.map((id) => {
          const g = GAMES[id];
          const ready = g.ready();
          return (
            <button key={id} className="mode card" disabled={!ready} onClick={() => navigate(`/learn/spiel/${id}`)}>
              <Tile c={g.icon} size="s" />
              <span className="mode-title">{g.title}</span>
              <span className="small muted">{ready ? bestText(id, games[id]) || g.desc : g.need}</span>
              {games[id] && <Stars n={games[id].stars} />}
            </button>
          );
        })}
      </div>

      <h3 className="section-title">Endgegner</h3>
      <div className="boss-grid">
        {COURSE.bosses.map((b, i) => {
          const id = `gegner-${i}`;
          const rec = games[id];
          return (
            <button key={id} className="card mini-card" disabled={few} onClick={() => navigate(`/learn/spiel/${id}`)}>
              <Tile c={b.icon} size="s" />
              <span>
                <strong>{b.name}</strong>
                {rec && <span className="small muted block">{bestText(id, rec) || 'Noch unbesiegt'}</span>}
                {rec && <Stars n={rec.stars} />}
              </span>
            </button>
          );
        })}
      </div>

      <h3 className="section-title">Gegen die Uhr</h3>
      <div className="list-group card">
        {RACES.map((id) => (
          <GameRow key={id} icon={GAMES[id].icon} title={GAMES[id].title} desc={bestText(id, games[id]) || GAMES[id].desc} need={!GAMES[id].ready() && GAMES[id].need} stars={games[id]?.stars} to={`/learn/spiel/${id}`} />
        ))}
      </div>

      <h3 className="section-title">Carlos y Pedro</h3>
      <button className="banner card banner-alt" onClick={() => navigate('/carlos-pedro')}>
        <CoupleHeads />
        <span>
          <strong>Date-Missionen</strong>
          <span className="small muted block">
            {STAGES[currentStage()].title} · {datesDone(state)} von {DATES.length} Dates geschafft
          </span>
        </span>
        <Icon name="chev" size={18} />
      </button>

      <h3 className="section-title">Rollen-Missionen</h3>
      {missions.length > 0 && (
        <div className="list-group card">
          {missions.map((m) => (
            <GameRow key={m.id} icon={UNIT_GLYPHS[m.unit]} title={m.title} desc={`Gespräch mit: ${m.who}`} stars={state.lessons[`${m.unit}-mission`]?.best} to={`/learn/mission/${m.unit}/spiele`} />
          ))}
        </div>
      )}
      {closed > 0 && (
        <p className="small muted games-note">
          {missions.length ? `${closed} weitere ${closed === 1 ? 'Mission schaltest' : 'Missionen schaltest'} du im Kurs frei.` : 'Missionen schaltest du nach und nach im Kurs frei.'}
        </p>
      )}
    </div>
  );
}

const PLAY: Record<GameId, ComponentType<PlayProps>> = {
  regen: RainGame,
  pinata: PinataGame,
  sopa: SopaGame,
  memory: MemoryGame,
  verdad: VerdadGame,
  bingo: BingoGame,
  paare: PairsPlay,
  artikel: (p) => <SprintPlay id="artikel" {...p} />,
  verben: (p) => <SprintPlay id="verben" {...p} />,
};

/** Ein einzelnes Spiel: Regeln, Runde, Ergebnis */
export function GameScreen({ id }: { id: string }) {
  const boss = /^gegner-\d+$/.test(id) ? COURSE.bosses[Number(id.slice(7))] : undefined;
  const ready = boss ? learnedWords().length >= MIN_WORDS : Object.hasOwn(GAMES, id) && GAMES[id as GameId].ready();
  if (!ready)
    return (
      <div className="screen">
        <Header title="Minispiele" onBack={leaveGame} />
        <p className="muted">Dieses Spiel ist noch nicht offen. Lerne im Kurs ein paar Wörter mehr.</p>
      </div>
    );
  return boss ? <BossGame id={id} boss={boss} /> : <ArcadeGame id={id as GameId} />;
}

function BossGame({ id, boss }: { id: string; boss: (typeof COURSE.bosses)[number] }) {
  const [round, setRound] = useState(0);
  const start = () => setRound((r) => r + 1);
  const best = bestText(id, getState().games?.[id]);
  if (round > 0)
    return (
      <BlitzPlay
        key={round}
        boss={boss}
        questions={freeBlitzQuestions}
        onResult={(won, stars, secs) => markGame(id, won ? { stars, secs } : { stars: 0 })}
        flow={false}
        exit={HOME}
        onRestart={start}
      />
    );
  return (
    <div className="screen">
      <Header title="Blitzrunde" onBack={leaveGame} />
      <BlitzRules boss={boss} words="deinen gelernten Wörtern" onStart={start}>
        {best && <p className="small muted">{best}</p>}
      </BlitzRules>
    </div>
  );
}

interface End extends GameResult {
  stars: number;
  xp: number;
  record: boolean;
  /** gibt es ab einem Stern */
  pet?: PetCatch;
  achievements: Achievement[];
}

function ArcadeGame({ id }: { id: GameId }) {
  const game = GAMES[id];
  const [round, setRound] = useState(0);
  const [end, setEnd] = useState<End | null>(null);
  const start = () => {
    setEnd(null);
    setRound((r) => r + 1);
  };
  const best = bestText(id, getState().games?.[id]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [round]);

  const done = (r: GameResult) => {
    const stars = gameStars(id, r);
    const xp = Math.min(r.right, 40) + stars * 5;
    const before = getState().games?.[id];
    const record = game.goal === 'points' ? before?.points !== undefined && r.right > before.points : !r.lost && before?.secs !== undefined && r.secs < before.secs;
    markGame(id, { stars, ...(game.goal === 'points' ? { points: r.right } : r.lost ? {} : { secs: r.secs }) });
    addXp(xp, r.secs, r.total, r.right);
    if (!r.lost) playSound('complete');
    setEnd({ ...r, stars, xp, record, pet: stars ? catchPet() : undefined, achievements: evaluateAchievements() });
  };

  if (end) {
    const points = game.goal === 'points';
    return (
      <StationDone
        glyph={game.icon}
        title={end.record ? (points ? 'Neuer Rekord!' : 'Neue Bestzeit!') : end.lost ? 'Knapp daneben' : points ? 'Runde vorbei' : 'Geschafft!'}
        text={end.stars ? `${best}.` : points ? `Den ersten Stern gibt es ab ${game.stars[0]}. Gleich noch einmal?` : 'Gleich noch einmal?'}
        stars={end.stars}
        stats={[
          { cls: 'xp', label: 'XP', value: `+${end.xp}` },
          { cls: 'acc', label: id === 'memory' ? 'Züge' : 'Richtig', value: id === 'memory' ? end.total : `${end.right}/${end.total}` },
          { cls: 'time', label: 'Zeit', value: `${end.secs} s` },
        ]}
        achievements={end.achievements}
        pet={end.pet}
        flow={false}
        exit={HOME}
        onRestart={start}
      >
        <MissedWords ids={end.missed || []} />
      </StationDone>
    );
  }
  if (round > 0) {
    const Play = PLAY[id];
    return <Play key={round} onDone={done} />;
  }
  const [, two, three] = game.stars;
  return (
    <div className="screen">
      <Header title="Minispiel" onBack={leaveGame} />
      <div className="card station-intro">
        <Tile c={game.icon} size="l" />
        <h1>{game.title}</h1>
        <p>{game.desc}</p>
        {best && <p className="small muted">{best}</p>}
      </div>
      <div className="card">
        <ul className="goal-list">
          {game.rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
          <li>{game.goal === 'points' ? `Drei Sterne gibt es ab ${three} ${game.unit}.` : `Drei Sterne gibt es bis ${three} Sekunden, zwei bis ${two}.`}</li>
        </ul>
      </div>
      <button className="btn btn-primary btn-block" onClick={start}>
        <Icon name="play" size={18} /> Los geht’s
      </button>
    </div>
  );
}

// ---------- Paare-Rennen ----------
function PairsPlay({ onDone }: PlayProps) {
  const boards = useMemo(pairBoards, []);
  const [board, setBoard] = useState(0);
  const [ms, setMs] = useState(0);
  const clock = useRef(0);
  useClock((dt) => setMs((clock.current += dt)));
  const ex = useMemo(() => ({ kind: 'match' as const, words: boards[board] }), [boards, board]);
  const done = useRef(onDone);
  done.current = onDone;
  const finish = useCallback(() => {
    if (board + 1 < boards.length) return setBoard(board + 1);
    const pairs = boards.flat().length;
    done.current({ secs: Math.max(1, Math.round(clock.current / 1000)), right: pairs, total: pairs });
  }, [board, boards]);
  return (
    <div className="screen blitz">
      <Header title={`Tafel ${board + 1} von ${boards.length}`} onBack={leaveGame} right={<span className="duel-clock">{Math.floor(ms / 1000)} s</span>} />
      <ProgressBar value={board / boards.length} />
      <MatchEx key={board} ex={ex} locked={false} setReady={noop} registerCheck={noop} finish={finish} />
    </div>
  );
}
const noop = () => undefined;

// ---------- Sprints: el/la und Verbformen ----------
/** Frage, Antworten und die richtige Lösung einer Aufgabe */
function sprintView(q: SprintQuestion): { ask: string; options: string[]; answer: string; prompt: (shown: string | null) => ReactNode } {
  const w = WORDS[q.word];
  if (q.kind === 'article')
    return {
      ask: 'el oder la?',
      options: ['el', 'la'],
      answer: w.art!,
      prompt: (shown) => (
        <>
          <div className="hz duel-hz" lang={COURSE.lang}>
            <span className="measure-gap">{shown || '＿'}</span> {w.h.replace(/^(el|la) /, '')}
          </div>
          <div className="muted">{glossOf(w.id)}</div>
        </>
      ),
    };
  const { answer, tense, person } = conjParts(q);
  return {
    ask: 'Welche Form passt?',
    options: q.options,
    answer,
    prompt: (shown) => (
      <>
        <div className="hz duel-hz" lang={COURSE.lang}>
          {person} <span className="measure-gap">{shown || '＿＿'}</span>
        </div>
        <div className="muted">
          {PERSONS_DE[q.person]} · <strong lang={COURSE.lang}>{w.h}</strong> ({glossOf(w.id)})
        </div>
        {q.tense && (
          <div className="small">
            <span className="tag">{tense.name}</span> <span className="muted">{tense.hint}</span>
          </div>
        )}
      </>
    ),
  };
}

function SprintPlay({ id, onDone }: PlayProps & { id: 'artikel' | 'verben' }) {
  const qs = useMemo(() => sprintQuestions(id), [id]);
  const [i, setI] = useState(0);
  const [sel, setSel] = useState<string | null>(null);
  const [left, setLeft] = useState(SPRINT_MS);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const [missed, setMissed] = useState<string[]>([]);
  const over = useRef(false);
  const q = qs[i % qs.length];
  const view = sprintView(q);

  useClock((dt) => {
    if (!over.current) setLeft((l) => Math.max(0, l - dt));
  });
  useEffect(() => {
    if (left > 0 || over.current) return;
    over.current = true;
    onDone({ secs: SPRINT_MS / 1000, ...score, missed });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  // Nach der Rückmeldung weiter zur nächsten Frage
  useEffect(() => {
    if (!sel) return;
    const t = setTimeout(
      () => {
        setSel(null);
        setI((n) => n + 1);
      },
      sel === view.answer ? 220 : 900,
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel]);

  const choose = (o: string) => {
    if (sel || over.current) return;
    setSel(o);
    const ok = o === view.answer;
    setScore((s) => ({ right: s.right + (ok ? 1 : 0), total: s.total + 1 }));
    playSound(ok ? 'correct' : 'wrong');
    if (ok) return;
    vibrate(80);
    setMissed((m) => (m.includes(q.word) ? m : [...m, q.word]));
    setLeft((l) => Math.max(0, l - PENALTY_MS));
  };

  useDigits((n) => view.options[n] && choose(view.options[n]));

  return (
    <div className="screen blitz">
      <Header
        title={`${score.right} richtig`}
        onBack={leaveGame}
        right={<span className={`duel-clock ${left <= 10_000 ? 'bad-text' : ''}`}>{Math.ceil(left / 1000)} s</span>}
      />
      <ProgressBar value={left / SPRINT_MS} color="var(--tone4)" />
      <div className="card duel-q">
        <div className="small muted">{view.ask}</div>
        {view.prompt(sel && view.answer)}
      </div>
      <div className="options options-grid">
        {view.options.map((o, k) => (
          <button key={`${i}-${o}`} className={`option ${sel ? (o === view.answer ? 'correct' : o === sel ? 'wrong' : 'dim') : ''}`} onClick={() => choose(o)}>
            <span className="opt-num">{k + 1}</span>
            <span className="opt-label">
              <span className="hz opt-hz" lang={COURSE.lang}>
                {o}
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
