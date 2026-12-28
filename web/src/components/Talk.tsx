import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { PlayerView } from '../../../engine/view.ts';
import { Bust } from '../art/Portrait.tsx';
import { MAX_QUESTION } from '../state.ts';
import type { Notice, UiState } from '../state.ts';
import type { Mouth, Speech, SpeechDriver } from '../speaking.ts';
import { useSpeech } from '../useSpeech.ts';
import { Drama, isDramatic, waitsForLine } from './Drama.tsx';
import { Thumb } from './Evidence.tsx';
import { LeadNews } from './Leads.tsx';
import { follows, saidUpTo } from './rules.ts';
import { itemName, moodWords, shortName } from './names.ts';
import { Plant, plantable } from './Plant.tsx';
import { Told, toldClass } from './Told.tsx';
import type { Suspect } from './names.ts';

export interface TalkActions {
  draft: (suspectId: string, text: string) => void;
  attach: (suspectId: string, id: string) => void;
  talk: (suspectId: string) => void;
  end: (place: string) => void;
  leave: () => void;
  notebook: (open: boolean) => void;
  newsRead: () => void;
  /** From the confession to the closing scene. */
  takeIn: () => void;
  /** Tells the suspect that another has named them. */
  plant: (suspectId: string, about: string) => void;
  /** The answer has been read: on to what came of it. */
  readOn: () => void;
}

interface Props {
  view: PlayerView;
  state: UiState;
  suspect: Suspect;
  /** The place the talk is happening in. */
  place: string;
  actions: TalkActions;
  onMouth?: (suspectId: string) => void;
  /** A stamp has just fallen. */
  onStamp?: (kind: Notice['kind']) => void;
  /** Says the lines aloud; without it they are only shown. */
  voice?: SpeechDriver;
  /** The newest line can be asked for again. */
  canReplay?: boolean;
  /** Extra controls beside the question box, such as the microphone. */
  extra?: ReactNode;
  /** A death or the reveal is waiting for the player to go on to it. */
  waiting?: boolean;
}

/** Openers that give nothing away. */
const starters = (night?: string) => ['How are you holding up this morning?', night ? `Where were you on ${night}?` : 'Where were you last night?', 'What did you see or hear?', 'How did you get on with the others?', 'Is there anything you have left out?'];

interface VoiceProps {
  line: string | null;
  instant: boolean;
  driver?: SpeechDriver;
  speaker: string;
  exchange: number;
  onMouth: (mouth: Mouth) => void;
  onSpeech: (speech: Speech) => void;
}

/**
 * The only place a line is played. Keyed by exchange, so the same words twice running play twice;
 * unmounting it stops them.
 */
function Voice({ line, instant, driver, speaker, exchange, onMouth, onSpeech }: VoiceProps) {
  const { chars, mouth, speaking, heard, skip } = useSpeech(line, { instant, onMouth, driver, speaker, exchange });
  // Before paint, so a new line never flashes up whole.
  useLayoutEffect(() => onSpeech({ chars, mouth, speaking, heard, skip }), [chars, mouth, speaking, heard, skip, onSpeech]);
  return null;
}

