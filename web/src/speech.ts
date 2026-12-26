// Push to talk over the Web Speech API. Text is handed back to be edited, never sent.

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

export interface SpeechCallbacks {
  onListening: (listening: boolean) => void;
  onInterim: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (message: string) => void;
}

export function recognitionCtor(win: object): RecognitionCtor | undefined {
  const w = win as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

const TYPE = 'You can type your question instead.';
const PROBLEMS: Record<string, string> = {
  'not-allowed': `The microphone is blocked for this page. ${TYPE}`,
  'service-not-allowed': `This browser will not allow speech to text here. ${TYPE}`,
  'audio-capture': `No microphone was found. ${TYPE}`,
  'no-speech': `I did not hear anything. Hold the button while you speak, or type.`,
  network: `Speech to text could not reach its server. ${TYPE}`,
  'language-not-supported': `Indian English speech is not available here. ${TYPE}`,
};
const problem = (code: string) => PROBLEMS[code] ?? `Speech to text failed. ${TYPE}`;

interface Turn { rec: Recognition; released: boolean; text: string; failed: boolean }

export function createPushToTalk(Ctor: RecognitionCtor, on: SpeechCallbacks) {
  let turn: Turn | null = null;

  const quietly = (run: () => void) => {
    try {
      run();
    } catch {
      // Stopping something that never started is not a problem for the player.
    }
  };

  const finish = (done: Turn) => {
    if (turn !== done) return;
    turn = null;
    done.rec.onstart = done.rec.onresult = done.rec.onerror = done.rec.onend = null;
    on.onListening(false);
    on.onInterim('');
    if (done.text) on.onFinal(done.text);
    else if (!done.failed) on.onError(problem('no-speech'));
  };

  function release() {
    if (!turn || turn.released) return;
    turn.released = true;
    const { rec } = turn;
    quietly(() => rec.stop());
  }

  /** Stops at once and throws the words away: leaving the room, sending, unmounting. */
  function cancel() {
    if (!turn) return;
    const { rec } = turn;
    turn = null;
    rec.onstart = rec.onresult = rec.onerror = rec.onend = null;
    quietly(() => rec.abort());
    on.onListening(false);
    on.onInterim('');
  }

  function press() {
    if (turn && !turn.released) return;
    if (turn) {
      // The last one is still finishing: keep its words and start afresh.
      const old = turn.rec;
      finish(turn);
      quietly(() => old.abort());
    }
    let mine: Turn;
    try {
      const rec = new Ctor();
      mine = { rec, released: false, text: '', failed: false };
      rec.lang = 'en-IN';
      rec.interimResults = true;
      rec.continuous = true;
      // Released while still starting: some browsers ignore a stop() that early.
      rec.onstart = () => { if (mine.released) quietly(() => rec.stop()); };
      rec.onresult = (event) => {
        mine.text = Array.from(event.results, (r) => r[0]!.transcript.trim()).filter(Boolean).join(' ');
        on.onInterim(mine.text);
      };
      rec.onerror = (event) => {
        if (event.error === 'aborted') return;
        mine.failed = true;
        on.onError(problem(event.error));
      };
      rec.onend = () => finish(mine);
      turn = mine;
      on.onError('');
      on.onListening(true);
      rec.start();
    } catch {
      turn = null;
      on.onListening(false);
      on.onError(problem('start'));
    }
  }

  return { press, release, cancel };
}
