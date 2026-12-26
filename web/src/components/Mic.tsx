import { useEffect, useRef, useState } from 'react';
import { createPushToTalk, recognitionCtor } from '../speech.ts';
import type { RecognitionCtor } from '../speech.ts';

export const PRIVACY = 'Chrome may send your audio to Google\'s servers to turn it into text.';

interface Props {
  disabled: boolean;
  onText: (text: string) => void;
  /** Called as the button goes down, so the suspect stops before the microphone listens. */
  onPress?: () => void;
  /** Tests pass their own; the browser's is used otherwise. */
  recogniser?: RecognitionCtor | null;
}

export function Mic({ disabled, onText, onPress, recogniser }: Props) {
  const Ctor = recogniser === undefined ? recognitionCtor(globalThis) : recogniser;
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [error, setError] = useState('');
  const talk = useRef<ReturnType<typeof createPushToTalk> | null>(null);
  const deliver = useRef(onText);
  deliver.current = onText;

  useEffect(() => {
    if (!Ctor) return;
    talk.current = createPushToTalk(Ctor, {
      onListening: setListening, onInterim: setInterim, onError: setError,
      onFinal: (text) => deliver.current(text),
    });
    return () => talk.current?.cancel();
  }, [Ctor]);

  useEffect(() => {
    if (disabled) talk.current?.cancel();
  }, [disabled]);

  if (!Ctor) return <p className="mic-note">This browser cannot turn speech into text. Type your question instead.</p>;

  const press = () => {
    onPress?.();
    talk.current?.press();
  };
  const release = () => talk.current?.release();
  const isKey = (key: string) => key === ' ' || key === 'Enter';

  return (
    <div className="mic">
      <button type="button" className={listening ? 'listening' : undefined} aria-pressed={listening} disabled={disabled}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          press();
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onKeyDown={(e) => {
          if (!isKey(e.key)) return;
          e.preventDefault();
          if (!e.repeat) press();
        }}
        onKeyUp={(e) => {
          if (!isKey(e.key)) return;
          e.preventDefault();
          release();
        }}
        onClick={(e) => {
          // Screen readers send a click with no press or release: toggle instead.
          if (e.detail !== 0) return;
          if (listening) release();
          else press();
        }}
        onBlur={release}
        onContextMenu={(e) => e.preventDefault()}>
        {listening ? 'Listening... release to stop' : 'Hold to speak'}
      </button>
      <p className="mic-note">{PRIVACY}</p>
      {interim && <p className="interim">{interim}</p>}
      <p className="mic-error" role="status">{error}</p>
    </div>
  );
}
