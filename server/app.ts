// The HTTP API. Every successful answer is built from PlayerView; nothing else about a case leaves here.
import { createServer } from 'node:http';
import type { IncomingMessage, Server, ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { GameSession, MAX_QUESTION } from '../agents/game.ts';
import type { LlmClient } from '../agents/llm.ts';
import type { Logger } from '../agents/log.ts';
import { GameError } from '../engine/errors.ts';
import { loadCase } from '../engine/loader.ts';
import type { VoiceService } from '../voice/service.ts';
import { REAL_PORTS } from './ports.ts';
import { lineRef, VOICE_PATH, voiceRoute } from './voice.ts';

export const MAX_BODY = 16 * 1024;
const MAX_GAMES = 100;
const MAX_SHOWN = 100;
const CASE_ID = /^[a-z0-9-]+$/;
const LOCAL_HOSTS = ['127.0.0.1', 'localhost', '[::1]'];
const GAME_PATH = /^\/api\/games\/([A-Za-z0-9-]{1,64})(?:\/(examine|talk|end|accuse))?$/;

/** A refused request. The message is safe to send. */
class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export interface AppOptions {
  client: LlmClient;
  logger?: Logger;
  /** Ports, besides the server's own, that a browser page may call from. */
  webPorts?: number[];
  /** The suspects are scripted: the browser is told, so it can say so on screen. */
  testMode?: boolean;
  /** Speaks the suspects' lines. Left out: the game is text only. */
  voice?: VoiceService;
}

function send(res: ServerResponse, status: number, body: unknown): void {
  if (res.headersSent || res.destroyed) return;
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  });
  res.end(JSON.stringify(body));
}

/** Stops DNS rebinding (Host) and calls from other sites (Origin). */
function checkCaller(req: IncomingMessage, ports: number[]): void {
  const host = req.headers.host ?? '';
  const name = host.replace(/:\d+$/, '');
  if (!LOCAL_HOSTS.includes(name)) throw new HttpError(403, 'This game only answers on this computer.');
  const origin = req.headers.origin;
  if (origin === undefined) return;
  const allowed = ports.some((port) => LOCAL_HOSTS.some((h) => origin === `http://${h}:${port}`));
  if (!allowed) throw new HttpError(403, 'Requests from that page are not allowed.');
}

async function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const type = (req.headers['content-type'] ?? '').split(';')[0]!.trim().toLowerCase();
  if (type !== 'application/json') throw new HttpError(415, 'Send application/json.');
  const chunks: Buffer[] = [];
  let size = 0;
  // Read to the end even when too large, so the answer reaches the caller.
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size <= MAX_BODY) chunks.push(chunk as Buffer);
  }
  if (size > MAX_BODY) throw new HttpError(413, 'That request is too large.');
  let body: unknown;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, 'The request is not valid JSON.');
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new HttpError(400, 'The request must be a JSON object.');
  }
  return body as Record<string, unknown>;
}

function str(body: Record<string, unknown>, key: string): string {
  const value = body[key];
  if (typeof value !== 'string' || !value || value.length > 100) throw new HttpError(400, `${key} is missing or wrong.`);
  return value;
}

function question(body: Record<string, unknown>): string {
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  if (!text || text.length > MAX_QUESTION) throw new HttpError(400, `A question must be 1 to ${MAX_QUESTION} characters.`);
  return text;
}

function shownIds(body: Record<string, unknown>): string[] {
  const ids = body.showIds ?? [];
  if (!Array.isArray(ids) || ids.length > MAX_SHOWN || !ids.every((x) => typeof x === 'string')) {
    throw new HttpError(400, 'showIds is wrong.');
  }
  return ids as string[];
}

export function createApp({ client, logger, webPorts = [REAL_PORTS.web], testMode = false, voice }: AppOptions): Server {
  const games = new Map<string, GameSession>();

  const answer = (session: GameSession) => ({
    view: session.view,
    testMode,
    voiceReady: voice?.ready ?? false,
    // Public rule the player is told before accusing; PlayerView does not carry it.
    wrongAccusationCost: session.caseFile.limits.wrongAccusationCost,
  });

  function newGame(body: Record<string, unknown>): GameSession {
    const caseId = str(body, 'caseId');
    if (!CASE_ID.test(caseId)) throw new HttpError(400, 'There is no such case.');
    let caseFile;
    try {
      caseFile = loadCase(caseId);
    } catch (err) {
      const message = (err as Error).message;
      if (message.startsWith('No case called')) throw new HttpError(404, 'There is no such case.');
      console.error(message);
      throw new HttpError(500, 'That case could not be loaded.');
    }
    const session = new GameSession({ caseFile, client, ...(logger ? { logger } : {}) });
    if (games.size >= MAX_GAMES) {
      const oldest = [...games].find(([, g]) => !g.isBusy);
      if (oldest) games.delete(oldest[0]);
    }
    games.set(session.gameId, session);
    return session;
  }

  /** Starts on the new line without holding up, or failing, the text reply. */
  function speak(session: GameSession, suspectId: string): void {
    try {
      const { view } = session;
      const ref = lineRef(view, suspectId, (view.transcripts[suspectId]?.length ?? 0) - 1);
      if (ref) voice?.say(ref);
    } catch (err) {
      console.error(err);
    }
  }

  async function route(req: IncomingMessage, res: ServerResponse, ports: number[]): Promise<void> {
    checkCaller(req, ports);
    const path = (req.url ?? '').split('?')[0]!;
    if (path === '/api/games') {
      if (req.method !== 'POST') throw new HttpError(405, 'Method not allowed.');
      return send(res, 201, answer(newGame(await readBody(req))));
    }
    const spoken = VOICE_PATH.exec(path);
    if (spoken) return voiceRoute(voice, spoken, (id) => games.get(id)?.view, req, res);
    const match = GAME_PATH.exec(path);
    if (!match) throw new HttpError(404, 'Not found.');
    const [, gameId, action] = match;
    if (req.method !== (action ? 'POST' : 'GET')) throw new HttpError(405, 'Method not allowed.');
    const body = action ? await readBody(req) : {};
    const session = games.get(gameId!);
    if (!session) throw new HttpError(404, 'That game is no longer running.');

    if (action === 'examine') session.examine(str(body, 'propId'));
    else if (action === 'talk') {
      const suspectId = str(body, 'suspectId');
      await session.talk(suspectId, question(body), shownIds(body));
      speak(session, suspectId);
    }
    else if (action === 'end') await session.end();
    else if (action === 'accuse') session.accuse(str(body, 'suspectId'), str(body, 'motiveId'));
    send(res, 200, answer(session));
  }

  const server = createServer((req, res) => {
    const own = (server.address() as AddressInfo).port;
    route(req, res, [own, ...webPorts]).catch((err: unknown) => {
      req.resume();
      if (err instanceof HttpError) return send(res, err.status, { error: err.message });
      if (err instanceof GameError) return send(res, err.code === 'invalid' ? 400 : 409, { error: err.message });
      console.error(err);
      send(res, 500, { error: 'Something went wrong on the server.' });
    });
  });
  return server;
}