export function Talk({ view, state, suspect, place, actions, onMouth, voice, canReplay, extra, onStamp, waiting: happened }: Props) {
  const who = shortName(suspect);
  const draft = state.drafts[suspect.id] ?? '';
  const attached = state.attached[suspect.id] ?? [];
  const history = view.transcripts[suspect.id] ?? [];
  const asking = state.pending?.kind === 'talk' ? state.pending : null;
  const busy = state.pending !== null;
  const spent = view.questionsLeft === 0;
  const interrogating = view.activeSuspectId === suspect.id;
  // The case has just ended here: nothing is left to do but hear it out.
  const confessed = state.finale === 'room';

  // A line is played once: only when it arrives while we watch, never again after a failed question.
  const said = useRef(history.length);
  said.current = saidUpTo(said.current, history.length, asking !== null);
  const latest = asking ? null : history.at(-1)?.line ?? null;
  const isNew = history.length > said.current;
  const [played, setPlayed] = useState<{ index: number; speech: Speech } | null>(null);
  const index = history.length;
  const current = useRef(index);
  current.current = index;
  const report = useRef((speech: Speech) => setPlayed({ index: current.current, speech }));
  // Until the voice has reported on this line: nothing of a new one, all of an old one.
  const speech: Speech = played?.index === index ? played.speech
    : { chars: isNew ? 0 : latest?.length ?? 0, mouth: 'rest', speaking: false, skip: () => {} };
  // Asked to hear the newest line again: it is played afresh, with the words left standing.
  const [again, setAgain] = useState({ index: 0, times: 0 });
  const times = again.index === index ? again.times : 0;
  // A question that fails brings the same line back; that must not play it.
  useEffect(() => {
    if (asking) setAgain({ index: 0, times: 0 });
  }, [asking]);
  const skip = useRef(speech.skip);
  skip.current = speech.skip;

  const log = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const stuck = useRef(true);
  const lastTop = useRef(0);
  const spoken = asking !== null || times > 0 || speech.chars >= (latest?.length ?? 0);
  const finished = !speech.speaking && speech.chars >= (latest?.length ?? 0);
  // What is said about the line waits for its end, and hearing it again does not take that back.
  const [saidOut, setSaidOut] = useState(-1);
  const through = !asking && (saidOut === index || (finished && speech.heard !== false));
  useEffect(() => {
    if (through) setSaidOut(index);
  }, [through, index]);
  // The way on comes with the confession's stamp, which may have to wait for another to clear.
  const [sealed, setSealed] = useState(false);
  const [planting, setPlanting] = useState(false);
  const goOn = useRef<HTMLButtonElement>(null);
  // Something has happened: the question box gives way to the one way on, once the line is out.
  const holdUp = happened === true && !confessed && !busy;
  useEffect(() => {
    if (holdUp && through) goOn.current?.focus({ preventScroll: true });
  }, [holdUp, through]);
  const stamped = (kind: Notice['kind']) => {
    if (kind === 'confession') setSealed(true);
    onStamp?.(kind);
  };
  const wayOn = confessed && through && (sealed || !state.fresh.some((n) => n.kind === 'confession'));
  const custody = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (wayOn) custody.current?.focus({ preventScroll: true });
  }, [wayOn]);
  // What the player showed is stamped at once; what the suspect says, once it has been said.
  const atOnce = state.fresh.filter((n) => isDramatic(n) && !waitsForLine(n));
  const stamps = through ? [...atOnce, ...state.fresh.filter(waitsForLine)] : atOnce;
  const notices = state.fresh.filter((n) => (waitsForLine(n) ? through : n.kind === 'broken' || spoken));
  // A thing is held out once the words that go with it have been said, and only while we watch.
  const [putAway, setPutAway] = useState(0);
  const told = !isNew || finished || times > 0;
  const given = isNew && told && !confessed && putAway !== index
    ? view.notebook.clues.filter((c) => history.at(-1)!.revealedIds.includes(c.id)) : [];
  // Nothing to read yet: the voice is still being made.
  const waiting = speech.speaking && speech.chars === 0 && times === 0;
  // A new question, answer or planted word is followed again, wherever the player had scrolled to.
  const plants = state.planted.length;
  useEffect(() => { stuck.current = true; }, [history.length, asking, plants]);
  useEffect(() => {
    if (log.current && stuck.current) log.current.scrollTop = log.current.scrollHeight;
  }, [history.length, asking, state.fresh.length, speech.chars, spoken, through, plants]);
  // Disabling the box while waiting drops focus; give it back. Phones are left alone, so no keyboard jumps up.
  useEffect(() => {
    if (!busy && window.matchMedia('(pointer: fine)').matches) box.current?.focus({ preventScroll: true });
  }, [busy]);
  // While this is true, a key that skips the line must do nothing else: a button is about to take the focus.
  const holding = useRef(false);
  holding.current = confessed && !through;
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest('textarea, input, button, dialog');
      if (e.key === 'Escape' || (!typing && (e.key === ' ' || e.key === 'Enter'))) {
        if (holding.current && !typing) e.preventDefault();
        skip.current();
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  const send = () => {
    if (!busy && !spent && draft.trim()) actions.talk(suspect.id);
  };
  const earlier = asking ? history : history.slice(0, -1);
  const last = asking ? null : history.at(-1);
  const planted = state.planted.filter((p) => p.to === suspect.id);
  const nameOf = (id: string) => {
    const other = view.suspects.find((s) => s.id === id);
    return other ? shortName(other) : 'someone';
  };
  const notice = (n: Notice) => <p key={n.id} className={`notice ${n.kind}${toldClass(n) ? ` ${toldClass(n)}` : ''}`}><Told notice={n} /></p>;
  /** What the inspector had said by the time this much had passed. */
  const deeds = (at: number) => planted.filter((p) => p.after === at)
    .map((p) => (
      <Fragment key={p.about}>
        <p className="deed">You tell {who} that {nameOf(p.about)} has named them.</p>
        {/* While it is new it is shown at the foot of the talk, with the rest of the news. */}
        {view.notices.filter((n) => p.notices?.includes(n.id) && !state.fresh.some((f) => f.id === n.id)).map(notice)}
      </Fragment>
    ));
  const handed = (ids: string[]) => ids.length > 0 && <p className="shown">{who} gave you: {ids.map((id) => itemName(view, id)).join(' / ')}</p>;
  const shown = (ids: string[]) => ids.length > 0 && <p className="shown">You showed: {ids.map((id) => itemName(view, id)).join(' / ')}</p>;

  return (
    <main className="talk-screen" aria-label={`Questioning ${suspect.name}`}>
      <Voice key={`${index}:${times}`} line={latest} instant={!isNew && times === 0} driver={voice} speaker={suspect.id} exchange={index - 1} onSpeech={report.current}
        onMouth={(m) => { if (m !== 'rest') onMouth?.(suspect.id); }} />
      <section className="sitter">
        <div className="bust">
          <Bust look={suspect.look} mood={suspect.mood} mouth={speech.mouth} speaking={speech.speaking}
            label={`${suspect.name}, looking ${moodWords[suspect.mood]}`} />
        </div>
        <div className="nameplate">
          <h2 tabIndex={-1} data-home>{suspect.name}</h2>
          <p className="role">{suspect.role}, {suspect.age}</p>
          <p className="bio">{suspect.intro}</p>
        </div>
        {given.length > 0 && (
          <div className="given">
            {given.map((c) => (
              <div key={c.id} className="given-thing">
                <Thumb clue={c} />
                <p><b>{who} hands you</b> {c.name}</p>
              </div>
            ))}
            <button type="button" onClick={() => { setPutAway(index); box.current?.focus(); }}>Put it away</button>
          </div>
        )}
      </section>

      <section className="talk">
        <div className="log" ref={log}
          onScroll={(e) => {
            const el = e.currentTarget;
            stuck.current = follows(stuck.current, lastTop.current, { top: el.scrollTop, height: el.scrollHeight, window: el.clientHeight });
            lastTop.current = el.scrollTop;
          }} tabIndex={0} role="group" aria-label={`Your conversation with ${who}`}>
          {history.length === 0 && !asking && planted.length === 0 && <p className="quiet">{who} waits for your first question.</p>}
          {earlier.map((h, i) => (
            <div key={i} className="exchange">
              {deeds(i)}
              <p className="you"><b>You</b> {h.question}</p>
              {shown(h.shownIds)}
              <p className="them"><b>{who}</b> {h.line}</p>
              {handed(h.revealedIds)}
            </div>
          ))}
          {(asking || last) && (
            <div className="exchange now">
              {deeds(earlier.length)}
              <p className="you"><b>You</b> {(asking ?? last)!.question}</p>
              {shown((asking ?? last)!.shownIds)}
              {asking
                ? <p className="thinking">{who} is choosing the words<span aria-hidden="true" className="dots"><i>.</i><i>.</i><i>.</i></span></p>
                : (
                  <p className="them say" onClick={speech.skip}>
                    <b>{who}</b>{' '}
                    <span aria-hidden="true">{times > 0 ? last!.line : last!.line.slice(0, speech.chars)}</span>
                    {waiting && <span aria-hidden="true" className="dots"><i>.</i><i>.</i><i>.</i></span>}
                    <span className="sr-only">{last!.line}</span>
                  </p>
                )}
              {last && told && handed(last.revealedIds)}
              {!asking && canReplay && (
                <button type="button" className={finished ? 'again' : 'again unready'} onClick={() => setAgain({ index, times: times + 1 })}>Hear again</button>
              )}
            </div>
          )}
          {deeds(history.length)}
          {notices.map(notice)}
        </div>
        <div className="sr-only" aria-live="polite">
          {isNew && latest !== null && <p key={history.length}>{who}: {latest}</p>}
          {state.fresh.filter((n) => through || !waitsForLine(n)).map((n) => <p key={n.id}>{n.text}</p>)}
          {given.map((c) => <p key={c.id}>{who} hands you: {c.name}</p>)}
        </div>
        {!asking && told && !confessed && !state.boardOpen && <LeadNews news={state.news} onRead={actions.newsRead} />}

        {state.error && <p className="error" role="alert">{state.error}</p>}

        {confessed ? (
          <div className="custody">
            {wayOn && (
              <button type="button" ref={custody} className="primary"
                // Neither a held key nor the second half of a double click counts as pressing it.
                onKeyDown={(e) => { if (e.repeat) e.preventDefault(); }}
                onClick={(e) => { if (e.detail <= 1) actions.takeIn(); }}>Take {who} into custody</button>
            )}
          </div>
        ) : holdUp ? (
          <div className="custody">
            {through && (
              <button type="button" ref={goOn} className="primary"
                onKeyDown={(e) => { if (e.repeat) e.preventDefault(); }}
                onClick={(e) => { if (e.detail <= 1) actions.readOn(); }}>Carry on</button>
            )}
          </div>
        ) : (
        <form className="composer" onSubmit={(e) => { e.preventDefault(); send(); }}>
          {attached.length > 0 && (
            <ul className="attached" aria-label="Showing with this question">
              {attached.map((id) => (
                <li key={id}>
                  <button type="button" disabled={busy} onClick={() => { actions.attach(suspect.id, id); box.current?.focus(); }} aria-label={`Do not show: ${itemName(view, id)}`}>
                    <span>{itemName(view, id)}</span><b aria-hidden="true">×</b>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {!draft && !busy && !spent && (
            <ul className="starters" aria-label="Ways to begin">
              {starters(view.night).map((text) => (
                <li key={text}><button type="button" onClick={() => { actions.draft(suspect.id, text); box.current?.focus(); }}>{text}</button></li>
              ))}
            </ul>
          )}
          <label htmlFor="question" className="sr-only">Your question for {who}</label>
          <textarea id="question" ref={box} rows={2} maxLength={MAX_QUESTION} value={draft} disabled={busy || spent}
            placeholder={`Ask ${who}...`}
            onChange={(e) => actions.draft(suspect.id, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }} />
          {spent && <p className="quiet">No questions left. You can still accuse.</p>}
          {plantable(view, suspect.id).length > 0 && (
            <button type="button" className="plant-open" disabled={busy} onClick={(e) => { e.currentTarget.focus(); setPlanting(true); }}>Plant a word ({view.plants!.left} left)</button>
          )}
          <div className="composer-row">
            {extra}
            <button type="button" disabled={busy} onClick={() => actions.notebook(true)}>Show evidence</button>
            {interrogating
              ? <button type="button" className="end" disabled={busy} onClick={() => { speech.skip(); actions.end(place); }} title="The household gets a chance to talk among themselves.">End interrogation</button>
              : <button type="button" disabled={busy} onClick={actions.leave}>Step away</button>}
            <button type="submit" className="primary" disabled={busy || spent || !draft.trim()}>Ask</button>
          </div>
          {interrogating && <p className="quiet parting">When you leave, the household gets a chance to talk among themselves.</p>}
        </form>
        )}
      </section>
      <Drama notices={stamps} onStamp={stamped} />
      {planting && !busy && (
        <Plant view={view} suspect={suspect} onCancel={() => setPlanting(false)}
          onPlant={(about) => { setPlanting(false); actions.plant(suspect.id, about); }} />
      )}
    </main>
  );
}
