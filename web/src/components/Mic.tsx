import { useEffect, useRef, useState } from 'react';
import { browserRecording, recordListen } from '../record.ts';
import type { Recording, Transcribe } from '../record.ts';
import { createTalk, recognitionCtor, recognitionListen } from '../speech.ts';
import type { MicStream, Phase, RecognitionCtor } from '../speech.ts';

export const PRIVACY = 'Chrome may send your audio to Google\'s servers to turn it into text.';
export const LOCAL_PRIVACY = 'Your recording is turned into text by the game on this computer. It is not saved, and goes nowhere else.';

/** Where it is remembered that the browser's speech service is no use here. */
const KEY = 'alibi.listen';

const LABELS: Record<Phase, string> = {
  idle: 'Tap to speak',
  asking: 'Waiting for the microphone...',
  listening: 'Listening... tap to stop',
  working: 'Writing it down...',
};

type Store = () => Pick<Storage, 'getItem' | 'setItem'>;

interface Props {
  disabled: boolean;
  onText: (text: string) => void;
  /** Called as the button goes down, so the suspect stops before the microphone listens. */
  onPress?: () => void;
  /** The game server can write down a recording. */
  localReady?: boolean;
  transcribe?: Transcribe;
  /** Tests pass their own of these; the browser's are used otherwise. */
  recogniser?: RecognitionCtor | null;
  getMic?: () => Promise<MicStream>;
  recording?: Recording | null;
  store?: Store;
}

function browserMic(): (() => Promise<MicStream>) | undefined {
  const media = globalThis.navigator?.mediaDevices;
  return media?.getUserMedia ? () => media.getUserMedia({ audio: true }) : undefined;
}

function remembersLocal(store: Store): boolean {
  try {
    return store().getItem(KEY) === 'local';
  } catch {
    return false;
  }
}

export function Mic(props: Props) {
  const { disabled, onPress, localReady = false, store = () => localStorage } = props;
  const Ctor = props.recogniser === undefined ? recognitionCtor(globalThis) : props.recogniser;
  const getMic = props.getMic ?? browserMic();
  const recording = props.recording === undefined ? browserRecording(globalThis) : props.recording;
  const local = localReady && !!props.transcribe && !!getMic && !!recording;
  const [switched, setSwitched] = useState(() => remembersLocal(store));
  const useLocal = local && (switched || !Ctor);
  const [phase, setPhase] = useState<Phase>('idle');
  const [interim, setInterim] = useState('');
  const [error, setError] = useState('');
  const talk = useRef<ReturnType<typeof createTalk> | null>(null);
  const released = useRef(-Infinity);
  // The controller outlives renders, so it reads what is current from here.
  const now = useRef({ ...props, Ctor, getMic, recording, local, useLocal });
  now.current = { ...props, Ctor, getMic, recording, local, useLocal };

  useEffect(() => {
    const created = createTalk({
      engine: () => {
        const p = now.current;
        return p.useLocal
          ? { local: true, listen: recordListen(p.recording!, p.transcribe!) }
          : { local: false, listen: recognitionListen(p.Ctor!) };
      },
      ...(now.current.getMic ? { getMic: () => now.current.getMic!() } : {}),
      fallback: () => {
        if (!now.current.local) return false;
        try {
          store().setItem(KEY, 'local');
        } catch {
          // Without storage the choice lasts as long as this button does.
        }
        setSwitched(true);
        return true;
      },
    }, {
      onPhase: setPhase, onInterim: setInterim, onError: setError,
      onFinal: (text) => now.current.onText(text),
    });
    talk.current = created;
    // Nobody is left recorded by a page out of sight.
    const hidden = () => { if (document.visibilityState === 'hidden') created.stop(); };
    globalThis.document?.addEventListener?.('visibilitychange', hidden);
    return () => {
      globalThis.document?.removeEventListener?.('visibilitychange', hidden);
      created.cancel();
    };
    // Made once: everything it needs is read through refs.
  }, []);

  useEffect(() => {
    if (disabled) talk.current?.cancel();
  }, [disabled]);

  if (!Ctor && !local) return <p className="mic-note">This browser cannot turn speech into text. Type your question instead.</p>;

  const press = () => {
    onPress?.();
    talk.current?.press();
  };
  const release = () => talk.current?.release();
  const isKey = (key: string) => key === ' ' || key === 'Enter';
  const listening = phase === 'listening';

  return (
    <div className="mic">
      <button type="button" className={listening ? 'listening' : undefined} aria-pressed={listening} disabled={disabled}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // A made-up pointer, as some assistive tools send, cannot be captured.
          }
          press();
        }}
        onPointerUp={(e) => {
          released.current = e.timeStamp;
          release();
        }}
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
          if (e.detail !== 0 || e.timeStamp - released.current < 100) return;
          onPress?.();
          talk.current?.toggle();
        }}
        onBlur={release}
        onContextMenu={(e) => e.preventDefault()}>
        {LABELS[phase]}
      </button>
      <p className="mic-note">{useLocal ? LOCAL_PRIVACY : PRIVACY}</p>
      {interim && <p className="interim">{interim}</p>}
      <p className="mic-error" role="status">{error}</p>
    </div>
  );
}
