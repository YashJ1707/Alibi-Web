// One running game. The CLI and the server drive the engine through this.
import { randomUUID } from 'node:crypto';
import { GameError } from '../engine/errors.ts';
import { hasFired, isDead } from '../engine/events.ts';
import * as engine from '../engine/game.ts';
import { messageOptions, validateMessage, validateReply } from '../engine/rules.ts';
import type { Checked } from '../engine/rules.ts';
import type { CaseFile, GameState, GivenOrder, Message, MoveOption, Reply } from '../engine/types.ts';
import { toPlayerView } from '../engine/view.ts';
import type { PlayerView } from '../engine/view.ts';
import { fallbackLine, lineProblem, secretProblem, tidyLine } from './lineCheck.ts';
import type { LlmClient, LlmRequest } from './llm.ts';
import { fileLogger } from './log.ts';
import type { CallLog, Logger } from './log.ts';
import { allowedText, buildMessageInput, buildReplyInput, buildSystemPrompt, messageSchema, replySchema } from './prompts.ts';

export const MAX_QUESTION = 500;

interface Asked<T> {
  /** null when both attempts failed. */
  value: T | null;
  /** At least one attempt failed in the client, not just in its reply. */
  outage: boolean;
  /** Both attempts failed in the client. */
  down: boolean;
}

export class GameSession {
  readonly caseFile: CaseFile;
  readonly gameId: string;
  private state: GameState;
  private client: LlmClient;
  private logger: Logger;
  private busy = false;

  constructor({ caseFile, client, logger = fileLogger(), gameId = randomUUID(), state }:
    { caseFile: CaseFile; client: LlmClient; logger?: Logger; gameId?: string; state?: GameState }) {
    this.caseFile = caseFile;
    this.gameId = gameId;
    this.client = client;
    this.logger = logger;
    this.state = state ? structuredClone(state) : engine.newGame(caseFile, gameId);
  }

  /** True while a suspect is being called; actions are refused meanwhile. */
  get isBusy(): boolean {
    return this.busy;
  }

  /** The whole game, private parts included: for saving on this computer, never for the player. */
  snapshot(): GameState {
    return structuredClone(this.state);
  }

  get view(): PlayerView {
    return toPlayerView(this.caseFile, this.state);
  }

  examine(propId: string): PlayerView {
    this.assertIdle();
    this.state = engine.examine(this.caseFile, this.state, propId).state;
    return this.view;
  }

  accuse(suspectId: string, motiveId: string): PlayerView {
    this.assertIdle();
    this.state = engine.accuse(this.caseFile, this.state, suspectId, motiveId);
    return this.view;
  }

  /** Tells a suspect that another has named them. Not a question. */
  plant(suspectId: string, about: string): PlayerView {
    this.assertIdle();
    this.state = engine.plant(this.caseFile, this.state, suspectId, about);
    return this.view;
  }

  /**
   * Asks one question. Talking to someone new first ends the current interrogation, with order if
   * one is given. If the round that follows kills the one to be asked, nothing is asked.
   */
  async talk(suspectId: string, text: string, showIds: string[] = [], order?: GivenOrder): Promise<PlayerView> {
    return this.exclusive(async () => {
      const question = text.trim();
      if (!question || question.length > MAX_QUESTION) {
        throw new GameError(`A question must be 1 to ${MAX_QUESTION} characters.`);
      }
      const active = this.state.active?.suspectId;
      if (active && active !== suspectId) {
        // Refuse a bad request before it ends the interrogation in progress.
        engine.beginQuestion(this.caseFile, { ...this.state, active: null }, suspectId, showIds);
        await this.closeInterrogation(order);
        if (isDead(this.state, suspectId)) return this.view;
      } else if (order) {
        throw new GameError('An order is given as you finish with somebody.');
      }
      const turn = engine.beginQuestion(this.caseFile, this.state, suspectId, showIds);
      const input = buildReplyInput(this.caseFile, turn.state, suspectId, { question, shownIds: showIds, options: turn.options });
      const recent = turn.state.suspects[suspectId]!.history.map((h) => h.line);
      const asked = await this.ask<Reply>('reply', suspectId, input, replySchema(turn.options),
        this.replyCheck(turn.state, suspectId, question, turn.options, recent), allowedText(turn.options));
      // A turn that ends in the stock line was the game's failure: nothing shown counts and no
      // question is spent. Only the line is written down, in the interrogation now open.
      let next = asked.value
        ? engine.applyReply(this.caseFile, turn.state, suspectId, question, showIds, asked.value)
        : engine.applyReply(this.caseFile, { ...this.state, active: turn.state.active }, suspectId, question, [],
          { line: fallbackLine(recent), move: 'withhold', claimIds: [] }, { charge: false });
      if (!asked.value && asked.outage) {
        next = engine.addNotice(next, 'silent', `A fault in the game lost ${this.name(suspectId)}'s answer. This was not a refusal: `
          + 'no question was used, so ask again.');
      }
      this.state = next;
      return this.view;
    });
  }

  /** Ends the interrogation and runs the one message round it earns. */
  async end(order?: GivenOrder): Promise<PlayerView> {
    return this.exclusive(async () => {
      await this.closeInterrogation(order);
      return this.view;
    });
  }

