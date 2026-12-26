// Where the installed voice lives. Everything is inside .voice/ in the repo: delete it to remove it.
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

export const VOICE_DIR = fileURLToPath(new URL('../.voice/', import.meta.url));
export const PYTHON = join(VOICE_DIR, 'venv', 'Scripts', 'python.exe');
export const MODEL_DIR = join(VOICE_DIR, 'model');
/** Written by setup as its last step. */
export const READY_FILE = join(VOICE_DIR, 'ready.json');
export const HELPER = fileURLToPath(new URL('./helper.py', import.meta.url));
