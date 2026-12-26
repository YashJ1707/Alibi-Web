// Records the player in the browser, as a 16 kHz mono WAV for the game's own speech to text.
import { releaseMic } from './speech.ts';
import type { Listen, MicStream } from './speech.ts';

export const RATE = 16000;
export const MAX_SECONDS = 30;
/** Nothing louder than this: nobody spoke. */
const SILENCE = 0.02;

export interface RecorderLike {
  ondataavailable: ((event: { data: Blob }) => void) | null;
  onstop: (() => void) | null;
  start(): void;
  stop(): void;
}

export interface Recording {
  Recorder: new (stream: MicStream) => RecorderLike;
  /** The recording as 16 kHz mono samples. */
  decode: (audio: Blob) => Promise<Float32Array>;
}

export type Transcribe = (wav: Uint8Array<ArrayBuffer>, signal?: AbortSignal) => Promise<string>;

/** 16-bit mono PCM behind a 44 byte header. */
export function encodeWav(samples: Float32Array): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(44 + samples.length * 2);
  const view = new DataView(bytes.buffer);
  const tag = (at: number, text: string) => [...text].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  tag(0, 'RIFF');
  view.setUint32(4, bytes.length - 8, true);
  tag(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, RATE, true);
  view.setUint32(28, RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  tag(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => view.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, s)) * 32767), true));
  return bytes;
}

/** What this browser can record with, or undefined if it cannot. */
export function browserRecording(win: object): Recording | undefined {
  const w = win as { MediaRecorder?: Recording['Recorder']; OfflineAudioContext?: typeof OfflineAudioContext };
  const { MediaRecorder: Recorder, OfflineAudioContext: Context } = w;
  if (!Recorder || !Context) return undefined;
  return {
    Recorder,
    // Decoding in a 16 kHz context resamples on the way.
    decode: async (audio) => {
      const decoded = await new Context(1, 1, RATE).decodeAudioData(await audio.arrayBuffer());
      const mono = new Float32Array(decoded.length);
      for (let c = 0; c < decoded.numberOfChannels; c++) {
        decoded.getChannelData(c).forEach((s, i) => { mono[i]! += s / decoded.numberOfChannels; });
      }
      return mono;
    },
  };
}

export function recordListen({ Recorder, decode }: Recording, transcribe: Transcribe): Listen {
  return (stream, on) => {
    const recorder = new Recorder(stream!);
    const chunks: Blob[] = [];
    const gone = new AbortController();
    const close = () => {
      clearTimeout(limit);
      releaseMic(stream);
    };
    const written = async (): Promise<string> => {
      const audio = new Blob(chunks, { type: chunks[0]?.type ?? '' });
      const samples = audio.size ? (await decode(audio)).subarray(0, MAX_SECONDS * RATE) : new Float32Array();
      if (!samples.some((s) => Math.abs(s) >= SILENCE)) return '';
      return gone.signal.aborted ? '' : (await transcribe(encodeWav(samples), gone.signal)).trim();
    };
    const stop = () => {
      clearTimeout(limit);
      try {
        recorder.stop();
      } catch {
        // Already stopped, for instance because the microphone was unplugged.
      }
    };
    recorder.ondataavailable = (event) => { chunks.push(event.data); };
    recorder.onstop = () => {
      close();
      if (gone.signal.aborted) return;
      on.onWorking();
      written().then(
        (text) => { if (!gone.signal.aborted) on.onEnd(text); },
        (err: unknown) => {
          if (gone.signal.aborted) return;
          // The server's own words are fit for the player; anything else is not.
          const message = err instanceof Error && err.name === 'ApiError' ? err.message : undefined;
          on.onFail('transcribe', message);
          on.onEnd('');
        },
      );
    };
    recorder.start();
    const limit = setTimeout(() => stop(), MAX_SECONDS * 1000);
    return {
      stop,
      abort: () => {
        gone.abort();
        stop();
        close();
      },
    };
  };
}
