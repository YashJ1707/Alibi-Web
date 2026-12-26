// The browser's only way to the game.
import type { PlayerView } from '../../engine/view.ts';

export interface Answer {
  view: PlayerView;
  wrongAccusationCost: number;
  /** The suspects are scripted stand-ins, not real ones. */
  testMode: boolean;
  /** The server can speak the suspects' lines. */
  voiceReady: boolean;
  /** The server can write down a recording itself. */
  listenReady: boolean;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

const UNREACHABLE = 'Could not reach the game server. Check that it is still running, then try again.';

export function createApi(fetcher: Fetch = (url, init) => fetch(url, init)) {
  async function call(path: string, body?: object): Promise<Answer> {
    let res: Response;
    try {
      res = await fetcher(path, body === undefined ? undefined : {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
    } catch {
      throw new ApiError(UNREACHABLE, 0);
    }
    const data = (await res.json().catch(() => null)) as (Partial<Answer> & { error?: unknown }) | null;
    if (res.ok && data?.view) return data as Answer;
    throw new ApiError(typeof data?.error === 'string' ? data.error : UNREACHABLE, res.status);
  }
  const game = (id: string, action: string) => `/api/games/${encodeURIComponent(id)}${action}`;

  /** A 16 kHz mono WAV in, its words out. */
  async function transcribe(wav: Uint8Array<ArrayBuffer>, signal?: AbortSignal): Promise<string> {
    let res: Response;
    try {
      res = await fetcher('/api/transcribe', {
        method: 'POST', headers: { 'content-type': 'audio/wav' }, body: wav, ...(signal ? { signal } : {}),
      });
    } catch {
      throw new ApiError(UNREACHABLE, 0);
    }
    const data = (await res.json().catch(() => null)) as { text?: unknown; error?: unknown } | null;
    if (res.ok && typeof data?.text === 'string') return data.text;
    throw new ApiError(typeof data?.error === 'string' ? data.error : UNREACHABLE, res.status);
  }

  return {
    transcribe,
    create: (caseId: string) => call('/api/games', { caseId }),
    get: (id: string) => call(game(id, '')),
    examine: (id: string, propId: string) => call(game(id, '/examine'), { propId }),
    talk: (id: string, suspectId: string, text: string, showIds: string[]) =>
      call(game(id, '/talk'), { suspectId, text, showIds }),
    end: (id: string) => call(game(id, '/end'), {}),
    accuse: (id: string, suspectId: string, motiveId: string) => call(game(id, '/accuse'), { suspectId, motiveId }),
  };
}

export type Api = ReturnType<typeof createApi>;
