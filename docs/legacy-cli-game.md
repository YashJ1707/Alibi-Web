# The first version: a game inside the Claude Code CLI

Kept for the curious. Nothing in the browser game uses it. For the game itself, see the [README](../README.md).

The first version of the game, played inside the Claude Code CLI with a Python referee.

A murder mystery you play inside the Claude Code CLI. The main session is the desk sergeant
(game master). Each suspect is a Claude Code subagent that knows only its own story. A small
Python referee keeps the facts, the clock and the question budget, and a PreToolUse hook stops
any agent from reading what it shouldn't.

## Play

```bash
python3 tools/load_case.py haldi-night   # fresh game; run before starting claude
claude --settings .claude/settings.game.json   # starts as the game-master agent
```

Then talk like an inspector:

- "Search the study"
- "Talk to Kusum Tai. What did you hear last night?"
- "Show Anand the back door. Is that your mud?"
- `/notebook`
- `/accuse <suspect> <motive>`

Play fair: don't open `cases/*/private/` yourself. It's your repo, so nothing truly stops you.

## Layout

```
CLAUDE.md                         now the browser game's instructions (suspects don't load it: omitClaudeMd)
.claude/settings.game.json        main session = game-master; PreToolUse guard hook
.claude/agents/game-master.md     the desk sergeant
.claude/agents/case/              suspects for the loaded case (copied by load_case.py)
.claude/skills/suspect-protocol/  how every suspect plays (preloaded via `skills:`)
.claude/skills/accuse/            /accuse
.claude/skills/notebook/          /notebook
.claude/hooks/guard.py            information boundaries
tools/load_case.py                set up a fresh game
tools/tick.py                     the referee: search, ask, sync, end, notebook
tools/judge.py                    checks an accusation against a hashed solution
cases/haldi-night/
  public/brief.md                 what the inspector knows at the start
  private/truth.md                author-only timeline (nothing reads it)
  private/characters/*.md         one private file per suspect
  private/evidence.json           evidence and searchable places
  private/testimony.json          things suspects can admit, by id
  private/rules.json              who can tell whom, approaches, blame, confession gates
  agents/suspect-*.md             subagent definitions for this case
  solution.sha256                 sha256 of "killer|motive"
state/                            generated per game (game.json, minds/*.json)
```

## Writing a new case

1. Write `private/truth.md` first: killer, motive, a minute-by-minute timeline, the fair path.
2. Write each character file from that timeline: what they did and saw, their lies, priorities,
   relationships, and "if you learn X, do Y" reactions.
3. Give every admissible fact an id in `testimony.json` and every object an id in `evidence.json`.
4. Wire the social graph in `rules.json` (tell_channels, approaches, blame_hearing, confession).
5. Hash the answer: `printf '%s' 'killer|motive' | sha256sum | cut -d' ' -f1 > solution.sha256`.
