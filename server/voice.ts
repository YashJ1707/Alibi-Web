// The voice routes. The browser names a line by where it is in the transcript, never by its text.
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Voice } from '../engine/types.ts';
import type { PlayerView } from '../engine/view.ts';
import type { LineRef, VoiceService } from '../voice/service.ts';

export const VOICE_PATH = /^\/api\/games\/([A-Za-z0-9-]{1,64})\/voice\/([a-z0-9-]{1,32})\/(\d{1,4})(?:\/(\d{1,3}))?$/;

function send(res: ServerResponse, status: number, type: string, body: string | Buffer): void {
  if (res.headersSent || res.destroyed) return;
  res.writeHead(status, {
    'content-type': type, 'content-length': Buffer.byteLength(body),
    'cache-control': 'no-store', 'x-content-type-options': 'nosniff',
  });
  res.end(body);
}

const json = (res: ServerResponse, status: number, body: unknown) =>
  send(res, status, 'application/json; charset=utf-8', JSON.stringify(body));

/** The line the player has been shown, or undefined if there is none there. */
export function lineRef(view: PlayerView, suspectId: string, exchange: number, voice?: Voice): LineRef | undefined {
  const suspect = view.suspects.find((s) => s.id === suspectId); // also guards the lookup below
  const said = suspect && view.transcripts[suspectId]?.[exchange];
  return said ? { gameId: view.gameId, suspectId, exchange, line: said.line, mood: suspect.mood, ...(voice ? { voice } : {}) } : undefined;
}

/**
 * Answers a path that matched VOICE_PATH. The caller has already checked Host and Origin.
 * viewOf returns undefined for a game that is not running.
 */
export async function voiceRoute(
  voice: VoiceService | undefined, match: RegExpExecArray,
  viewOf: (gameId: string) => PlayerView | undefined,
  req: IncomingMessage, res: ServerResponse,
  /** The case's choice of voice; the view never carries it. */
  voiceOf?: (gameId: string, suspectId: string) => Voice | undefined,
): Promise<void> {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed.' });
  const [, gameId, suspectId, exchange, part] = match;
  const view = viewOf(gameId!);
  if (!view) return json(res, 404, { error: 'That game is no longer running.' });
  const ref = lineRef(view, suspectId!, Number(exchange), voiceOf?.(gameId!, suspectId!));
  if (!ref) return json(res, 404, { error: 'Not found.' });
  const info = voice?.info(ref) ?? { available: false, parts: [] };
  if (part === undefined) return json(res, 200, info);
  if (info.parts.length && Number(part) >= info.parts.length) return json(res, 404, { error: 'Not found.' });

  const gone = new AbortController();
  res.on('close', () => gone.abort());
  const wav = await voice?.part(ref, Number(part), gone.signal);
  if (!wav) return json(res, 503, { error: 'The voice is not available.' });
  send(res, 200, 'audio/wav', wav);
}
