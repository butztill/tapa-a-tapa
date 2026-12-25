import { useEffect } from 'react';
import { LoveScene } from '../components/LoveScene';
import { Header, Icon } from '../components/common';
import { DATES, getUnit } from '../data';
import { itemUnlocked, unitItems } from '../lib/progress';
import { COUPLE, ENGAGED, STAGES, WEDDING, dateRecord, loveProgress, loveStage, stageTip } from '../lib/romance';
import { navigate } from '../lib/router';
import { markTipSeen, useAppState } from '../lib/store';
import { GameRow } from './Games';

/** Die Geschichte von Carlos und Pedro: wie nah sie sich sind, was schon war und welche Dates anstehen */
export function RomanceScreen() {
  const state = useAppState((s) => s);
  const love = loveProgress(state);
  const stage = loveStage(love);
  useEffect(() => {
    if (stage) markTipSeen(stageTip(stage));
  }, [stage]);
  const next = STAGES[stage + 1];
  const story = !next
    ? 'Und wenn sie nicht gestorben sind, essen sie noch heute Tapas.'
    : stage === ENGAGED
      ? 'Jetzt fehlt nur noch die Hochzeit.'
      : '';
  const missing = next ? Math.max(1, Math.ceil(next.from - love - 1e-6)) : 0;
  return (
    <div className="screen">
      <Header title="Carlos y Pedro" onBack={() => navigate('/')} />
      <div className="card love-now">
        <LoveScene love={love} />
        <h1>{STAGES[stage].title}</h1>
        <p>{STAGES[stage].text}</p>
        <p className="small muted">
          {story || `${stage < COUPLE ? 'Mit jeder Station im Kurs rücken die beiden ein Stück näher zusammen. ' : ''}${missing === 1 ? 'In dieser Einheit' : `Noch etwa ${missing} Einheiten, dann`} passiert wieder etwas.`}
        </p>
      </div>

      {stage === ENGAGED && (
        <button className="btn btn-primary btn-block" onClick={() => navigate(`/learn/date/${WEDDING.unit}/spiele`)}>
          Zur Hochzeit
        </button>
      )}

      <h3 className="section-title">Date-Missionen</h3>
      <p className="small muted games-note">Carlos ist schüchtern. Du flüsterst ihm auf Spanisch zu, was er sagen soll.</p>
      <div className="list-group card">
        {DATES.map((d) => {
          const unit = getUnit(d.unit)!;
          const open = itemUnlocked(state, unit, unitItems(unit).find((it) => it.kind === 'date')!);
          return (
            <GameRow
              key={d.id}
              icon={open ? d.icon : '❔'}
              title={open ? d.title : 'Noch geheim'}
              desc={state.lessons[dateRecord(d.unit)]?.done ? 'Geschafft' : 'Jetzt spielen'}
              need={!open && `Nach dem Test von „${unit.title}“`}
              stars={state.lessons[dateRecord(d.unit)]?.best}
              to={`/learn/date/${d.unit}/spiele`}
            />
          );
        })}
      </div>

      <h3 className="section-title">Was bisher geschah</h3>
      <ol className="card love-line">
        {STAGES.map((st, i) => (
          <li key={st.from} className={i === stage ? 'now' : i < stage ? 'past' : ''} aria-current={i === stage ? 'step' : undefined}>
            <span className="love-dot">{i <= stage ? '♥' : <Icon name="lock" size={12} />}</span>
            <span>
              <strong>{i <= stage ? st.title : '???'}</strong>
              <span className="small muted block">{i <= stage ? st.text : st.need || `Nach ${st.from} Einheiten`}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
