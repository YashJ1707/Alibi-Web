// The microphone button: ask for the microphone, then listen. The words are handed back to be edited,
// never sent. Listening is done by the browser's speech service here, or by recording (record.ts).

export interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onstart: (() => void) | null;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

export type RecognitionCtor = new () => Recognition;

export interface MicStream { getTracks(): { stop(): void }[] }

/** One stretch of listening. */
export interface Take {
  /** No more speech: what was heard is still wanted. */
  stop(): void;
  /** Nothing is wanted: no more callbacks. */
  abort(): void;
}

export interface TakeEvents {
  onInterim: (text: string) => void;
  /** It stopped by itself and is now writing down what it heard. */
  onWorking: () => void;
  /** It has failed; onEnd still follows. */
  onFail: (code: string, message?: string) => void;
  onEnd: (text: string) => void;
}

/** Starts listening, taking over the stream. Throws if it cannot. */
export type Listen = (stream: MicStream | null, on: TakeEvents) => Take;

export interface Engine {
  listen: Listen;
  /** Records here and has the game's computer write it down. */
  local: boolean;
}

export type Phase = 'idle' | 'asking' | 'listening' | 'working';

export interface SpeechCallbacks {
  onPhase: (phase: Phase) => void;
  onInterim: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (message: string) => void;
}

export interface TalkOptions {
  /** Which way to listen, asked at each start. */
  engine: () => Engine;
  /** Asks permission and opens the microphone. Left out: the listener asks for itself. */
  getMic?: () => Promise<MicStream>;
  /** The browser's speech service is no use here. True if the game can listen instead from now on. */
  fallback?: () => boolean;
  now?: () => number;
}

/** A press held at least this long, while listening, stops when let go. Anything shorter is a tap. */
export const HOLD_MS = 500;

