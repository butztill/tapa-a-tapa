import { COURSE } from '@course';
import { useEffect, useRef, useState } from 'react';
import { sentenceText, type Mission } from '../data';
import { evaluateAchievements, type Achievement } from '../lib/achievements';
import { catchPet, type PetCatch } from '../lib/pets';
import { prepQuestions } from '../lib/prep';
import { navigate } from '../lib/router';
import { playSound, vibrate } from '../lib/sound';
import { addXp, getState, markLesson } from '../lib/store';
import { prepRecord, storyMission, storyOpen, storyline, type StoryKind } from '../lib/storylines';
import { speak, stopSpeaking } from '../lib/tts';
import { AudioButton, ChineseText, Header, ProgressBar } from '../components/common';
import { StationDone } from '../components/StationDone';
import { StoryScene } from './Mission';

/** Kleiner Kurs vor einer Mission: erst die neuen Wörter ansehen, dann jedes in beiden Richtungen abfragen */
export function PrepScreen({ kind, unitId }: { kind: StoryKind; unitId: string }) {
  const mission = storyMission(kind, unitId);
  const [round, setRound] = useState(0);
  if (!mission?.prep?.length || !storyOpen(getState(), kind, mission))
    return (
      <div className="screen">
        <Header title="Vorbereitung" onBack={() => navigate(storyline(kind).path, true)} />
        <p className="muted">Hier gibt es gerade nichts vorzubereiten.</p>
      </div>
    );
  return <PrepPlay key={round} kind={kind} mission={mission} onRestart={() => setRound((r) => r + 1)} />;
}

function PrepPlay({ kind, mission, onRestart }: { kind: StoryKind; mission: Mission; onRestart: () => void }) {
  const words = mission.prep!;
  const line = storyline(kind);
  const [card, setCard] = useState(0);
  const [queue, setQueue] = useState(() => prepQuestions(mission, line.missions));
  const [at, setAt] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [answered, setAnswered] = useState(false);
  const [done, setDone] = useState<{ stars: number; xp: number; pet: PetCatch; achievements: Achievement[] } | null>(null);
  const mistakes = useRef(0);
  const start = useRef(Date.now());
  const learning = card < words.length;
  const word = words[card];
  const q = queue[at];

  useEffect(() => {
    if (!getState().settings.autoplay) return;
    if (learning) void speak(word.h);
    else if (q?.dir === 'es') void speak(q.word.h);
  }, [learning, word, q]);
  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    if (!answered) return;
    const t = setTimeout(() => {
      if (at + 1 < queue.length) {
        setAt(at + 1);
        setWrong([]);
        setAnswered(false);
        return;
      }
      const stars = mistakes.current === 0 ? 3 : mistakes.current <= 2 ? 2 : 1;
      const xp = 5 + words.length;
      markLesson(prepRecord(kind, mission.unit), stars);
      addXp(xp, Math.round((Date.now() - start.current) / 1000), queue.length + mistakes.current, queue.length);
      playSound('complete');
      setDone({ stars, xp, pet: catchPet(), achievements: evaluateAchievements() });
    }, 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answered]);

  const choose = (o: string) => {
    if (answered || wrong.includes(o)) return;
    if (o === q.answer) {
      playSound('correct');
      if (q.dir === 'de' && getState().settings.autoplay) void speak(q.word.h);
      setAnswered(true);
      return;
    }
    playSound('wrong');
    vibrate(80);
    mistakes.current++;
    // Falsch beantwortet: Das Wort kommt am Ende noch einmal
    if (!wrong.length) setQueue((l) => [...l, q]);
    setWrong((w) => [...w, o]);
  };

  if (done)
    return (
      <StationDone
        glyph={mission.icon}
        title="Bereit für die Mission!"
        figure={<StoryScene kind={kind} />}
        text={mission.title}
        stars={done.stars}
        stats={[
          { cls: 'xp', label: 'XP', value: `+${done.xp}` },
          { cls: 'acc', label: 'Wörter', value: words.length },
          { cls: 'time', label: 'Fehlgriffe', value: mistakes.current },
        ]}
        achievements={done.achievements}
        pet={done.pet}
        flow={false}
        exit={`/learn/${kind}/${mission.unit}`}
        next="Zur Mission"
        onRestart={onRestart}
      />
    );

  return (
    <div className="screen mission">
      <Header title="Vorbereitung" onBack={() => navigate(line.path, true)} />
      <ProgressBar value={(card + at) / (words.length + queue.length)} />
      {learning ? (
        <>
          <div className="card prep-word">
            <span className="small muted">
              Neues Wort {card + 1} von {words.length}
            </span>
            <strong lang={COURSE.lang}>{word.h}</strong>
            <AudioButton text={word.h} size="lg" />
            <span>{word.g}</span>
            <hr />
            <ChineseText tokens={word.ex.tokens} />
            <span className="small muted">{word.ex.de}</span>
            <AudioButton text={sentenceText(word.ex)} size="sm" />
          </div>
          <button className="btn btn-primary btn-block" onClick={() => setCard(card + 1)}>
            {card + 1 < words.length ? 'Weiter' : 'Jetzt üben'}
          </button>
        </>
      ) : (
        <>
          <div className="card prep-word">
            <span className="small muted">{q.dir === 'es' ? 'Was bedeutet das?' : 'Wie heißt das auf Spanisch?'}</span>
            <strong lang={q.dir === 'es' ? COURSE.lang : 'de'}>{q.dir === 'es' ? q.word.h : q.word.g}</strong>
            {q.dir === 'es' && <AudioButton text={q.word.h} size="lg" />}
          </div>
          <div className="options options-text">
            {q.options.map((o, i) => (
              <button key={`${at}-${o}`} className={`option ${wrong.includes(o) ? 'wrong' : ''} ${answered && o === q.answer ? 'correct' : ''}`} disabled={wrong.includes(o)} onClick={() => choose(o)}>
                <span className="opt-num">{i + 1}</span>
                <span className="opt-label" lang={q.dir === 'de' ? COURSE.lang : 'de'}>
                  {o}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
