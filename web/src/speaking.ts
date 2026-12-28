// Turns a line of text into timed mouth shapes, and plays them. The timer driver reveals a line
// silently, or to blips. A voice plugs in as another SpeechDriver.
export type Mouth = 'rest' | 'small' | 'wide' | 'round';

export interface Beat {
  /** Milliseconds from the start. */
  at: number;
  /** Characters visible by then. */
  chars: number;
  mouth: Mouth;
}

const PER_CHAR = 30;
const COMMA_PAUSE = 180;
const STOP_PAUSE = 380;
/** A mouth shape is held at least this long, so it does not flicker. */
const HOLD = 80;

function shape(ch: string): Mouth {
  if (/[aei]/i.test(ch)) return 'wide';
  if (/[ouwq]/i.test(ch)) return 'round';
  if (/[mbp]/i.test(ch)) return 'rest';
  return /[\p{L}\p{M}\p{N}]/u.test(ch) ? 'small' : 'rest';
}

export function beats(line: string): Beat[] {
  const out: Beat[] = [{ at: 0, chars: 0, mouth: 'rest' }];
  const letters = Array.from(line);
  let at = 0;
  let chars = 0;
  let mouth: Mouth = 'rest';
  let changed = -HOLD;
  for (const [i, ch] of letters.entries()) {
    at += PER_CHAR;
    chars += ch.length;
    // Punctuation only pauses where a phrase really ends: not inside "3.5" or between dots of "...".
    const ends = /^\s*$/.test(letters[i + 1] ?? '');
    const pause = !ends ? 0 : /[.!?…।]/.test(ch) ? STOP_PAUSE : /[,;:—–]/.test(ch) ? COMMA_PAUSE : 0;
    let next = shape(ch);
    // Between words the mouth stays where it is; it closes only for a pause.
    if (/\s/.test(ch)) next = mouth;
    if (pause) next = 'rest';
    if (next !== mouth && (pause || at - changed >= HOLD)) {
      mouth = next;
      changed = at;
    }
    out.push({ at, chars, mouth });
    at += pause;
  }
  if (letters.length) out.push({ at: at + PER_CHAR, chars, mouth: 'rest' });
  return out;
}

export interface Frame {
  chars: number;
  mouth: Mouth;
  speaking: boolean;
  /** A real voice is saying it, so nothing else should make a noise. */
  voiced?: boolean;
}

export interface Speech extends Frame {
  /** False while a new line is still being played, even if all of it is already on show. */
  heard?: boolean;
  skip(): void;
}

export interface Utterance {
  /** Show the whole line and fall silent. */
  skip(): void;
  /** Abandon it: no more frames. */
  stop(): void;
}

export interface SpeechDriver {
  /** `exchange` is the line's place in that speaker's transcript. */
  start(line: string, onFrame: (frame: Frame) => void, speaker?: string, exchange?: number): Utterance;
}

export interface Clock {
  now(): number;
  later(run: () => void, ms: number): () => void;
}

export const realClock: Clock = {
  now: () => performance.now(),
  later: (run, ms) => {
    const timer = setTimeout(run, ms);
    return () => clearTimeout(timer);
  },
};

/** Drives speech from the clock. Frames follow elapsed time, so a throttled tab catches up. */
export function timerDriver(clock: Clock = realClock): SpeechDriver {
  return {
    start(line, onFrame) {
      const plan = beats(line);
      const began = clock.now();
      let next = 0;
      let over = false;
      let cancel = () => {};
      const tick = () => {
        const elapsed = clock.now() - began;
        while (next + 1 < plan.length && plan[next + 1]!.at <= elapsed) next++;
        const beat = plan[next]!;
        const following = plan[next + 1];
        over = !following;
        onFrame({ chars: beat.chars, mouth: beat.mouth, speaking: !over });
        if (following) cancel = clock.later(tick, following.at - elapsed);
      };
      tick();
      return {
        skip() {
          if (over) return;
          over = true;
          cancel();
          onFrame({ chars: line.length, mouth: 'rest', speaking: false });
        },
        stop() {
          over = true;
          cancel();
        },
      };
    },
  };
}
