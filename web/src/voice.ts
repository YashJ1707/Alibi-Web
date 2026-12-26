// The suspects' voices: the server speaks a line it knows was said, in parts, and this driver plays
// them, showing the words and moving the mouth with the sound. Whenever the voice cannot be had in
// time, the line is shown silently (to blips) instead. It never starts speaking halfway through.
import { realClock, timerDriver } from './speaking.ts';
import type { Clock, Frame, Mouth, SpeechDriver, Utterance } from './speaking.ts';
import type { Fetch } from './api.ts';

/** A line not heard by now is read instead. */
export const FIRST_WAIT = 4000;
/** How long a later part may hold things up before the rest is read instead. */
export const STALL_WAIT = 8000;
const TICK = 40;
const MOUTH_HOLD = 80;
const KEY = 'alibi.voice';

export interface Playing {
  /** Seconds. */
  duration: number;
  position(): number;
  /** Loudness just now, 0 to 1. */
  level(): number;
  stop(): void;
}

export interface Player {
  /** Call from a user gesture. */
  unlock(): void;
  /** False while the browser will not let sound start. */
  ready(): boolean;
  decode(data: ArrayBuffer): Promise<unknown>;
  play(clip: unknown): Playing;
}

export function webPlayer(make: () => AudioContext = () => new AudioContext()): Player {
  let ctx: AudioContext | null = null;
  const unlock = () => {
    try {
      ctx ??= make();
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
    } catch {
      ctx = null;
    }
  };
  return {
    unlock,
    ready: () => ctx?.state === 'running',
    async decode(data) {
      unlock();
      return ctx!.decodeAudioData(data);
    },
    play(clip) {
      const audio = ctx!;
      const source = audio.createBufferSource();
      source.buffer = clip as AudioBuffer;
      const analyser = audio.createAnalyser();
      analyser.fftSize = 1024;
      const samples = new Float32Array(analyser.fftSize);
      source.connect(analyser).connect(audio.destination);
      const began = audio.currentTime;
      source.start();
      return {
        duration: source.buffer.duration,
        position: () => audio.currentTime - began,
        level() {
          analyser.getFloatTimeDomainData(samples);
          return Math.sqrt(samples.reduce((sum, x) => sum + x * x, 0) / samples.length);
        },
        stop() {
          try {
            source.stop();
            source.disconnect();
          } catch {
            // Already over.
          }
        },
      };
    },
  };
}

/** The player's "Voice: on/off", remembered. */
export function voiceChoice(store: () => Pick<Storage, 'getItem' | 'setItem'> = () => localStorage) {
  let on = true;
  try {
    on = store().getItem(KEY) !== '0';
  } catch {
    // Blocked storage: the choice just does not last.
  }
  return {
    on: () => on,
    set(value: boolean) {
      on = value;
      try {
        store().setItem(KEY, value ? '1' : '0');
      } catch {
        // As above.
      }
    },
  };
}

interface Part { start: number; end: number }

/** The parts, only if they cover the whole line in order. */
function partsOf(plan: unknown, line: string): Part[] | null {
  const { available, parts } = (plan ?? {}) as { available?: unknown; parts?: unknown };
  if (available !== true || !Array.isArray(parts) || !parts.length) return null;
  let at = 0;
  for (const p of parts as Part[]) {
    if (p?.start !== at || !Number.isInteger(p.end) || p.end <= at) return null;
    at = p.end;
  }
  return at === line.length ? (parts as Part[]) : null;
}

function shape(level: number, near: string): Mouth {
  if (level < 0.015) return 'rest';
  if (/[ouw]/i.test(near)) return 'round';
  return level < 0.07 ? 'small' : 'wide';
}

export interface VoiceOptions {
  gameId: () => string | null;
  /** Ready on the server, wanted by the player, and the page is in view. */
  enabled: () => boolean;
  player: Player;
  fetch?: Fetch;
  clock?: Clock;
}

export interface VoiceDriver extends SpeechDriver {
  /** Stop any voice at once and show its whole line. */
  hush(): void;
}

