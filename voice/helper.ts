// Runs a Python helper process and passes it one request at a time, as JSON lines on stdin and stdout.
// Loading, restarts and timeouts are the same for speaking and listening.
import { spawn } from 'node:child_process';
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import { createInterface } from 'node:readline';

export interface SpeechRequest { voice: string; speed: number; text: string }

export interface HelperOptions {
  command: string;
  args: string[];
  env?: NodeJS.ProcessEnv;
  loadTimeoutMs?: number;
  requestTimeoutMs?: number;
  /** Restarts after crashes or hangs, over the life of the server. */
  maxRestarts?: number;
  restartDelayMs?: number;
  log?: (message: string) => void;
}

/** What differs between helpers, in messages for the player's terminal. */
export interface HelperKind {
  name: string;
  /** What the game does once this one is given up on. */
  without: string;
  /** What one request is, when it takes too long. */
  unit: string;
}

export type Reply = Record<string, unknown>;

interface Pending { id: number; resolve: (reply: Reply) => void; reject: (err: Error) => void; timer: NodeJS.Timeout }

export class Helper {
  ready = false;
  /** Called whenever the helper becomes ready. */
  onReady: () => void = () => {};
  /** Called when it has gone, before any restart. */
  onDown: () => void = () => {};
  restarts = 0;
  private kind: HelperKind;
  private options: Required<Omit<HelperOptions, 'env'>> & Pick<HelperOptions, 'env'>;
  private child: ChildProcessWithoutNullStreams | undefined;
  private pending: Pending | undefined;
  private timer: NodeJS.Timeout | undefined;
  private nextId = 1;
  private stopped = false;
  private givenUp = false;

  constructor(kind: HelperKind, options: HelperOptions) {
    this.kind = kind;
    this.options = {
      loadTimeoutMs: 180_000, requestTimeoutMs: 45_000, maxRestarts: 3, restartDelayMs: 1000,
      log: (message) => console.warn(message), ...options,
    };
  }

  /** Running or about to be: not stopped, and not given up on. */
  get available(): boolean {
    return !this.stopped && !this.givenUp;
  }

  get busy(): boolean {
    return this.pending !== undefined;
  }

  get pid(): number | undefined {
    return this.child?.pid;
  }

  start(): void {
    if (this.stopped || this.child) return;
    const { command, args, env, loadTimeoutMs } = this.options;
    let errors = '';
    const child = spawn(command, args, { stdio: 'pipe', shell: false, windowsHide: true, ...(env ? { env } : {}) });
    this.child = child;
    this.timer = setTimeout(() => this.fail(child, 'it took too long to load'), loadTimeoutMs);
    child.stderr.on('data', (chunk: Buffer) => { errors = (errors + chunk.toString()).slice(-2000); });
    child.stdin.on('error', () => {}); // a dead helper is reported by "exit"
    child.on('error', (err) => this.fail(child, err.message));
    child.on('exit', (code) => this.fail(child, `it stopped (exit ${code})${errors ? `\n${errors.trim()}` : ''}`));
    createInterface({ input: child.stdout }).on('line', (line) => this.receive(child, line));
  }

  private receive(child: ChildProcessWithoutNullStreams, line: string): void {
    if (child !== this.child) return;
    let message: Reply;
    try {
      message = JSON.parse(line) as Reply;
    } catch {
      return; // not ours
    }
    if (message?.ready === true && !this.ready) {
      clearTimeout(this.timer);
      this.ready = true;
      this.onReady();
      return;
    }
    const pending = this.pending;
    if (!pending || message?.id !== pending.id) return;
    this.pending = undefined;
    clearTimeout(pending.timer);
    pending.resolve(message);
  }

  /** The helper is gone or stuck: drop it, and start another while restarts remain. */
  private fail(child: ChildProcessWithoutNullStreams, why: string): void {
    if (child !== this.child) return;
    this.child = undefined;
    this.ready = false;
    clearTimeout(this.timer);
    child.kill();
    const pending = this.pending;
    this.pending = undefined;
    if (pending) {
      clearTimeout(pending.timer);
      pending.reject(new Error(`the ${this.kind.name.toLowerCase()} stopped`));
    }
    if (this.stopped) return;
    const again = this.restarts < this.options.maxRestarts;
    this.givenUp = !again;
    this.options.log(`${this.kind.name}: ${why}. ${again ? 'Restarting it.' : `Giving up: ${this.kind.without}.`}`);
    this.onDown();
    if (!again) return;
    this.restarts++;
    this.timer = setTimeout(() => this.start(), this.options.restartDelayMs);
  }

  protected request(body: object): Promise<Reply> {
    const child = this.child;
    if (!child || !this.ready || this.pending) return Promise.reject(new Error(`the ${this.kind.name.toLowerCase()} is not free`));
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => this.fail(child, `${this.kind.unit} took too long`), this.options.requestTimeoutMs);
      this.pending = { id, resolve, reject, timer };
      child.stdin.write(`${JSON.stringify({ id, ...body })}\n`);
    });
  }

  stop(): void {
    this.stopped = true;
    clearTimeout(this.timer);
    const child = this.child;
    if (child) this.fail(child, 'stopped');
  }
}

export class VoiceHelper extends Helper {
  constructor(options: HelperOptions) {
    super({ name: 'Voice helper', without: 'the game carries on without voices', unit: 'a sentence' }, options);
  }

  async speak(request: SpeechRequest): Promise<Buffer> {
    const reply = await this.request(request);
    if (typeof reply.wav !== 'string') throw new Error(String(reply.error ?? 'no audio'));
    return Buffer.from(reply.wav, 'base64');
  }
}
