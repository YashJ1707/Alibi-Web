// `npm run dev`: the game server and Vite together. No shell, so nothing to quote.
// `--open` (npm start) opens the browser; `--demo` (npm run demo) is test mode.
// Only node built-ins and our own files that use nothing else: preflight reports missing packages.
import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { launch } from './flags.ts';
import { settings } from './ports.ts';
import { preflight } from './preflight.ts';

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

const running = new Map<string, ChildProcess>();
let stopping = false;

function stop(code: number) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of running.values()) child.kill();
}

function start(name: string, args: string[], onReady?: () => void) {
  const child = spawn(process.execPath, args, {
    stdio: onReady ? ['inherit', 'inherit', 'inherit', 'ipc'] : 'inherit', shell: false,
  });
  running.set(name, child);
  if (onReady) child.once('message', onReady);
  child.on('error', (err) => {
    console.error(`The ${name} could not start: ${err.message}`);
    running.delete(name);
    stop(1);
  });
  child.on('exit', (code, signal) => {
    running.delete(name);
    if (stopping) return;
    // Ctrl+C reaches the children too, possibly before this process.
    const interrupted = signal === 'SIGINT' || code === 130 || code === 0xc000013a;
    if (!interrupted) console.error(`The ${name} stopped (${signal ?? `exit ${code}`}). Stopping.`);
    stop(interrupted ? 0 : 1);
  });
}

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));

try {
  // Before settings(): demo mode has its own ports.
  const { vite } = launch(process.argv.slice(2), process.env);
  const problem = await preflight({ testMode: settings().testMode });
  if (problem) throw new Error(problem);
  // The page only starts once our own game server holds its port: never proxy to someone else's.
  start('game server', [at('./main.ts')], () => {
    if (!stopping) start('web server', vite);
  });
} catch (err) {
  console.error((err as Error).message);
  process.exitCode = 1;
}
