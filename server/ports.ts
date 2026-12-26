// Where the game listens. Test mode (scripted suspects) has its own addresses, so it can never be
// mistaken for the real game.
export const REAL_PORTS = { api: 8787, web: 5173 };
export const TEST_PORTS = { api: 8788, web: 5174 };

export interface Settings {
  testMode: boolean;
  api: number;
  web: number;
}

/** Reads ALIBI_FAKE_LLM, ALIBI_API_PORT and ALIBI_WEB_PORT. Throws with a message for the player. */
export function settings(env: Record<string, string | undefined> = process.env): Settings {
  const testMode = env.ALIBI_FAKE_LLM === '1';
  const defaults = testMode ? TEST_PORTS : REAL_PORTS;
  const port = (name: string, fallback: number) => {
    const text = env[name];
    if (!text) return fallback;
    const value = Number(text);
    if (!Number.isInteger(value) || value < 1 || value > 65535) throw new Error(`${name} must be a port number, not "${text}".`);
    if (testMode && Object.values(REAL_PORTS).includes(value)) {
      throw new Error(`${name}=${value} is an address of the real game. Test mode must use another port.`);
    }
    return value;
  };
  const api = port('ALIBI_API_PORT', defaults.api);
  const web = port('ALIBI_WEB_PORT', defaults.web);
  if (api === web) throw new Error(`The game server and the web page cannot both use port ${api}.`);
  return { testMode, api, web };
}
