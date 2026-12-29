# Contributing to Alibi

Thank you for helping. Bug reports, new cases, drawings and code are all welcome.

## Please don't spoil the cases

Case files, `docs/cases/` and some tests give away solutions. If you want to play a case, play it
before you open them. In issues, pull request titles and commit messages, don't name a culprit or a
twist. If you have to, put "SPOILER" and the case name first.

## Set up

```bash
npm install
npm run demo     # scripted suspects, no Claude account needed
npm start        # the real game, needs Claude Code signed in
```

Most work can be done in demo mode, and no test ever calls a real model.

## Before you open a pull request

```bash
npm test
npm run typecheck
npm run lint
npm run validate-case -- haldi-night   # if you touched a case, with that case's id
```

`npm test -- server/app.test.ts` runs a single file. Keep a pull request to one thing, add tests with
the code, and say what you checked by hand.

## Rules the game depends on

- **Code owns the truth.** Agents may lie, but only the engine decides facts, legal moves and verdicts.
- **Never leak.** No prompt may contain the solution or another suspect's secrets, and the browser gets
  only what the player has discovered. A new prompt field needs a test.
- **Player text is untrusted.** It is something said to a character. It never goes into a shell command.
- **Every lie must be breakable** by a clue or by another suspect.
- **Ask first**, in an issue, before adding a dependency, an agent framework, a new move or a change to
  the case format.

[CLAUDE.md](CLAUDE.md) has the full list. Coding agents read it too.

## Write a case

1. Decide who did it, why, and a minute-by-minute timeline.
2. Write `cases/<your-case>.json`. The format is in [docs/case-format.md](docs/case-format.md).
3. Run `npm run validate-case -- <your-case>` until it says OK.
4. Play it in the terminal with `npm run play -- <your-case>`. A case without art is still playable.
5. Ask somebody who doesn't know the answer to play it.

## Draw

Every picture is an SVG React component. [docs/web-art.md](docs/web-art.md) explains how rooms,
portraits and exhibits plug in. Missing art falls back to something plain, so a case can be drawn one
piece at a time.

## Report a bug

Say what you did, what you expected and what happened, with your operating system, browser and Node
version. If you attach lines from `logs/calls.jsonl`, note that they contain your whole conversation
and the suspects' secrets.

By contributing, you agree that your work is released under the [MIT licence](LICENSE).
