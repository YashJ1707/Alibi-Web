// The HTTP API. Every successful answer is built from PlayerView; nothing else about a case leaves here.
import { createServer } from 'node:http';
import type { IncomingMessage, Server, ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { GameSession, MAX_QUESTION } from '../agents/game.ts';
import type { LlmClient } from '../agents/llm.ts';
import type { Logger } from '../agents/log.ts';
import { GameError } from '../engine/errors.ts';
import { listCases, loadCase } from '../engine/loader.ts';
import type { GivenOrder } from '../engine/types.ts';
import type { ListenHelper } from '../voice/listen.ts';
import type { VoiceService } from '../voice/service.ts';
import { REAL_PORTS } from './ports.ts';
import { lineRef, VOICE_PATH, voiceRoute } from './voice.ts';
import { isRecording, MAX_AUDIO } from './wav.ts';

export const MAX_BODY = 16 * 1024;
const MAX_GAMES = 100;
const MAX_SHOWN = 100;
const CASE_ID = /^[a-z0-9-]+$/;
const LOCAL_HOSTS = ['127.0.0.1', 'localhost', '[::1]'];
const GAME_PATH = /^\/api\/games\/([A-Za-z0-9-]{1,64})(?:\/(examine|talk|end|accuse|plant))?$/;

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
  /** Writes down the player's recordings. Left out: only the browser's own speech to text. */
  listener?: ListenHelper;
  /** Where the case files are, when not in cases/. */
  casesDir?: string;
  /** Where the cast blocks are, when not in cast/. */
  castDir?: string;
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

/** The body, if it says it is of this type and is no bigger than max. */
export async function readRaw(req: IncomingMessage, wanted: string, max: number): Promise<Buffer> {
  const type = (req.headers['content-type'] ?? '').split(';')[0]!.trim().toLowerCase();
  if (type !== wanted) throw new HttpError(415, `Send ${wanted}.`);
  const chunks: Buffer[] = [];
  let size = 0;
  // Read to the end even when too large, so the answer reaches the caller.
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size <= max) chunks.push(chunk as Buffer);
  }
  if (size > max) throw new HttpError(413, 'That request is too large.');
  return Buffer.concat(chunks);
}

async function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const raw = await readRaw(req, 'application/json', MAX_BODY);
  let body: unknown;
  try {
    body = JSON.parse(raw.toString('utf8'));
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

/** The order with a talk or an end, if there is one. The engine judges what it names. */
function order(body: Record<string, unknown>): GivenOrder | undefined {
  const given = body.order;
  if (given === undefined) return undefined;
  const o = (typeof given === 'object' && given !== null && !Array.isArray(given) ? given : {}) as Record<string, unknown>;
  const { kind, suspectIds } = o;
  if (Object.keys(o).sort().join() !== 'kind,suspectIds' || (kind !== 'guard' && kind !== 'apart' && kind !== 'listen')
    || !Array.isArray(suspectIds) || suspectIds.length < 1 || suspectIds.length > 2
    || !suspectIds.every((x) => typeof x === 'string' && x !== '' && x.length <= 100)) {
    throw new HttpError(400, 'order is wrong.');
  }
  return { kind, suspectIds: suspectIds as string[] };
}

export function createApp({ client, logger, webPorts = [REAL_PORTS.web], testMode = false, voice, listener, casesDir, castDir }: AppOptions): Server {
  const games = new Map<string, GameSession>();

  const answer = (session: GameSession) => ({
    view: session.view,
    testMode,
    voiceReady: voice?.ready ?? false,
    // Installed and not given up on. It may still be loading: the route says so if it is.
    listenReady: listener?.available ?? false,
    // Public rule the player is told before accusing; PlayerView does not carry it.
    wrongAccusationCost: session.caseFile.limits.wrongAccusationCost,
  });

  function newGame(body: Record<string, unknown>): GameSession {
    const caseId = str(body, 'caseId');
    if (!CASE_ID.test(caseId)) throw new HttpError(400, 'There is no such case.');
    let caseFile;
    try {
      caseFile = loadCase(caseId, casesDir, castDir);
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

  const voiceOf = (gameId: string, suspectId: string) =>
    games.get(gameId)?.caseFile.suspects.find((s) => s.id === suspectId)?.voice;

  /** Starts on the new line without holding up, or failing, the text reply. */
  function speak(session: GameSession, suspectId: string): void {
    try {
      const { view } = session;
      const ref = lineRef(view, suspectId, (view.transcripts[suspectId]?.length ?? 0) - 1, voiceOf(session.gameId, suspectId));
      if (ref) voice?.say(ref);
    } catch (err) {
      console.error(err);
    }
  }

  /** The words in a recording, for the player to edit. The audio is neither kept nor logged. */
  async function transcribe(req: IncomingMessage): Promise<string> {
    const wav = await readRaw(req, 'audio/wav', MAX_AUDIO);
    if (!isRecording(wav)) throw new HttpError(400, 'That is not a recording this game can read.');
    if (!listener?.available) throw new HttpError(503, 'Listening on this computer is not available. Type your question instead.');
    if (!listener.ready) throw new HttpError(503, 'Listening is still starting. Try again in a moment, or type.');
    // Nothing waits between this check and the call, so only one recording is ever in hand.
    if (listener.busy) throw new HttpError(429, 'Still writing down the last recording. Try again in a moment.');
    try {
      return (await listener.transcribe(wav)).slice(0, MAX_QUESTION);
    } catch {
      throw new HttpError(503, 'That recording could not be turned into text. Try again, or type.');
    }
  }

  async function route(req: IncomingMessage, res: ServerResponse, ports: number[]): Promise<void> {
    checkCaller(req, ports);
    const path = (req.url ?? '').split('?')[0]!;
    if (path === '/api/games') {
      if (req.method !== 'POST') throw new HttpError(405, 'Method not allowed.');
      return send(res, 201, answer(newGame(await readBody(req))));
    }
    if (path === '/api/cases') {
      if (req.method !== 'GET') throw new HttpError(405, 'Method not allowed.');
      return send(res, 200, { cases: listCases(casesDir, console.error, castDir), testMode });
    }
    if (path === '/api/transcribe') {
      if (req.method !== 'POST') throw new HttpError(405, 'Method not allowed.');
      return send(res, 200, { text: await transcribe(req) });
    }
    const spoken = VOICE_PATH.exec(path);
    if (spoken) return voiceRoute(voice, spoken, (id) => games.get(id)?.view, req, res, voiceOf);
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
      const view = await session.talk(suspectId, question(body), shownIds(body), order(body));
      // One who died in the round before the question has no new line.
      if (!view.dead?.includes(suspectId)) speak(session, suspectId);
    }
    else if (action === 'end') await session.end(order(body));
    else if (action === 'plant') session.plant(str(body, 'suspectId'), str(body, 'about'));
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
