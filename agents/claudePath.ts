// Where the `claude` program is. Node built-ins only: dev.ts loads this before npm packages are checked.
// It is always started without a shell, and on Windows that rules out the `claude.cmd` shim npm makes.
import { existsSync } from 'node:fs';
import { win32 } from 'node:path';

export type ClaudeLookup =
  | { command: string }
  /** `shim`: only a claude.cmd that leads to no program we can start. */
  | { problem: 'missing' | 'shim' };

export function findClaude(
  env: Record<string, string | undefined> = process.env,
  platform: string = process.platform,
  exists: (path: string) => boolean = existsSync,
): ClaudeLookup {
  // Elsewhere the system searches PATH itself.
  if (platform !== 'win32') return { command: 'claude' };
  // The variable is usually spelt `Path`, and a copy of process.env keeps that spelling.
  const path = Object.entries(env).find(([name]) => name.toUpperCase() === 'PATH')?.[1] ?? '';
  const dirs = path.split(';').map((dir) => dir.replaceAll('"', '')).filter((dir) => win32.isAbsolute(dir));

  const exe = dirs.map((dir) => win32.join(dir, 'claude.exe')).find(exists);
  if (exe) return { command: exe };

  const shims = dirs.filter((dir) => exists(win32.join(dir, 'claude.cmd')));
  // A global npm install keeps the real program in node_modules beside the shim.
  const behind = shims
    .map((dir) => win32.join(dir, 'node_modules', '@anthropic-ai', 'claude-code', 'bin', 'claude.exe'))
    .find(exists);
  if (behind) return { command: behind };
  return { problem: shims.length ? 'shim' : 'missing' };
}
