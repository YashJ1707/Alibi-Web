// Runs one suspect call through `claude -p`, from an empty temp directory so it cannot
// read this repo. Player text only ever travels on stdin.
import { spawn as nodeSpawn } from 'node:child_process';
import type { ChildProcess, SpawnOptions } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findClaude } from './claudePath.ts';
import type { LlmClient, LlmRequest, LlmResult } from './llm.ts';

export type Spawn = (command: string, args: string[], options: SpawnOptions) => ChildProcess;

const TIMEOUT_MS = 60_000;

/** The program to start. When none was found, the plain name, so the call fails and says so. */
export function claudeCommand(): string {
  const found = findClaude();
  return 'command' in found ? found.command : 'claude';
}

export class ClaudeCliClient implements LlmClient {
  private spawn: Spawn;
  private timeoutMs: number;
  private command: string;

  constructor({ spawn = nodeSpawn, timeoutMs = TIMEOUT_MS, command = claudeCommand() }: {
    spawn?: Spawn; timeoutMs?: number; command?: string;
  } = {}) {
    this.spawn = spawn;
    this.command = command;
    this.timeoutMs = timeoutMs;
  }

  async complete(request: LlmRequest): Promise<LlmResult> {
    const dir = await mkdtemp(join(tmpdir(), 'alibi-'));
    try {
      const persona = join(dir, 'persona.txt');
      await writeFile(persona, request.system, 'utf8');
      const args = [
        '-p', '--safe-mode', '--tools', '', '--strict-mcp-config', '--no-session-persistence',
        '--system-prompt-file', persona, '--model', 'haiku', '--output-format', 'json',
        '--json-schema', JSON.stringify(request.schema),
      ];
      const started = Date.now();
      const stdout = await this.run(args, dir, request.input);
      return parseOutput(stdout, Date.now() - started);
    } finally {
      // A child that was just killed can still hold the directory on Windows.
      await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
    }
  }

  private run(args: string[], cwd: string, input: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const child = this.spawn(this.command, args, { cwd, shell: false, windowsHide: true });
      let out = '';
      let err = '';
      const timer = setTimeout(() => {
        child.kill();
        reject(new Error(`claude timed out after ${this.timeoutMs} ms`));
      }, this.timeoutMs);
      child.stdout?.setEncoding('utf8').on('data', (d: string) => { out += d; });
      child.stderr?.setEncoding('utf8').on('data', (d: string) => { err += d; });
      child.on('error', (e) => { clearTimeout(timer); reject(e); });
      child.on('close', (code) => {
        clearTimeout(timer);
        if (code === 0) resolve(out);
        else reject(new Error(`claude exited with ${code}: ${(err || out).slice(0, 500)}`));
      });
      child.stdin?.on('error', () => {}); // reported through 'close'
      child.stdin?.end(input, 'utf8');
    });
  }
}

export function parseOutput(stdout: string, elapsedMs: number): LlmResult {
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(stdout) as Record<string, unknown>;
  } catch {
    throw new Error(`claude did not return JSON: ${stdout.slice(0, 200)}`);
  }
  if (data.is_error) throw new Error(`claude reported an error: ${String(data.result).slice(0, 500)}`);
  return {
    output: data.structured_output ?? data.result,
    ms: typeof data.duration_ms === 'number' ? data.duration_ms : elapsedMs,
    ...(typeof data.total_cost_usd === 'number' ? { costUsd: data.total_cost_usd } : {}),
  };
}
