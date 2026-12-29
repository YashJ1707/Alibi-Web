// What a first start needs, checked before anything runs, so the player gets a fix and not a stack
// trace. No npm imports: this is what reports that they are not installed.
import { spawn as nodeSpawn } from 'node:child_process';
import type { ChildProcess, SpawnOptions } from 'node:child_process';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { findClaude } from '../agents/claudePath.ts';
import type { ClaudeLookup } from '../agents/claudePath.ts';

type Spawn = (command: string, args: string[], options: SpawnOptions) => ChildProcess;

const VITE = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url));
const SETUP = 'https://code.claude.com/docs/en/setup';
const DEMO = 'To look round without Claude, run npm run demo.';
const TIMEOUT_MS = 20_000;

export const MESSAGES = {
  packages: "The game's packages are not installed yet. Run `npm install` in this folder, then start again.",
  missing: `The suspects need Claude Code, which was not found or would not run. Install it from ${SETUP}, then start again. ${DEMO}`,
  shim: `Claude Code was installed through npm in a way the game cannot run. Install it with the native installer from ${SETUP}, then start again. ${DEMO}`,
  signedOut: `Claude Code is not signed in. Run \`claude\` once and sign in, then start again. ${DEMO}`,
};

export interface Preflight {
  testMode: boolean;
  spawn?: Spawn;
  claude?: ClaudeLookup;
  exists?: (path: string) => boolean;
  timeoutMs?: number;
}

/** What stops the game from starting, in words for the player, or null. */
export async function preflight({
  testMode, spawn = nodeSpawn, claude, exists = existsSync, timeoutMs = TIMEOUT_MS,
}: Preflight): Promise<string | null> {
  if (!exists(VITE)) return MESSAGES.packages;
  if (testMode) return null;

  const found = claude ?? findClaude();
  if ('problem' in found) return MESSAGES[found.problem];
  const run = (args: string[]) => ask(spawn, found.command, args, timeoutMs);

  // A slow answer is not a no: only a clear failure stops the start.
  const version = await run(['--version']);
  if (version !== 'timeout' && version.code !== 0) return MESSAGES.missing;

  const auth = await run(['auth', 'status']);
  return auth !== 'timeout' && signedOut(auth.stdout) ? MESSAGES.signedOut : null;
}

/** Only a plain `loggedIn: false` counts. Anything else may be somebody who can play. */
function signedOut(stdout: string): boolean {
  try {
    return (JSON.parse(stdout) as { loggedIn?: unknown } | null)?.loggedIn === false;
  } catch {
    return false;
  }
}

/** Runs claude and keeps what it prints to itself: it can hold account details. */
function ask(spawn: Spawn, command: string, args: string[], timeoutMs: number) {
  return new Promise<{ code: number | null; stdout: string } | 'timeout'>((resolve) => {
    const failed = { code: null, stdout: '' };
    let child: ChildProcess;
    try {
      child = spawn(command, args, { cwd: tmpdir(), shell: false, windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
    } catch {
      resolve(failed);
      return;
    }
    let stdout = '';
    const timer = setTimeout(() => {
      child.kill();
      resolve('timeout');
    }, timeoutMs);
    child.stdout?.setEncoding('utf8').on('data', (d: string) => { stdout += d; });
    child.on('error', () => { clearTimeout(timer); resolve(failed); });
    child.on('close', (code) => { clearTimeout(timer); resolve({ code, stdout }); });
  });
}
