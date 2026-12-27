import type { PlayerView } from '../../../engine/view.ts';
import { clockText } from './names.ts';

interface Props {
  view: PlayerView;
  busy: boolean;
  muted: boolean;
  onMute: () => void;
  /** Absent when there is no voice to switch. */
  voice?: { on: boolean; toggle: () => void };
  onNotebook: () => void;
  onLeads: () => void;
  onBoard: () => void;
  onAccuse: () => void;
}

export function Header({ view, busy, muted, onMute, voice, onNotebook, onLeads, onBoard, onAccuse }: Props) {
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
      <button type="button" aria-label={`Leads: what I still need to know, ${open} open`} onClick={onLeads}>Leads <b className="count">{open}</b></button>
      <button type="button" onClick={onNotebook}>Notebook</button>
      <button type="button" data-board onClick={onBoard}>Board</button>
      <button type="button" className="accuse-button" disabled={busy || view.accusationsLeft === 0} onClick={onAccuse}>Accuse</button>
    </header>
  );
}
