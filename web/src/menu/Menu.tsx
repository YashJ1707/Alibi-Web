// The title screen and what hangs off it. Which screen is showing is the menu's own business.
import { useEffect, useId, useRef, useState } from 'react';
import type { CaseSummary } from '../api.ts';
import { Cover } from '../components/Cover.tsx';
import type { Audio } from '../components/Game.tsx';
import { Leave } from '../components/Leave.tsx';
import type { CaseRecord, Records } from '../records.ts';
import type { Resume } from '../state.ts';
import { Desk } from './Desk.tsx';
import './menu.css';
import '../components/events.css';

/** The rain on the window, under the menu. */
const RAIN = 0.5;

type Screen = 'home' | 'new' | 'how' | 'settings' | 'records';

const TITLES: Record<Screen, string> = { home: 'Alibi', new: 'New case', how: 'How to play', settings: 'Settings', records: 'Case records' };

const HOW_TO_PLAY: [string, string][] = [
  ['Search', 'Look around the house and pick things up. Searching is free, as often as you like.'],
  ['Question', 'Choose a suspect and ask in your own words. You have only so many questions, so choose them well.'],
  ['Show', 'Put evidence or a statement in front of someone with a question, and see what they make of it.'],
  ['Watch', 'Suspects lie. When you end an interrogation they may talk among themselves, and stories change.'],
  ['Orders and words', 'In some cases you may give a constable an order as you end an interrogation: guard one person, keep two apart, or listen in on two. It covers only what happens as you leave, so next time needs a new order. In some you may also tell a suspect that another has named them. It may be a lie, and it cannot be taken back.'],
  ['Keep track', 'Leads list what you still need to know. The notebook holds what you have found and heard, and the board is yours to pin it on.'],
  ['Close the case', 'Accuse one person, with a motive, or get the culprit to confess. Either ends the case. A wrong accusation costs you questions, and you do not get many tries.'],
];

const HOW_SOLVED = { confession: 'by confession', accusation: 'by accusation' };

function standing(record: CaseRecord | undefined): string {
  if (!record) return 'Not played';
  return record.rank && record.how ? `${record.rank}, solved ${HOW_SOLVED[record.how]}` : 'Unsolved';
}

interface Props {
  cases: CaseSummary[];
  resume: Resume | null;
  /** A case to ask about, because an unfinished game turned up when it was chosen. */
  ask: string | null;
  records: Records;
  error: string | null;
  audio?: Audio;
  onChoose: (caseId: string, replacing?: string) => void;
  onStay: () => void;
  onContinue: (gameId: string) => void;
}

export function Menu({ cases, resume, ask, records, error, audio, onChoose, onStay, onContinue }: Props) {
  const [screen, setScreen] = useState<Screen>('home');
  /** A case chosen while another is unfinished. */
  const [asking, setAsking] = useState<string | null>(null);
  const id = `m${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), [screen]);
  const ambience = audio?.onAmbience;
  useEffect(() => {
    ambience?.('rain', RAIN);
    return () => ambience?.(null);
  }, [ambience]);

  const replacing = asking ?? ask;
  const closeQuestion = () => {
    setAsking(null);
    if (ask !== null) onStay();
  };

  const best = (caseId: string) => (Object.hasOwn(records, caseId) ? records[caseId] : undefined);
  const entry = (to: Screen) => <button type="button" className="entry" onClick={() => setScreen(to)}>{TITLES[to]}</button>;

  return (
    <main className={`menu menu-${screen}`} tabIndex={-1}
      onKeyDown={(e) => { if (e.key === 'Escape' && !e.repeat && screen !== 'home') { e.preventDefault(); setScreen('home'); } }}>
      <svg className="menu-desk" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Desk id={id} /></svg>
      <div className="menu-column">
        {screen !== 'home' && <button type="button" className="menu-back" onClick={() => setScreen('home')}>Back</button>}
        <h1 ref={heading} tabIndex={-1} data-home>{TITLES[screen]}</h1>
        {error && <p className="error" role="alert">{error}</p>}

        {screen === 'home' && (
          <>
            <p className="tagline">Question them. Check their stories. Name who did it.</p>
            <nav aria-label="Main menu">
              <ul className="entries">
                {resume && (
                  <li>
                    <button type="button" className="entry continue" onClick={() => onContinue(resume.id)} aria-labelledby={`${id}-go`} aria-describedby={`${id}-where`}>
                      <span id={`${id}-go`}>Continue</span>
                      <small id={`${id}-where`}>{resume.title}, {resume.questionsLeft} {resume.questionsLeft === 1 ? 'question' : 'questions'} left</small>
                    </button>
                  </li>
                )}
                <li>{entry('new')}</li>
                <li>{entry('how')}</li>
                <li>{entry('settings')}</li>
                <li>{entry('records')}</li>
              </ul>
            </nav>
          </>
        )}

        {screen === 'new' && (
          <>
            {cases.length === 0 && <p>There are no cases to play.</p>}
            <ul className="files">
              {cases.map((c) => {
                const rank = best(c.id)?.rank;
                return (
                  <li key={c.id}>
                    <button type="button" className="file" onClick={() => (resume ? setAsking(c.id) : onChoose(c.id))}
                      aria-labelledby={`${id}-case-${c.id}`} aria-describedby={`${id}-about-${c.id}`}>
                      <Cover caseId={c.id} />
                      <span className="file-words">
                        <strong id={`${id}-case-${c.id}`}>{c.title}</strong>
                        <span id={`${id}-about-${c.id}`}>
                          <span>{c.tagline}</span>
                          {c.basedOn && <small>{c.basedOn}</small>}
                          {c.warning && <small className="content-warning">Content warning: {c.warning}</small>}
                          {rank && <small className="best">Best: {rank}</small>}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        {screen === 'how' && (
          <dl className="howto">
            {HOW_TO_PLAY.map(([what, how]) => <div key={what}><dt>{what}</dt><dd>{how}</dd></div>)}
          </dl>
        )}

        {screen === 'settings' && audio && (
          <ul className="switches">
            <li>
              <button type="button" aria-pressed={!audio.muted} aria-label="Sound" onClick={audio.onMute}>Sound: {audio.muted ? 'off' : 'on'}</button>
              <p>Rain, footsteps, paper and the rest.</p>
            </li>
            {audio.onVoice && (
              <li>
                <button type="button" aria-pressed={audio.voiceOn === true} aria-label="Voice" onClick={audio.onVoice}>Voice: {audio.voiceOn ? 'on' : 'off'}</button>
                <p>Suspects speak their lines. Used when suspect voices are installed.</p>
              </li>
            )}
          </ul>
        )}

        {screen === 'records' && (
          <dl className="records">
            {cases.map((c) => <div key={c.id}><dt>{c.title}</dt><dd>{standing(best(c.id))}</dd></div>)}
          </dl>
        )}
      </div>
      {replacing !== null && resume && (
        <Leave title={resume.title} onStay={closeQuestion} onLeave={() => { closeQuestion(); onChoose(replacing, resume.id); }} />
      )}
    </main>
  );
}
