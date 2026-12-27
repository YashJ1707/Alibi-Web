// Stands in for the model in tests and in `play --fake`.
import { topicWords } from './lineCheck.ts';
import type { LlmClient, LlmRequest, LlmResult } from './llm.ts';

/** Returns the reply object, or an Error to make the call fail. undefined = use the default. */
export type FakeScript = (request: LlmRequest, input: Record<string, unknown>) => unknown;

interface Offer { move: string; claims: { id: string; text?: string; noteAboutYou?: string }[] }

// Plainly not a suspect. Taken in turn, so that a conversation does not repeat itself.
const TEST_LINES = [
  'This is a test line, not a real suspect speaking.',
  'I am only the stand-in used for checking the game.',
  'No model is running here, so my words mean nothing.',
  'You are hearing a placeholder written by a programmer.',
  'Fake mode here: I cannot understand any of your questions.',
  'My script just cycles through dummy sentences like this one.',
  'Start the game without the fake option to meet real people.',
  'Another canned test reply, sent while nobody is thinking.',
];

function testLine(input: Record<string, unknown>): string {
  const turn = ((input.conversationSoFar ?? []) as unknown[]).length;
  const asked = String(input.inspectorSays).split(/\s+/).slice(0, 3).join(' ');
  return `[TEST] ${TEST_LINES[turn % TEST_LINES.length]} (You began: "${asked}")`;
}

/** Picks the first legal option, sharing its first claim. */
function firstLegal(input: Record<string, unknown>): unknown {
  if (input.task === 'message') {
    const recipients = input.recipients as { to: string; allowed: Offer[] }[];
    for (const r of recipients) {
      const share = r.allowed.find((o) => o.move === 'share');
      const claim = share?.claims[0];
      if (claim) return { line: 'You should know this.', move: 'share', claimIds: [claim.id], to: r.to };
    }
    return { line: '', move: 'withhold', claimIds: [], to: '' };
  }
  const offer = (input.allowed as Offer[])[0]!;
  const claim = offer.claims[0];
  // A claim has to be spoken of to count, so the stand-in names a few of its words.
  const about = claim ? ` (Note: ${topicWords(claim.noteAboutYou ?? claim.text ?? '').slice(0, 6).join(', ')})` : '';
  return {
    line: testLine(input) + about,
    move: offer.move,
    claimIds: claim ? [claim.id] : [],
  };
}

export class FakeLlmClient implements LlmClient {
  requests: LlmRequest[] = [];
  private script: FakeScript | undefined;

  constructor(script?: FakeScript) {
    this.script = script;
  }

  async complete(request: LlmRequest): Promise<LlmResult> {
    this.requests.push(request);
    const input = JSON.parse(request.input) as Record<string, unknown>;
    const scripted = this.script?.(request, input);
    if (scripted instanceof Error) throw scripted;
    return { output: scripted === undefined ? firstLegal(input) : scripted, ms: 0 };
  }
}
