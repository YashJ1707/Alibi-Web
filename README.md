# Alibi Web

A browser detective game. You question four suspects in an old Pune wada, by typing or by voice.
They have private motives, talk among themselves between your interrogations, and may protect or
blame one another. The case: **Haldi Night at Deshmukh Wada**.

## Play

Needs Node 24 or newer, and the `claude` CLI signed in (suspects run on it).

```bash
npm install
npm run dev          # game server and web page; open http://127.0.0.1:5173
```

Ctrl+C stops both. If a port is already taken, it says so and stops; set `ALIBI_API_PORT` or
`ALIBI_WEB_PORT` to use another.

### Test mode

To try the interface without any model calls, set `ALIBI_FAKE_LLM=1` first
(PowerShell: `$env:ALIBI_FAKE_LLM=1`; cmd: `set ALIBI_FAKE_LLM=1`). The suspects are then scripted and
answer in notebook wording. Test mode runs at http://127.0.0.1:5174 (game server on 8788), never on
the real game's ports, and every screen carries a banner saying so.

You walk through the wada: take doors and stairs in the pictures, or jump with the floor plan
underneath. Click or tap things to look at them closely (free; evidence goes into your notebook) and
people to question them. Only questions use up the morning. Move the pointer, or drag on a phone, to
look around; everything also works from the keyboard. The sounds can be turned off in the header.

Suspects' lines appear as they say them, with soft blips that the header button turns off. They can
also speak aloud, with voices that run on your computer: run `npm run voice:setup` once (64-bit
Windows, about 900 MB to download, 1.8 GB on disk). Set `ALIBI_VOICE=0` to switch the voices off, or `ALIBI_LISTEN=0`
for the game's own listening. See
[voice/README.md](voice/README.md) for details and licences.

Speech input: tap the microphone button, speak, tap again (or hold it), edit, then send. It uses the
browser's Web Speech API (`en-IN`), and Chrome may send your audio to Google's servers. Where the
browser's service does not work, and `npm run voice:setup` has been run, your recording is written
down on your own computer instead. The text box is always there.

The same case can be played in the terminal with `npm run play -- haldi-night`.

It can also be played one action per command, which suits a scripted or blind playtester. The game is
saved between commands under `state/turns/`:

```bash
node cli/turn.ts help
node cli/turn.ts new haldi-night            # add --fake for scripted suspects, no model calls
node cli/turn.ts go study
node cli/turn.ts examine printer
node cli/turn.ts talk meera "Where were you last night?" --show E5
node cli/turn.ts end
```

Other commands: `look`, `notebook`, `leads`, `hint`, `accuse <suspect> <motive>`. Use `--save <name>`
to keep more than one game.

## Develop

```bash
npm test                          # all tests (no model is ever called)
npm test -- server/app.test.ts    # one file
npm run typecheck
npm run lint
npm run validate-case -- haldi-night
```

`engine/` owns the truth, `agents/` runs one suspect per character, `server/` is the HTTP API,
`web/` is the page, `cases/` holds one JSON file per case (format: [docs/case-format.md](docs/case-format.md)),
and `cast/` the traits, ways of speaking, drives and secrets that suspects are put together from.
Model calls are logged to `logs/`.
Don't open the case file if you mean to play it.

## Legacy

The first version of the game, played inside the Claude Code CLI with a Python referee.

A murder mystery you play inside the Claude Code CLI. The main session is the desk sergeant
(game master). Each suspect is a Claude Code subagent that knows only its own story. A small
Python referee keeps the facts, the clock and the question budget, and a PreToolUse hook stops
any agent from reading what it shouldn't.

### Play

```bash
python3 tools/load_case.py haldi-night   # fresh game; run before starting claude
claude                                   # starts as the game-master agent
```

Then talk like an inspector:

- "Search the study"
- "Talk to Kusum Tai. What did you hear last night?"
- "Show Meera the green shawl. Is this yours?"
- `/notebook`
- `/accuse meera <motive>`

Play fair: don't open `cases/*/private/` yourself. It's your repo, so nothing truly stops you.

### Layout

```
CLAUDE.md                         spoiler-free rules (suspects don't load it: omitClaudeMd)
.claude/settings.json             main session = game-master; PreToolUse guard hook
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

### Writing a new case

1. Write `private/truth.md` first: killer, motive, a minute-by-minute timeline, the fair path.
2. Write each character file from that timeline: what they did and saw, their lies, priorities,
   relationships, and "if you learn X, do Y" reactions.
3. Give every admissible fact an id in `testimony.json` and every object an id in `evidence.json`.
4. Wire the social graph in `rules.json` (tell_channels, approaches, blame_hearing, confession).
5. Hash the answer: `printf '%s' 'killer|motive' | sha256sum | cut -d' ' -f1 > solution.sha256`.
