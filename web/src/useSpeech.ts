import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { timerDriver } from './speaking.ts';
import type { Frame, Mouth, Speech, SpeechDriver, Utterance } from './speaking.ts';

const silent: SpeechDriver = timerDriver();

const reducedMotion = () => (typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null);

function watchMotion(changed: () => void) {
  const query = reducedMotion();
  query?.addEventListener('change', changed);
  return () => query?.removeEventListener('change', changed);
}

interface Played { line: string; frame: Frame }

/** What to show: an old line, or any line under reduced motion, is there whole with a still mouth. */
export function shownFrame(line: string | null, old: boolean, reduced: boolean, played: Played | null): Frame {
  if (line === null || old || reduced) return { chars: line?.length ?? 0, mouth: 'rest', speaking: false };
  // A frame left over from the previous line must not be shown for this one.
  return played?.line === line ? played.frame : { chars: 0, mouth: 'rest', speaking: true };
}

interface Options {
  instant?: boolean;
  onMouth?: (m: Mouth) => void;
  driver?: SpeechDriver;
  speaker?: string;
  exchange?: number;
}

export function useSpeech(line: string | null, options: Options = {}): Speech {
  const reduced = useSyncExternalStore(watchMotion, () => reducedMotion()?.matches ?? false, () => false);
  const old = options.instant === true;
  const driver = options.driver ?? silent;
  const { speaker, exchange } = options;
  const [played, setPlayed] = useState<Played | null>(null);
  const utterance = useRef<Utterance | null>(null);

  // Reduced motion still hears the line, so it is played all the same and only shown differently.
  useEffect(() => {
    if (line === null || old) return;
    const current = driver.start(line, (frame) => setPlayed({ line, frame }), speaker, exchange);
    utterance.current = current;
    return () => {
      current.stop();
      utterance.current = null;
    };
  }, [line, old, driver, speaker, exchange]);

  const frame = shownFrame(line, old, reduced, played);

  const onMouth = useRef(options.onMouth);
  useEffect(() => {
    onMouth.current = options.onMouth;
  });
  useEffect(() => {
    // Mouth changes drive the blips, which would talk over a real voice.
    if (!frame.voiced) onMouth.current?.(frame.mouth);
  }, [frame.mouth, frame.voiced]);

  const skip = useCallback(() => utterance.current?.skip(), []);
  // Under reduced motion the words are all there at once, so `frame` cannot say whether they are over.
  const heard = line === null || old || (played?.line === line && !played.frame.speaking);
  return { ...frame, heard, skip };
}
