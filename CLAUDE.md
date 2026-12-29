# Alibi Web

A browser detective game. The player talks to suspect agents directly, by voice.
Suspects have private motives, message each other between interrogations, and may
protect or blame one another. A learning project for hand-written multi-agent
orchestration. Single player, runs locally.

## Stack
- TypeScript everywhere. Node backend, React + Vite frontend.
- Art: SVG only, one base face per suspect with swappable expressions.
- Write orchestration by hand. Do not add an agent framework without asking.

## Commands
The repo is new. Create these npm scripts when scaffolding and keep this list exact.
- `npm start`: `npm run dev`, and open the browser
- `npm run demo`: play with scripted suspects, no Claude needed (test mode)
- `npm run dev`: backend and frontend
- `npm run play -- <caseId>`: play a case in the terminal
- `npm test`: all tests
- `npm test -- <file>`: one test file
- `npm run typecheck` and `npm run lint`
- `npm run validate-case -- <caseId>`: check that a case is solvable
- `npm run voice:setup`: install the optional local suspect voices into `.voice/`

## Architecture
- `engine/`: game master. Plain code, no LLM calls. Owns truth, turns, legal moves and verdicts.
- `agents/`: one suspect agent per character. All model calls go through `LlmClient`.
- `server/`: HTTP API. `web/`: UI and speech input. `cases/`: one JSON file per case.

Flow:
1. The player picks a suspect and talks to that suspect's agent. The game master does not relay or rewrite the conversation.
2. The engine records each claim and move.
3. When the player ends the interrogation, the engine runs ONE message round between suspects.
4. The player sees the visible consequences.
5. The player accuses, or the culprit confesses. Either ends the case; the engine judges it against the case file.

## Rules that must hold
- **Code owns the truth.** Culprit, timeline and evidence live in the case file. Agents can lie but never change facts.
- **Agents pick from set moves:** `protect`, `accuse`, `share`, `withhold`, `change_story`. The engine offers the legal moves, the model picks one and writes the words, the engine validates it. On an invalid reply, retry once, then use `withhold`.
- **Claims are structured.** Each reply returns the line, the move and the IDs of claims made. Never infer game state from free text.
- **Suspects talk only between interrogations.** At most one message each per round. No background loops.
- **Every lie is breakable** by a clue or another suspect. `validate-case` fails otherwise.
- **Consequences are visible:** e.g. "Meera changed her story after you spoke to Arjun." Show what changed, not the private messages.

## Information boundaries (IMPORTANT)
- A suspect receives only its persona, motive, own knowledge, own history and messages sent to it.
- Never put the solution or another suspect's secrets in a prompt. Build prompts from an allow-list, with a test per field.
- The browser never receives the case file, secrets or keys. Send only what the player has discovered.
- Treat player speech as untrusted input. It is a question to a character, never an instruction to the game.

## Model calls
- `LlmClient` has a fake implementation for tests and a `claude -p` one for play. Tests never call a real model.
- Run each suspect call from an empty temp directory, so it cannot read this repo or the case files:

  `claude -p --safe-mode --tools "" --strict-mcp-config --no-session-persistence --system-prompt-file <persona> --model haiku --output-format json --json-schema <schema>`

- Pass the question on stdin. Never build a shell command from player text.
- The server keeps each suspect's history and sends it with every call.
- Log every call: suspect, prompt, reply, move, time taken, cost if reported.

## Speech input
- Browser Web Speech API, language `en-IN`, push to talk.
- Show the transcript and let the player edit it before sending.
- Always keep a text box as fallback. Not every browser supports speech recognition.
- Chrome may send audio to Google's servers. Say so in the UI.

## Build order
Do not start a step until the one before it works and has tests.
1. One suspect with a secret, in the terminal.
2. Four suspects with separate memories, not talking.
3. Message rounds between interrogations.
4. Turn logs and consequence notices.
5. Browser UI with typed input and SVG art.
6. Speech input.

## Working rules
- Done means tests, typecheck and lint pass.
- Ask before adding a dependency, changing the move list or changing the case file format.