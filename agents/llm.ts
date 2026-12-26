export interface LlmRequest {
  suspectId: string;
  /** Persona and rules. Never contains player text. */
  system: string;
  /** JSON document sent on stdin. */
  input: string;
  schema: object;
}

export interface LlmResult { output: unknown; ms: number; costUsd?: number }

export interface LlmClient {
  complete(request: LlmRequest): Promise<LlmResult>;
}
