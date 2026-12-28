// The browser's only way to the game.
import type { GivenOrder } from '../../engine/types.ts';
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

export type { GivenOrder, PlayerView };
/** warning: a content warning, to show before the case is started. */
export interface CaseSummary { id: string; title: string; tagline: string; basedOn: string | null; warning?: string }
export interface CaseList { cases: CaseSummary[]; testMode: boolean }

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
  async function request<T>(path: string, body: object | undefined, isGood: (data: T) => boolean): Promise<T> {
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
    const data = (await res.json().catch(() => null)) as (T & { error?: unknown }) | null;
    if (res.ok && data && isGood(data)) return data;
    throw new ApiError(typeof data?.error === 'string' ? data.error : UNREACHABLE, res.status);
  }
  const call = (path: string, body?: object) => request<Answer>(path, body, (data) => Boolean(data.view));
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
    cases: async (): Promise<CaseList> => {
      const data = await request<CaseList>('/api/cases', undefined, (d) => Array.isArray(d.cases));
      return { cases: data.cases, testMode: data.testMode === true };
    },
    create: (caseId: string) => call('/api/games', { caseId }),
    get: (id: string) => call(game(id, '')),
    examine: (id: string, propId: string) => call(game(id, '/examine'), { propId }),
    /** order goes with the interview this ends, when it is a new suspect who is spoken to. */
    talk: (id: string, suspectId: string, text: string, showIds: string[], order?: GivenOrder) =>
      call(game(id, '/talk'), { suspectId, text, showIds, ...(order ? { order } : {}) }),
    end: (id: string, order?: GivenOrder) => call(game(id, '/end'), order ? { order } : {}),
    plant: (id: string, suspectId: string, about: string) => call(game(id, '/plant'), { suspectId, about }),
    accuse: (id: string, suspectId: string, motiveId: string) => call(game(id, '/accuse'), { suspectId, motiveId }),
  };
}

export type Api = ReturnType<typeof createApi>;