export function recognitionCtor(win: object): RecognitionCtor | undefined {
  const w = win as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

const TYPE = 'You can type your question instead.';
const PROBLEMS: Record<string, string> = {
  'not-allowed': `The microphone is blocked for this page. Allow it from the address bar. ${TYPE}`,
  'service-not-allowed': `This browser will not allow speech to text here. ${TYPE}`,
  'audio-capture': `No microphone was found. ${TYPE}`,
  'mic-busy': `The microphone could not be opened. Another program may be using it. ${TYPE}`,
  'no-speech': 'I did not hear anything. Tap the button and speak, or type.',
  network: `Speech to text could not reach its server. ${TYPE}`,
  'language-not-supported': `Indian English speech is not available here. ${TYPE}`,
};
const problem = (code: string) => PROBLEMS[code] ?? `Speech to text failed. ${TYPE}`;

export const SWITCHED = 'The browser\'s speech service is not working, so the game will listen on this computer instead. Tap the button and say it again.';

/** getUserMedia's error names, as the codes above. */
const MIC_ERRORS: Record<string, string> = {
  NotAllowedError: 'not-allowed', SecurityError: 'not-allowed',
  NotFoundError: 'audio-capture', OverconstrainedError: 'audio-capture',
  NotReadableError: 'mic-busy', AbortError: 'mic-busy',
};

const quietly = (run: () => void) => {
  try {
    run();
  } catch {
    // Stopping something that never started is not a problem for the player.
  }
};

export const releaseMic = (stream: MicStream | null) => {
  for (const track of stream?.getTracks() ?? []) quietly(() => track.stop());
};

/** The browser's own speech service. It opens the microphone itself, so ours is closed first. */
export function recognitionListen(Ctor: RecognitionCtor): Listen {
  return (stream, on) => {
    releaseMic(stream);
    const rec = new Ctor();
    let text = '';
    let stopped = false;
    const detach = () => { rec.onstart = rec.onresult = rec.onerror = rec.onend = null; };
    rec.lang = 'en-IN';
    rec.interimResults = true;
    rec.continuous = true;
    // Stopped while still starting: some browsers ignore a stop() that early.
    rec.onstart = () => { if (stopped) quietly(() => rec.stop()); };
    rec.onresult = (event) => {
      text = Array.from(event.results, (r) => r[0]!.transcript.trim()).filter(Boolean).join(' ');
      on.onInterim(text);
    };
    rec.onerror = (event) => {
      if (event.error !== 'aborted') on.onFail(event.error);
    };
    rec.onend = () => {
      detach();
      on.onEnd(text);
    };
    rec.start();
    return {
      stop: () => {
        stopped = true;
        quietly(() => rec.stop());
      },
      abort: () => {
        detach();
        quietly(() => rec.abort());
      },
    };
  };
}

interface Turn {
  engine: Engine;
  take: Take | null;
  phase: Phase;
  /** The press that began this is still down. */
  held: boolean;
  since: number;
  text: string;
  failed: boolean;
}

export function createTalk({ engine, getMic, fallback, now = () => performance.now() }: TalkOptions, on: SpeechCallbacks) {
  let turn: Turn | null = null;

  const enter = (mine: Turn, phase: Phase) => {
    mine.phase = phase;
    on.onPhase(phase);
  };

  /** This turn is over, however it went. */
  const close = () => {
    turn = null;
    on.onPhase('idle');
    on.onInterim('');
  };

  const finish = (mine: Turn) => {
    if (turn !== mine) return;
    close();
    if (mine.text) on.onFinal(mine.text);
    else if (!mine.failed) on.onError(problem('no-speech'));
  };

  const fail = (mine: Turn, code: string, message?: string) => {
    mine.failed = true;
    const unusable = !mine.engine.local && (code === 'network' || code === 'service-not-allowed');
    if (unusable && fallback?.()) on.onError(SWITCHED);
    else on.onError(message ?? problem(code));
  };

  const listen = (mine: Turn, stream: MicStream | null) => {
    if (turn !== mine) return releaseMic(stream);
    try {
      mine.take = mine.engine.listen(stream, {
        onInterim: (text) => {
          if (turn !== mine) return;
          mine.text = text;
          on.onInterim(text);
        },
        onWorking: () => { if (turn === mine) enter(mine, 'working'); },
        onFail: (code, message) => { if (turn === mine) fail(mine, code, message); },
        onEnd: (text) => {
          mine.text = text;
          finish(mine);
        },
      });
    } catch {
      releaseMic(stream);
      close();
      on.onError(problem('start'));
      return;
    }
    mine.since = now();
    enter(mine, 'listening');
  };

  function begin() {
    const mine: Turn = { engine: engine(), take: null, phase: 'asking', held: true, since: 0, text: '', failed: false };
    turn = mine;
    on.onError('');
    on.onPhase('asking');
    if (!getMic) return listen(mine, null);
    getMic().then(
      (stream) => listen(mine, stream),
      (err: unknown) => {
        if (turn !== mine) return;
        close();
        on.onError(problem(MIC_ERRORS[(err as { name?: string } | null)?.name ?? ''] ?? 'start'));
      },
    );
  }

  /** No more speech; the words heard so far are kept. */
  function stop() {
    if (!turn || turn.phase === 'working') return;
    if (turn.phase === 'asking') return cancel();
    const mine = turn;
    enter(mine, 'working');
    mine.take!.stop();
  }

  /** Stops at once and throws the words away: leaving the room, sending, unmounting. */
  function cancel() {
    if (!turn) return;
    const { take } = turn;
    close();
    take?.abort();
  }

  /** The button goes down: start, or, if already listening, stop. */
  function press() {
    if (!turn) return begin();
    if (turn.phase !== 'working') {
      // A key repeating, or a second finger, while the first is still down.
      if (!turn.held) stop();
      return;
    }
    // The game is still writing down the last recording: one at a time.
    if (turn.engine.local) return;
    // The browser is still finishing the last one: keep its words and start afresh.
    const old = turn.take;
    finish(turn);
    old?.abort();
    begin();
  }

  /** The button comes up. After a hold that ends it; after a tap, listening goes on. */
  function release() {
    if (!turn?.held) return;
    turn.held = false;
    if (turn.phase === 'listening' && now() - turn.since >= HOLD_MS) stop();
  }

  /** A click with no press or release, as screen readers send. */
  function toggle() {
    if (turn) turn.held = false;
    press();
    release();
  }

  return { press, release, toggle, stop, cancel };
}
