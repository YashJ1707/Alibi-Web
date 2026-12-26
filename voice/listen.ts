// Turns the player's recording into text on this computer. The audio goes to the helper over stdin
// and is never written down or logged.
import { existsSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { Helper } from './helper.ts';
import type { HelperOptions } from './helper.ts';
import { LISTEN_HELPER, LISTEN_MODEL_DIR, LISTEN_READY_FILE, PYTHON } from './paths.ts';

export class ListenHelper extends Helper {
  constructor(options: HelperOptions) {
    super({ name: 'Listening helper', without: 'the game carries on without listening on this computer', unit: 'a recording' }, options);
  }

  async transcribe(wav: Buffer): Promise<string> {
    const reply = await this.request({ wav: wav.toString('base64') });
    if (typeof reply.text !== 'string') throw new Error(String(reply.error ?? 'no text'));
    return reply.text.trim();
  }

  /** The helper for the installed model, whether or not `npm run voice:setup` has been run. */
  static real(options: Partial<HelperOptions> = {}): ListenHelper {
    const threads = Math.max(1, Math.min(4, Math.floor(availableParallelism() / 2)));
    return new ListenHelper({
      command: PYTHON,
      args: ['-I', '-X', 'utf8', '-u', LISTEN_HELPER, LISTEN_MODEL_DIR, String(threads)],
      ...options,
    });
  }

  /** undefined if it has not been set up: the game then only has the browser's speech to text. */
  static installed(): ListenHelper | undefined {
    if (!existsSync(LISTEN_READY_FILE) || !existsSync(PYTHON)) {
      console.log('Listening on this computer is not installed. To add it: npm run voice:setup');
      return undefined;
    }
    return ListenHelper.real();
  }
}
