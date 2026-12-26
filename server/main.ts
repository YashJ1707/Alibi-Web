// Starts the game server on this computer only.
import { ClaudeCliClient } from '../agents/claudeCli.ts';
import { FakeLlmClient } from '../agents/fake.ts';
import { createApp } from './app.ts';
import { localModels } from './models.ts';
import { settings } from './ports.ts';
import type { Settings } from './ports.ts';

export const HOST = '127.0.0.1';

let config: Settings;
try {
  config = settings();
} catch (err) {
  console.error((err as Error).message);
  process.exit(1);
}
const { testMode, api, web } = config;
const { voice, listener } = localModels(process.env);
const server = createApp({
  voice,
  ...(listener ? { listener } : {}),
  client: testMode ? new FakeLlmClient() : new ClaudeCliClient(), testMode, webPorts: [web],
});

server.on('error', (err: NodeJS.ErrnoException) => {
  console.error(err.code === 'EADDRINUSE'
    ? `Port ${api} is already in use. Is a game already running? Stop it, or set ALIBI_API_PORT.`
    : `The game server failed: ${err.message}`);
  process.exit(1);
});
server.listen(api, HOST, () => {
  voice.start();
  listener?.start();
  console.log(`Game server on http://${HOST}:${api}${testMode ? ' (TEST MODE: scripted replies, no model calls)' : ''}`);
  // `npm run dev` waits for this before it opens the page, so the page never talks to another server.
  process.send?.('listening');
});
