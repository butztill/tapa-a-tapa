import { Coin } from './Tokens';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Carlos } from './Carlos';
import { Couple, Pedro } from './Pedro';
import { COUPLE, MARRIED, MET, currentStage } from '../lib/romance';
import { navigate } from '../lib/router';
import { Icon } from './common';
import type { PetCatch } from '../lib/pets';
import { PetReveal } from './PetReveal';
import type { Achievement } from '../lib/achievements';

/** Ergebnisseite oben anfangen: Der Knopf bekommt den Fokus, ohne dass die Seite zu ihm hinunterspringt */
export function useFocusFromTop() {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    button.current?.focus({ preventScroll: true });
  }, []);
  return button;
}

/** Wer mitjubelt: anfangs nur Carlos, später abwechselnd auch Pedro und am Ende beide zusammen */
function pickFan() {
  const stage = currentStage();
  const fans = [<Carlos pose="cheer" />, ...(stage >= MET ? [<Pedro pose="cheer" />] : []), ...(stage >= COUPLE ? [<Couple married={stage >= MARRIED} />] : [])];
  return fans[Math.floor(Math.random() * fans.length)];
}

/** Carlos oder Pedro freut sich mit, Carlos tröstet; daneben die Münze zur Übung */
export function DoneFigure({ glyph, happy }: { glyph: string; happy: boolean }) {
  const [fan] = useState(pickFan);
  return (
    <div className="done-figure">
      {happy ? fan : <Carlos pose="sad" />}
      <Coin c={glyph} />
    </div>
  );
}

/** Abschluss einer Extra-Station (Mission, Blitzrunde) */
export function StationDone({
  glyph,
  title,
  text,
  stars,
  stats,
  achievements,
  pet,
  flow,
  exit,
  onRestart,
  next: label = 'Weiter',
  figure,
  children,
}: {
  /** Zeichen auf der Münze */
  glyph: string;
  title: string;
  text: string;
  /** 0 = nicht geschafft */
  stars: number;
  stats: { cls: 'xp' | 'acc' | 'time'; label: string; value: ReactNode }[];
  achievements: Achievement[];
  /** Belohnung für eine geschaffte Runde */
  pet?: PetCatch;
  flow: boolean;
  exit: string;
  onRestart: () => void;
  /** Beschriftung des Hauptknopfs */
  next?: string;
  /** ersetzt die jubelnde Figur */
  figure?: ReactNode;
  children?: ReactNode;
}) {
  const next = useFocusFromTop();
  return (
    <div className="session-done">
      {figure ?? <DoneFigure glyph={glyph} happy={stars > 0} />}
      <h1>{title}</h1>
      <p className="muted">{text}</p>
      {stars > 0 && (
        <div className="stars-big" role="img" aria-label={`${stars} von 3 Sternen`}>
          {[1, 2, 3].map((i) => (
            <span key={i} className={i <= stars ? 'on' : ''}>
              <Icon name="star" size={40} />
            </span>
          ))}
        </div>
      )}
      <div className="done-stats">
        {stats.map((s) => (
          <div key={s.label} className={`stat-box ${s.cls}`}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
          </div>
        ))}
      </div>
      {pet && <PetReveal got={pet} />}
      {children}
      {achievements.length > 0 && (
        <div className="done-ach">
          {achievements.map((a) => (
            <div key={a.id} className="ach-toast">
              <Coin c={a.icon} />
              <div>
                <strong>Erfolg freigeschaltet: {a.title}</strong>
                <div className="small muted">{a.desc}</div>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="done-actions">
        <button className="btn btn-block" onClick={onRestart}>
          Nochmal spielen
        </button>
        <button ref={next} className="btn btn-primary btn-block" onClick={() => navigate(flow ? '/learn/today' : exit, true)}>
          {label}
        </button>
      </div>
    </div>
  );
}
