// Starts the game server on this computer only.
import { ClaudeCliClient } from '../agents/claudeCli.ts';
import { FakeLlmClient } from '../agents/fake.ts';
import { createApp } from './app.ts';

export const HOST = '127.0.0.1';
export const PORT = 8787;

const fake = process.env.ALIBI_FAKE_LLM === '1';
const server = createApp({ client: fake ? new FakeLlmClient() : new ClaudeCliClient() });

server.on('error', (err: NodeJS.ErrnoException) => {
  console.error(err.code === 'EADDRINUSE'
    ? `Port ${PORT} is already in use. Is the game already running?`
    : `The game server failed: ${err.message}`);
  process.exit(1);
});
server.listen(PORT, HOST, () => {
  console.log(`Game server on http://${HOST}:${PORT}${fake ? ' (fake suspects, no model calls)' : ''}`);
});