export function voiceDriver(options: VoiceOptions): VoiceDriver {
  const { player, clock = realClock } = options;
  const get: Fetch = options.fetch ?? ((url, init) => fetch(url, init));
  const silently = timerDriver(clock);
  let hush = () => {};

  function speak(url: string, line: string, onFrame: (frame: Frame) => void): Utterance {
    const abort = new AbortController();
    let over = false;
    let silent: Utterance | null = null;
    let playing: Playing | null = null;
    let cancelTick = () => {};
    let cancelWait = () => {};
    let reached = 0;

    /** Ends the voice, whatever it was doing. */
    const cut = () => {
      over = true;
      abort.abort();
      cancelTick();
      cancelWait();
      playing?.stop();
      playing = null;
    };
    /** Gives up on the voice and shows the rest without it. */
    const readOn = () => {
      if (over) return;
      cut();
      const from = reached;
      silent = silently.start(line.slice(from), (f) => onFrame({ ...f, chars: from + f.chars }));
    };
    const waitAtMost = (ms: number) => {
      cancelWait();
      cancelWait = clock.later(readOn, ms);
    };

    const ask = async (path: string) => {
      const res = await get(path, { signal: abort.signal });
      if (!res.ok) throw new Error('no voice');
      return res;
    };
    const loaded: Promise<unknown>[] = [];
    const load = (i: number) => {
      if (!loaded[i]) {
        loaded[i] = ask(`${url}/${i}`).then((res) => res.arrayBuffer()).then((data) => player.decode(data));
        // A part fetched ahead may fail before anyone waits for it.
        loaded[i]!.catch(() => {});
      }
      return loaded[i]!;
    };

    function playPart(parts: Part[], i: number, clip: unknown) {
      const { start, end } = parts[i]!;
      const sound = player.play(clip);
      playing = sound;
      if (i + 1 < parts.length) void load(i + 1);
      let mouth: Mouth = 'rest';
      let changed = -MOUTH_HOLD;
      const tick = () => {
        const done = sound.duration > 0 ? Math.min(1, sound.position() / sound.duration) : 1;
        let chars = start + Math.floor((end - start) * done);
        if (/[\uD800-\uDBFF]/.test(line.charAt(chars - 1))) chars++;
        reached = chars;
        if (done >= 1) {
          sound.stop();
          playing = null;
          return next(parts, i + 1);
        }
        const now = clock.now();
        const wanted = shape(sound.level(), line.slice(Math.max(0, chars - 1), chars + 1));
        if (wanted !== mouth && (wanted === 'rest' || now - changed >= MOUTH_HOLD)) {
          mouth = wanted;
          changed = now;
        }
        onFrame({ chars, mouth, speaking: true, voiced: true });
        cancelTick = clock.later(tick, TICK);
      };
      tick();
    }

    function next(parts: Part[], i: number) {
      if (i === parts.length) {
        over = true;
        onFrame({ chars: line.length, mouth: 'rest', speaking: false, voiced: true });
        return;
      }
      onFrame({ chars: reached, mouth: 'rest', speaking: true, voiced: true });
      waitAtMost(STALL_WAIT);
      load(i).then((clip) => {
        if (over) return;
        cancelWait();
        playPart(parts, i, clip);
      }).catch(readOn);
    }

    async function begin() {
      const parts = partsOf(await (await ask(url)).json(), line);
      if (!parts) return readOn();
      const clip = await load(0);
      if (over) return;
      if (!player.ready() || !options.enabled()) return readOn();
      cancelWait();
      playPart(parts, 0, clip);
    }

    onFrame({ chars: 0, mouth: 'rest', speaking: true, voiced: true });
    waitAtMost(FIRST_WAIT);
    begin().catch(readOn);

    const show = () => onFrame({ chars: line.length, mouth: 'rest', speaking: false, voiced: true });
    hush = () => {
      if (over) return;
      cut();
      show();
    };
    return {
      skip() {
        if (silent) return silent.skip();
        if (over) return;
        cut();
        show();
      },
      stop() {
        silent?.stop();
        cut();
      },
    };
  }

  return {
    start(line, onFrame, speaker, exchange) {
      hush();
      hush = () => {};
      const id = options.gameId();
      if (!options.enabled() || !id || !speaker || exchange === undefined) return silently.start(line, onFrame);
      const url = `/api/games/${encodeURIComponent(id)}/voice/${encodeURIComponent(speaker)}/${exchange}`;
      return speak(url, line, onFrame);
    },
    hush: () => hush(),
  };
}
