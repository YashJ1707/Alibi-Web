// Where the installed voice lives. Everything is inside .voice/ in the repo: delete it to remove it.
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

export const VOICE_DIR = fileURLToPath(new URL('../.voice/', import.meta.url));
export const PYTHON = join(VOICE_DIR, 'venv', 'Scripts', 'python.exe');
export const MODEL_DIR = join(VOICE_DIR, 'model');
/** Written by setup as its last step. */
export const READY_FILE = join(VOICE_DIR, 'ready.json');
export const HELPER = fileURLToPath(new URL('./helper.py', import.meta.url));

/** The speech-to-text model, and the marker setup writes once it has worked. */
export const LISTEN_MODEL_DIR = join(VOICE_DIR, 'whisper');
export const LISTEN_READY_FILE = join(VOICE_DIR, 'listen.json');
export const LISTEN_HELPER = fileURLToPath(new URL('./listen.py', import.meta.url));
