import type { PlayerView } from '../../../engine/view.ts';
import { clockText } from './names.ts';

interface Props {
  view: PlayerView;
  busy: boolean;
  /** The case has ended: only the sound switches still work. */
  over?: boolean;
  muted: boolean;
  onMute: () => void;
  /** Absent when there is no voice to switch. */
  voice?: { on: boolean; toggle: () => void };
  onNotebook: () => void;
  onLeads: () => void;
  onBoard: () => void;
  onAccuse: () => void;
  onExit: () => void;
}

export function Header({ view, busy, over, muted, onMute, voice, onNotebook, onLeads, onBoard, onAccuse, onExit }: Props) {
  const open = view.leads.filter((l) => !l.closed).length;
  return (
    <header className="bar">
      <h1>{view.title}</h1>
      <p className="clock"><span className="sr-only">Time </span>{clockText(view)}</p>
      <dl className="counts">
        <div><dt>Questions left</dt><dd>{view.questionsLeft}</dd></div>
        <div><dt>Accusations left</dt><dd>{view.accusationsLeft}</dd></div>
      </dl>
      {voice && (
        <button type="button" className="mute" aria-pressed={voice.on} aria-label="Voice" onClick={voice.toggle}>Voice: {voice.on ? 'on' : 'off'}</button>
      )}
      <button type="button" className="mute" aria-pressed={!muted} aria-label="Sound" onClick={onMute}>Sound: {muted ? 'off' : 'on'}</button>
      <button type="button" disabled={over} aria-label={`Leads: what I still need to know, ${open} open`} onClick={onLeads}>Leads <b className="count">{open}</b></button>
      <button type="button" disabled={over} onClick={onNotebook}>Notebook</button>
      <button type="button" data-board disabled={over} onClick={onBoard}>Board</button>
      <button type="button" className="accuse-button" disabled={busy || over || view.accusationsLeft === 0} onClick={onAccuse}>Accuse</button>
      {/* Some browsers do not focus a button that is clicked, and the panel gives the keyboard back to whatever had it. */}
      <button type="button" className="exit" disabled={busy || over} onClick={(e) => { e.currentTarget.focus(); onExit(); }}>Exit</button>
    </header>
  );
}
