// The options of server/dev.ts. No npm imports.
import { fileURLToPath } from 'node:url';

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));
export interface Flags {
  /** Scripted suspects: no Claude needed. */
  demo: boolean;
  /** Open the browser when the page is up. */
  open: boolean;
}

export function flags(args: string[]): Flags {
  const unknown = args.filter((arg) => arg !== '--demo' && arg !== '--open');
  if (unknown.length) throw new Error(`Unknown option: ${unknown.join(' ')}. The options are --demo and --open.`);
  return { demo: args.includes('--demo'), open: args.includes('--open') };
}

/** What dev.ts does with its options. `--demo` is set in `env`, which the two servers inherit. */
export function launch(args: string[], env: Record<string, string | undefined>): { vite: string[] } {
  const { demo, open } = flags(args);
  if (demo) env.ALIBI_FAKE_LLM = '1';
  const vite = [at('../node_modules/vite/bin/vite.js'), '--config', at('../web/vite.config.ts')];
  return { vite: open ? [...vite, '--open'] : vite };
}
