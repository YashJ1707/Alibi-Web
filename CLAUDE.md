# Interrogation game

This repo is a murder-mystery game played inside Claude Code. The main session runs as the
`game-master` agent (set in `.claude/settings.json`). Suspects are subagents in
`.claude/agents/case/`, loaded per case by `tools/load_case.py`.

No spoilers live in this file, on purpose: the game master reads it.

- Game state changes only through `tools/tick.py`. Never edit `state/` by hand during play.
- `cases/*/private/` and `state/minds/` are off-limits to the game master. A PreToolUse hook enforces it.
- To write a new case, copy `cases/haldi-night/` and keep `private/truth.md` as the single source
  of truth that every character file and rule must agree with.
