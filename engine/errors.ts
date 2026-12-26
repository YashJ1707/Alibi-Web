export type GameErrorCode = 'invalid' | 'busy' | 'over';

/** A player action the game refuses. The message is safe to show the player. */
export class GameError extends Error {
  code: GameErrorCode;
  constructor(message: string, code: GameErrorCode = 'invalid') {
    super(message);
    this.name = 'GameError';
    this.code = code;
  }
}
