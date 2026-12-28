// The opening, played like a film's: a title card, then one shot for each panel, before the player
// walks in. Every movement is CSS, so that pausing is one class; the clock here only says when to go on.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import type { PlayerView } from '../../../engine/view.ts';
import { Portrait } from '../art/Portrait.tsx';
import { revealAt, sentences, shotMs } from '../opening/timing.ts';
import { artFor, drawn } from '../scene/cases/index.ts';
import { Cover } from './Cover.tsx';
import type { Audio } from './Game.tsx';
import '../opening/opening.css';
import './events.css';

interface Props {
  view: PlayerView;
  audio?: Audio;
  onOpen: () => void;
  /** Back to the main menu. */
  onLeave: () => void;
}

type Panel = PlayerView['intro'][number];

/** Who a panel is about, in its order. With no picture of them, their faces stand in for it. */
export function People({ view, panel }: { view: PlayerView; panel: Panel }) {
  const people = (panel.suspectIds ?? []).flatMap((id) => view.suspects.filter((s) => s.id === id));
  if (!people.length) return null;
  const pictured = drawn(artFor(view.caseId).intro, panel.art) !== undefined;
  return (
    <ul className={pictured ? 'intro-people pictured' : 'intro-people'}>
      {people.map((s, i) => (
        <li key={s.id} style={{ '--n': i } as CSSProperties}>
          {!pictured && <Portrait look={s.look} mood={s.mood} />}
          <strong>{s.name}</strong>
          <small>{s.role}</small>
        </li>
      ))}
    </ul>
  );
}

const asks = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const unseen = () => typeof document !== 'undefined' && document.visibilityState === 'hidden';

export function Intro({ view, audio, onOpen, onLeave }: Props) {
  const panels = view.intro.length ? view.intro : [{ id: 'brief', title: view.title, text: view.brief.text }];
  /** 0 is the title card; panel n is at n. */
  const [index, setIndex] = useState(0);
  const panel = index === 0 ? null : panels[index - 1]!;
  const last = index === panels.length;
  const length = shotMs(panel ? panel.text : `${view.title}. ${view.basedOn ?? ''} ${view.warning ?? ''}`);
  /** Without movement nothing goes on by itself, and every word is there at once. */
  const [still] = useState(asks);
  const [paused, setPaused] = useState(false);
  /** Come to while paused: shown whole, for there is nothing playing to bring it in. */
  const [set, setSet] = useState(false);
  const [away, setAway] = useState(unseen);
  const held = paused || away;

  useEffect(() => {
    const change = () => setAway(unseen());
    window.addEventListener('visibilitychange', change);
    return () => window.removeEventListener('visibilitychange', change);
  }, []);

  /** What is left of this shot: time already spent counts. */
  const left = useRef(length);
  useEffect(() => { left.current = length; }, [index, length]);
  useEffect(() => {
    if (still || held || last) return;
    const from = Date.now();
    const timer = setTimeout(() => setIndex(index + 1), left.current);
    return () => {
      clearTimeout(timer);
      left.current -= Date.now() - from;
    };
  }, [index, held, still, last]);

  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), [index]);

  const ambience = audio?.onAmbience;
  const weather = artFor(view.caseId).ambience ?? 'night';
  useEffect(() => {
    ambience?.(weather);
    return () => ambience?.(null);
  }, [ambience, weather]);

  const shown = useRef(index);
  const cut = audio?.onCut;
  useEffect(() => {
    if (shown.current === index) return;
    shown.current = index;
    cut?.();
  }, [index, cut]);

  const next = useCallback(() => {
    setSet(paused);
    setIndex((i) => Math.min(i + 1, panels.length));
  }, [panels.length, paused]);
  const back = () => {
    setSet(paused);
    setIndex((i) => Math.max(i - 1, 0));
  };
  const pause = () => {
    setPaused(!paused);
    setSet(false);
  };

  function key(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    // A key held down acts once, on a button too.
    if (e.repeat) {
      if ([' ', 'Enter', 'ArrowLeft', 'ArrowRight', 'Escape'].includes(e.key)) e.preventDefault();
      return;
    }
    // Space on a button is that button's press, and nothing else.
    if (e.key === ' ' && (e.target as HTMLElement).closest('button')) return;
    if (e.key === 'Escape') onOpen();
    else if (e.key === 'ArrowRight' || e.key === ' ') next();
    else if (e.key === 'ArrowLeft') back();
    else return;
    e.preventDefault();
  }

  const pictured = panel !== null && drawn(artFor(view.caseId).intro, panel.art) !== undefined;
  const parts = panel ? sentences(panel.text) : [];
  const at = revealAt(parts);
  const classes = ['intro', panel ? '' : 'title-card', held ? 'paused' : '', set ? 'set' : '', last ? 'waits' : '', pictured && panel?.suspectIds?.length ? 'group' : ''];

  return (
    <main className={classes.filter(Boolean).join(' ')} tabIndex={-1} onKeyDown={key} style={{ '--shot': `${length}ms` } as CSSProperties}>
      <div key={`picture-${index}`} className={`intro-picture intro-shot ${index % 2 ? 'closer' : 'farther'}`} onClick={next}>
        {panel && <div className="intro-frame"><Cover caseId={view.caseId} picture={panel.art} fill /></div>}
      </div>
      <div className="intro-words">
        <h1 key={`title-${index}`} ref={heading} tabIndex={-1} data-home className="intro-shot">{panel ? panel.title : view.title}</h1>
        <div key={`words-${index}`} className="intro-shot">
          {panel
            ? <p className="intro-text" aria-hidden="true">{parts.map((part, i) => <span key={i} style={{ animationDelay: `${at[i]}ms` }}>{part} </span>)}</p>
            : view.basedOn && <p className="based" aria-hidden="true">{view.basedOn}</p>}
          {!panel && view.warning && <p className="content-warning" aria-hidden="true">Content warning: {view.warning}</p>}
          {panel && <People view={view} panel={panel} />}
        </div>
      </div>
      <p className="sr-only" role="status">{panel ? panel.text : [view.basedOn, view.warning && `Content warning: ${view.warning}`].filter(Boolean).join(' ')}</p>
      <div className="intro-controls">
        {/* Two buttons, not one reworded: a double click on "Back" must not leave. */}
        {index === 0
          ? <button key="menu" type="button" onClick={(e) => { if (e.detail <= 1) onLeave(); }}>Main menu</button>
          : <button key="back" type="button" onClick={back}>Back</button>}
        {!still && !last && <button type="button" onClick={pause}>{paused ? 'Play' : 'Pause'}</button>}
        <span className="intro-step">{index > 0 && `${index} of ${panels.length}`}</span>
        {!last && <button type="button" onClick={next}>Next</button>}
        {/* A fast click on "Next" must not open the case. */}
        {!last && <button type="button" onClick={(e) => { if (e.detail <= 1) onOpen(); }}>Skip</button>}
        {last && <button type="button" className="primary" onClick={(e) => { if (e.detail <= 1) onOpen(); }}>Open the case</button>}
      </div>
    </main>
  );
}
