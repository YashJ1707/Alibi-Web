// Runs the helper process and passes it one request at a time, as JSON lines on stdin and stdout.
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

interface Pending { id: number; resolve: (wav: Buffer) => void; reject: (err: Error) => void; timer: NodeJS.Timeout }

export class VoiceHelper {
  ready = false;
  /** Called whenever the helper becomes ready. */
  onReady: () => void = () => {};
  /** Called when it has gone, before any restart. */
  onDown: () => void = () => {};
  restarts = 0;
  private options: Required<Omit<HelperOptions, 'env'>> & Pick<HelperOptions, 'env'>;
  private child: ChildProcessWithoutNullStreams | undefined;
  private pending: Pending | undefined;
  private timer: NodeJS.Timeout | undefined;
  private nextId = 1;
  private stopped = false;

  constructor(options: HelperOptions) {
    this.options = {
      loadTimeoutMs: 180_000, requestTimeoutMs: 45_000, maxRestarts: 3, restartDelayMs: 1000,
      log: (message) => console.warn(message), ...options,
    };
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
    let message: { ready?: unknown; id?: unknown; wav?: unknown; error?: unknown };
    try {
      message = JSON.parse(line) as typeof message;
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
    if (typeof message.wav === 'string') pending.resolve(Buffer.from(message.wav, 'base64'));
    else pending.reject(new Error(String(message.error ?? 'no audio')));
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
      pending.reject(new Error('the voice helper stopped'));
    }
    if (this.stopped) return;
    const again = this.restarts < this.options.maxRestarts;
    this.options.log(`Voice helper: ${why}. ${again ? 'Restarting it.' : 'Giving up: the game carries on without voices.'}`);
    this.onDown();
    if (!again) return;
    this.restarts++;
    this.timer = setTimeout(() => this.start(), this.options.restartDelayMs);
  }

  speak(request: SpeechRequest): Promise<Buffer> {
    const child = this.child;
    if (!child || !this.ready || this.pending) return Promise.reject(new Error('the voice helper is not free'));
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => this.fail(child, 'a sentence took too long'), this.options.requestTimeoutMs);
      this.pending = { id, resolve, reject, timer };
      child.stdin.write(`${JSON.stringify({ id, ...request })}\n`);
    });
  }

  stop(): void {
    this.stopped = true;
    clearTimeout(this.timer);
    const child = this.child;
    if (child) this.fail(child, 'stopped');
  }
}
