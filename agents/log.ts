import { appendFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface CallLog {
  time: string;
  gameId: string;
  suspectId: string;
  kind: 'reply' | 'message';
  system: string;
  input: string;
  reply: unknown;
  move: string | null;
  ms: number | null;
  costUsd: number | null;
  error: string | null;
}

export type Logger = (entry: CallLog) => void;

const LOG_DIR = fileURLToPath(new URL('../logs', import.meta.url));

/** One JSON object per line in logs/calls.jsonl. A failed write must not break the game. */
export function fileLogger(dir: string = LOG_DIR): Logger {
  return (entry) => {
    try {
      mkdirSync(dir, { recursive: true });
      appendFileSync(join(dir, 'calls.jsonl'), `${JSON.stringify(entry)}\n`, 'utf8');
    } catch (err) {
      console.error(`Could not write call log: ${(err as Error).message}`);
    }
  };
}
