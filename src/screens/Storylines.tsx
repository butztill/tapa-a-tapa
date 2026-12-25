import { COURSE } from '@course';
import { useEffect, useState } from 'react';
import type { Mission } from '../data';
import { HeistScene } from '../components/HeistScene';
import { LoveScene } from '../components/LoveScene';
import { Header, Icon, ProgressBar } from '../components/common';
import { loveProgress } from '../lib/romance';
import { navigate } from '../lib/router';
import { getState, useAppState, type AppState } from '../lib/store';
import { STORYLINES, freshMissions, markStorySeen, prepRecord, storyCount, storyDone, storyNeed, storyOpen, storyRecord, storyline, type Storyline } from '../lib/storylines';
import { GameRow } from './Games';
import { LearnTabs, TopStats } from './Learn';

export const heistDone = (s: AppState) => storyline('raub').missions.map((m) => storyDone(s, 'raub', m));

/** Neu freigeschaltete Missionen: beim Öffnen der Seite merken, damit der Hinweis danach verschwindet */
export function useFreshMissions(line: Storyline): Mission[] {
  const [fresh] = useState(() => freshMissions(getState(), line));
  useEffect(() => markStorySeen(line, fresh), [line, fresh]);
  return fresh;
}

/** Alle Missionen einer Geschichte, unter jeder offenen die Vorbereitung mit ihren neuen Wörtern */
export function MissionList({ line, state, fresh }: { line: Storyline; state: AppState; fresh: Mission[] }) {
  return (
    <div className="list-group card">
      {line.missions.map((m) => {
        const open = storyOpen(state, line.kind, m);
        const rec = state.lessons[storyRecord(line.kind, m.unit)];
        const prep = state.lessons[prepRecord(line.kind, m.unit)];
        const n = m.prep?.length || 0;
        return (
          <div key={m.id} className="story-mission">
            <GameRow
              icon={open ? m.icon : '❔'}
              title={open ? m.title : 'Noch geheim'}
              desc={rec?.done ? 'Geschafft' : fresh.includes(m) ? 'Neu freigeschaltet' : 'Jetzt spielen'}
              need={!open && storyNeed(m)}
              stars={rec?.best}
              to={`/learn/${line.kind}/${m.unit}`}
            />
            {open && n > 0 && (
              <button className="prep-row" onClick={() => navigate(`/learn/vorbereitung/${line.kind}/${m.unit}`)}>
                <Icon name={prep?.done ? 'check' : 'cards'} size={18} />
                <span>
                  Vorbereitung: {n} {n === 1 ? 'neues Wort' : 'neue Wörter'}
                </span>
                <Icon name="chev" size={16} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Reiter „Geschichten“ unter Lernen */
export function StorylinesScreen() {
  const state = useAppState((s) => s);
  return (
    <div className="screen">
      <header className="home-head">
        <span className="brand-mark" role="img" aria-label={COURSE.name}>{COURSE.mark}</span>
        <TopStats />
      </header>
      <LearnTabs on="stories" />
      <p className="small muted center-text games-note">Mit deinem Fortschritt im Kurs werden neue Missionen frei. Alle sind freiwillig.</p>
      {STORYLINES.map((line) => {
        const done = storyCount(state, line);
        const fresh = freshMissions(state, line).length;
        return (
          <button key={line.kind} className="card story-card" onClick={() => navigate(line.path)}>
            {line.kind === 'date' ? <LoveScene love={loveProgress(state)} /> : <HeistScene done={heistDone(state)} />}
            <span className="story-card-head">
              <strong lang="es">{line.title}</strong>
              {fresh > 0 && <span className="next-badge">{fresh} neu</span>}
              <Icon name="chev" size={18} />
            </span>
            <span className="small muted">{line.desc}</span>
            <ProgressBar value={done / line.missions.length} />
            <span className="small muted">
              {done} von {line.missions.length} Missionen geschafft
            </span>
          </button>
        );
      })}
      <button className="link-btn" onClick={() => navigate('/read')}>
        Lesegeschichten findest du unter „Lesen“
      </button>
    </div>
  );
}

/** El gran golpe: Triana, ihre Planwand und die Missionen */
export function HeistScreen() {
  const state = useAppState((s) => s);
  const line = storyline('raub');
  const fresh = useFreshMissions(line);
  const done = heistDone(state);
  const past = line.missions.filter((_, i) => done[i]);
  const all = past.length === line.missions.length;
  return (
    <div className="screen">
      <Header title="El gran golpe" onBack={() => navigate('/geschichten')} />
      <div className="card love-now">
        <HeistScene done={done} />
        <h1>{all ? 'Der Coup des Jahrhunderts' : past.length ? 'Der Plan nimmt Form an' : 'Eine Luchsin mit einem Plan'}</h1>
        <p>
          {all
            ? 'Der Tresor ist leer, das Dorf hat seine Häuser zurück, und der Diamant ihrer Großmutter funkelt im Museum. Triana plant schon den nächsten Streich.'
            : 'Triana will den Banco Dorado ausrauben. Dort hält der Geier Don Baltasar den Diamanten ihrer Großmutter unter Verschluss. Bruno fährt, Pilar knackt Schlösser, und du sprichst mit allen, die euch im Weg stehen.'}
        </p>
        <p className="small muted">{all ? 'Alle Missionen sind geschafft.' : 'Jede geschaffte Mission hängt einen Zettel an die Planwand.'}</p>
      </div>
      <h3 className="section-title">Missionen</h3>
      <MissionList line={line} state={state} fresh={fresh} />
      {past.length > 0 && (
        <>
          <h3 className="section-title">Was bisher geschah</h3>
          <ol className="card love-line">
            {past.map((m) => (
              <li key={m.id} className="past">
                <span className="love-dot">{m.icon}</span>
                <span>
                  <strong>{m.title}</strong>
                  <span className="small muted block">{m.recap}</span>
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
