import { ClaudeCliClient } from '../agents/claudeCli.ts';
import { FakeLlmClient } from '../agents/fake.ts';
import { GameSession } from '../agents/game.ts';
import { loadCase } from '../engine/loader.ts';
import { runTerminal } from './terminal.ts';

const args = process.argv.slice(2);
const caseId = args.find((a) => !a.startsWith('--'));
if (!caseId) {
  console.error('Usage: npm run play -- <caseId> [--fake]');
  process.exit(2);
}

let session: GameSession;
try {
  const client = args.includes('--fake') ? new FakeLlmClient() : new ClaudeCliClient();
  session = new GameSession({ caseFile: loadCase(caseId), client });
} catch (err) {
  console.error((err as Error).message);
  process.exit(1);
}

await runTerminal(session, process.stdin, process.stdout, Boolean(process.stdin.isTTY));
