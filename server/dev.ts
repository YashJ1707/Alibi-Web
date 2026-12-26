// `npm run dev`: the game server and Vite together. No shell, so nothing to quote.
import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

const parts: [string, string[]][] = [
  ['game server', [at('./main.ts')]],
  ['web server', [at('../node_modules/vite/bin/vite.js'), '--config', at('../web/vite.config.ts')]],
];

const running = new Map<string, ChildProcess>();
let stopping = false;

function stop(code: number) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of running.values()) child.kill();
}

for (const [name, args] of parts) {
  const child = spawn(process.execPath, args, { stdio: 'inherit', shell: false });
  running.set(name, child);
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
    if (!interrupted) console.error(`The ${name} stopped (${signal ?? `exit ${code}`}). Stopping the other one.`);
    stop(interrupted ? 0 : 1);
  });
}

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