  private async closeInterrogation(order?: GivenOrder): Promise<void> {
    const closed = engine.endInterrogation(this.state);
    const interviewed = closed.interviewed;
    if (!interviewed) {
      if (order) throw new GameError('You asked nothing, so there is no order to give.');
      this.state = closed.state;
      return;
    }
    const before = engine.applyOrder(this.caseFile, closed.state, order);
    // All suspects decide at once, from the same state.
    const results = await Promise.all(this.caseFile.suspects.map(async (s) => {
      const options = messageOptions(this.caseFile, before, s.id);
      if (!options.length) return { id: s.id, asked: null };
      const input = buildMessageInput(this.caseFile, before, s.id, interviewed, options);
      const asked = await this.ask<Message | null>('message', s.id, input, messageSchema(options), (raw) => {
        const checked = validateMessage(this.caseFile, options, raw);
        if (!checked.ok || !checked.value) return checked;
        const reason = this.tellsTooMuch(before, checked.value.line, checked.value.claimIds);
        return reason ? { ok: false, reason } : checked;
      });
      return { id: s.id, asked };
    }));
    const messages = results.flatMap((r) => (r.asked?.value ? [{ ...r.asked.value, from: r.id }] : []));
    let next = engine.applyMessageRound(this.caseFile, before, interviewed, messages);
    for (const r of results) {
      if (r.asked?.down) next = engine.addNotice(next, 'silent', `A fault in the game: ${this.name(r.id)} could not be reached between interviews and sent no word.`);
    }
    this.state = next;
  }

  /** The engine judges the move; the line must also be fit to say aloud. */
  private replyCheck(state: GameState, suspectId: string, question: string, options: MoveOption[], recent: string[]) {
    const inPrompt = new Set([...Object.keys(state.suspects[suspectId]!.known), ...options.flatMap((o) => o.claimIds)]);
    const context = {
      speaker: this.caseFile.suspects.find((s) => s.id === suspectId)!.name,
      claimTexts: this.caseFile.claims.filter((x) => inPrompt.has(x.id)).map((x) => x.text),
      recent,
    };
    const names = this.caseFile.suspects.map((s) => s.name);
    return (raw: unknown): Checked<Reply> => {
      const checked = validateReply(options, raw);
      if (!checked.ok) return checked;
      // A line that carries a claim is left exactly as the model wrote it.
      const line = checked.value.claimIds.length ? checked.value.line : tidyLine(checked.value.line, question, names);
      const carried = this.caseFile.claims.filter((x) => checked.value.claimIds.includes(x.id)).map((x) => x.text);
      const reason = lineProblem(line, { ...context, carried }) ?? this.tellsTooMuch(state, line, checked.value.claimIds);
      return reason ? { ok: false, reason } : { ok: true, value: { ...checked.value, line } };
    };
  }

  private tellsTooMuch(state: GameState, line: string, carried: string[]): string | null {
    const open = new Set([...state.notebook.clueIds, ...state.notebook.claimIds, ...carried]);
    return secretProblem(line, this.caseFile.secretWords ?? [],
      (id) => (id.startsWith('event:') ? hasFired(state, id.slice('event:'.length)) : open.has(id)));
  }

  /** One call, retried once. */
  private async ask<T>(
    kind: CallLog['kind'], suspectId: string, input: Record<string, unknown>, schema: object,
    check: (raw: unknown) => Checked<T>, allowed?: string,
  ): Promise<Asked<T>> {
    const system = buildSystemPrompt(this.caseFile, suspectId);
    let problem: string | undefined;
    let failures = 0;
    for (let attempt = 0; attempt < 2; attempt++) {
      const request: LlmRequest = {
        suspectId, system, schema,
        input: JSON.stringify(problem ? { ...input, yourLastReplyWasRejected: problem } : input),
      };
      const entry: CallLog = {
        time: new Date().toISOString(), gameId: this.gameId, suspectId, kind,
        system, input: request.input, reply: null, move: null, ms: null, costUsd: null, error: null,
      };
      try {
        const result = await this.client.complete(request);
        const checked = check(result.output);
        const move = (result.output as { move?: unknown } | null)?.move;
        this.logger({
          ...entry, reply: result.output, move: typeof move === 'string' ? move : null,
          ms: result.ms, costUsd: result.costUsd ?? null, error: checked.ok ? null : checked.reason,
        });
        if (checked.ok) return { value: checked.value, outage: failures > 0, down: false };
        // Say exactly what was wrong, and again what may be answered.
        problem = allowed ? `${checked.reason}. Answer again, using ${allowed}.` : checked.reason;
      } catch (err) {
        failures++;
        this.logger({ ...entry, error: (err as Error).message });
      }
    }
    return { value: null, outage: failures > 0, down: failures === 2 };
  }

  private name(suspectId: string): string {
    return engine.calledNow(this.caseFile, this.state, this.caseFile.suspects.find((s) => s.id === suspectId)!);
  }

  private assertIdle() {
    if (this.busy) throw new GameError('Wait for the current answer.', 'busy');
  }

  private async exclusive<T>(run: () => Promise<T>): Promise<T> {
    this.assertIdle();
    this.busy = true;
    try {
      return await run();
    } finally {
      this.busy = false;
    }
  }
}
