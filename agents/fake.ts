// Stands in for the model in tests and in `play --fake`.
import type { LlmClient, LlmRequest, LlmResult } from './llm.ts';

/** Returns the reply object, or an Error to make the call fail. undefined = use the default. */
export type FakeScript = (request: LlmRequest, input: Record<string, unknown>) => unknown;

interface Offer { move: string; claims: { id: string; text: string }[] }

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
  return {
    line: claim ? claim.text : 'I have nothing to say about that.',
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
