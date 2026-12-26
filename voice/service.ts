// Which lines to speak, in what order, and the audio kept for them. It only ever speaks text the
// server hands it: lines suspects really said.
import { existsSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import type { Voice } from '../engine/types.ts';
import type { Mood } from '../engine/view.ts';
import { VoiceHelper } from './helper.ts';
import { HELPER, MODEL_DIR, PYTHON, READY_FILE } from './paths.ts';
import { splitParts } from './parts.ts';
import type { Part } from './parts.ts';
import { spoken } from './pronounce.ts';

/** The installed voices (helper.py), with the speeds the player chose by ear. */
const VOICES: Record<string, { calm: number; tense: number }> = {
  en_priya: { calm: 0.95, tense: 1.05 },
  hi_shivani: { calm: 0.85, tense: 0.95 },
  en_arjun: { calm: 1.0, tense: 1.12 },
  en_dev: { calm: 1.05, tense: 1.15 },
};
const FALLBACK_VOICE = 'en_arjun';
const PITCH = { min: 0.85, max: 1.15 };

/** What the case asks for, made safe: an installed voice and a pitch near 1. */
function chosen(voice: Voice | undefined): Voice {
  const id = voice && Object.hasOwn(VOICES, voice.id) ? voice.id : FALLBACK_VOICE;
  const pitch = voice && Number.isFinite(voice.pitch) ? Math.min(PITCH.max, Math.max(PITCH.min, voice.pitch)) : 1;
  return { id, pitch };
}

/** Plays a WAV faster or slower by its stated sample rate, which raises or lowers the voice. */
function repitch(wav: Buffer, pitch: number): Buffer {
  if (pitch === 1 || wav.length < 44 || wav.toString('latin1', 0, 4) !== 'RIFF') return wav;
  const out = Buffer.from(wav);
  const rate = Math.round(wav.readUInt32LE(24) * pitch);
  out.writeUInt32LE(rate, 24);
  out.writeUInt32LE(rate * wav.readUInt16LE(32), 28);
  return out;
}

const LINES_PER_GAME = 4;
const MAX_GAMES = 8;

export interface LineRef {
  gameId: string;
  suspectId: string;
  /** Index in that suspect's transcript. */
  exchange: number;
  line: string;
  mood: Mood;
  /** From the case file. Left out, or not installed: the fallback voice. */
  voice?: Voice;
}

type Waiter = (wav: Buffer | null) => void;

interface Entry {
  /** Larger is newer, and goes first. */
  order: number;
  voice: Voice;
  line: string;
  tense: boolean;
  parts: Part[];
  audio: (Buffer | undefined)[];
  failed: boolean[];
  waiters: Set<Waiter>[];
  /** Still the newest line of its game, so all its parts are made without being asked for. */
  wanted: boolean;
}

export class VoiceService {
  private helper: VoiceHelper | undefined;
  private games = new Map<string, Map<string, Entry>>();
  private order = 0;

  constructor(helper?: VoiceHelper) {
    this.helper = helper;
    if (!helper) return;
    helper.onReady = () => this.pump();
    helper.onDown = () => this.release();
  }

  /** The real voice, if `npm run voice:setup` has been run; otherwise a silent one. */
  static installed(): VoiceService {
    if (!existsSync(READY_FILE) || !existsSync(PYTHON)) {
      console.log('Suspect voices are not installed, so the game is text only. To add them: npm run voice:setup');
      return new VoiceService();
    }
    // Four was the fastest on a six-core laptop; hyperthreads do not help the model.
    const threads = Math.max(1, Math.min(4, Math.floor(availableParallelism() / 2)));
    return new VoiceService(new VoiceHelper({
      command: PYTHON,
      args: ['-I', '-X', 'utf8', '-u', HELPER, MODEL_DIR, String(threads)],
    }));
  }

  get ready(): boolean {
    return this.helper?.ready ?? false;
  }

  start(): void {
    this.helper?.start();
  }

  stop(): void {
    this.helper?.stop();
    this.release();
  }

  private entry(ref: LineRef): Entry {
    let lines = this.games.get(ref.gameId);
    if (!lines) {
      lines = new Map();
      this.games.set(ref.gameId, lines);
      if (this.games.size > MAX_GAMES) this.forget(this.games.keys().next().value!);
    }
    const key = `${ref.suspectId}/${ref.exchange}`;
    const found = lines.get(key);
    if (found && found.line === ref.line) return found;
    for (const other of lines.values()) other.wanted = false;
    const parts = splitParts(ref.line);
    const entry: Entry = {
      order: ++this.order, voice: chosen(ref.voice), line: ref.line,
      tense: ref.mood === 'nervous' || ref.mood === 'angry',
      parts, audio: [], failed: [], waiters: parts.map(() => new Set()), wanted: true,
    };
    lines.set(key, entry);
    if (lines.size > LINES_PER_GAME) {
      const [oldest, dropped] = lines.entries().next().value!;
      lines.delete(oldest);
      release(dropped);
    }
    return entry;
  }

  private forget(gameId: string): void {
    for (const entry of this.games.get(gameId)?.values() ?? []) release(entry);
    this.games.delete(gameId);
  }

  private release(): void {
    for (const lines of this.games.values()) for (const entry of lines.values()) release(entry);
  }

  /** A suspect has just said this: begin on it at once. */
  say(ref: LineRef): void {
    if (!this.helper) return;
    this.entry(ref);
    this.pump();
  }

  info(ref: LineRef): { available: boolean; parts: Part[] } {
    const available = this.ready;
    if (available) this.say(ref);
    return { available, parts: splitParts(ref.line) };
  }

  /** The audio of one part, once it is made. null if it cannot be. */
  part(ref: LineRef, index: number, signal?: AbortSignal): Promise<Buffer | null> {
    if (!this.helper) return Promise.resolve(null);
    const entry = this.entry(ref);
    const done = entry.audio[index];
    if (done) return Promise.resolve(done);
    if (!this.ready || !entry.parts[index] || signal?.aborted) return Promise.resolve(null);
    entry.failed[index] = false;
    return new Promise((resolve) => {
      const waiters = entry.waiters[index]!;
      const waiter: Waiter = (wav) => {
        waiters.delete(waiter);
        signal?.removeEventListener('abort', gone);
        resolve(wav);
      };
      const gone = () => waiter(null);
      waiters.add(waiter);
      signal?.addEventListener('abort', gone);
      this.pump();
    });
  }

  /** The newest line first, and its parts in order. Lines no longer wanted are made only if asked for. */
  private next(): { entry: Entry; index: number } | undefined {
    const entries = [...this.games.values()].flatMap((lines) => [...lines.values()]).sort((a, b) => b.order - a.order);
    for (const entry of entries) {
      const index = entry.parts.findIndex((_, i) =>
        !entry.audio[i] && !entry.failed[i] && (entry.wanted || entry.waiters[i]!.size > 0));
      if (index >= 0) return { entry, index };
    }
    return undefined;
  }

  private pump(): void {
    const helper = this.helper;
    if (!helper?.ready || helper.busy) return;
    const job = this.next();
    if (!job) return;
    const { entry, index } = job;
    const { start, end } = entry.parts[index]!;
    const { id, pitch } = entry.voice;
    const speeds = VOICES[id]!;
    // Spoken slower by as much as the pitch then speeds it up, so the pace stays as chosen.
    const speed = Math.round(((entry.tense ? speeds.tense : speeds.calm) / pitch) * 1000) / 1000;
    helper.speak({ voice: id, speed, text: spoken(entry.line.slice(start, end)) })
      .then((raw) => {
        const wav = repitch(raw, pitch);
        entry.audio[index] = wav;
        for (const waiter of [...entry.waiters[index]!]) waiter(wav);
      }, () => {
        entry.failed[index] = true;
        for (const waiter of [...entry.waiters[index]!]) waiter(null);
      })
      .finally(() => this.pump());
  }
}

function release(entry: Entry): void {
  for (const waiters of entry.waiters) for (const waiter of [...waiters]) waiter(null);
}
