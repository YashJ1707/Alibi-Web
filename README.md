<div align="center">

# ALIBI

**A detective game where the suspects are AI agents. They remember, they lie, and they talk about you when you leave the room.**

[![Watch the trailer](docs/media/poster.webp)](docs/media/alibi-trailer.mp4)

[Watch the trailer](docs/media/alibi-trailer.mp4) · [Quick start](#quick-start) · [How to play](#how-to-play) · [How it works](#how-it-works) · [Contribute](#contributing)

</div>

## Somebody in this house is lying

There is a body upstairs, four people in the house and a clock on the wall. Search the rooms, sit
down opposite a suspect and ask whatever you like, in your own words, by typing or out loud. There
is no list of questions to click through and no dialogue tree behind the answers.

Every suspect is a separate AI agent with their own memory, motive, way of speaking and secret. They
know only what they saw and what they have been told. So they do what people do:

- **They lie**, and stick to it until you put something in front of them that does not fit.
- **They remember** what you asked, what they said and what you caught them out on.
- **They whisper.** End an interrogation and the others may warn, shield or blame one another before
  you sit down with the next one.
- **They change their story**, and the game tells you when it happens.

What they can't do is cheat. The culprit, the timeline and the evidence are fixed in the case, and
every lie can be broken by a clue or by somebody else in the house.

| | |
|---|---|
| ![Questioning Rohit, the wedding photographer](docs/media/interrogation.webp) **Ask anything.** Real answers, not menu options. | ![A stamp falls: the story changes](docs/media/story-changes.webp) **Break a lie.** Show the right thing at the right time. |
| ![Muddy sandals by an unbolted door](docs/media/search.webp) **Search the house.** Looking is free, questions are not. | ![The evidence board, with red string](docs/media/board.webp) **Join it up.** The board is yours to pin and string. |
| ![The courtyard of the wada](docs/media/courtyard.webp) **Walk the rooms.** Every scene is hand-coded SVG. | ![Orders for the constable](docs/media/orders.webp) **Change what happens next.** Guard one, split two, listen in. |

## The cases

![The three case files](docs/media/cases.webp)

| Case | |
|---|---|
| **Haldi Night at Deshmukh Wada** | An old house in Pune, the night before a wedding. The head of the family is dead in his study, and the guests are on their way. Start here. |
| **A Very Tidy Burglary** | Bombay, 1936. A dead baronet, a broken door, and a burglar who has never been so insulted. Inspired by a real case. |
| **One Way In** | A farm cut off by the monsoon, 1989. Footprints lead in from the forest, and none lead out. What you say, whom you guard and whom you leave together changes what happens next. Inspired by a real case. *Content warning: murder with an axe, blood, dead bodies under sheets, and grief. No children are harmed.* |

## Quick start

You need:

- [Node.js](https://nodejs.org/) 24 or newer
- [Claude Code](https://code.claude.com/docs/en/setup), installed and signed in. The suspects run on it, through your own account.
- A current browser. Chrome or Edge if you want to use the microphone.

```bash
git clone https://github.com/YashJ1707/Alibi-Web.git
cd Alibi-Web
npm install
npm start
```

The game opens in your browser at http://127.0.0.1:5173. Press Ctrl+C in the terminal to stop it.

**No Claude account?** `npm run demo` lets you walk round, search and see every screen. The suspects
only give placeholder replies there, so it is a tour and not the game.

Built and tested on Windows 11. Nothing in the game itself is specific to Windows, so macOS and Linux
should work, but they have not been tested yet. Reports are welcome.

### Give the suspects voices (optional)

```bash
npm run voice:setup
```

Then start the game as usual. The voices run on your own computer. This needs 64-bit Windows, about
900 MB of download and 1.8 GB of disk. Details and licences are in [voice/README.md](voice/README.md).

### If something goes wrong

| You see | Do this |
|---|---|
| "Claude Code ... was not found" | [Install it](https://code.claude.com/docs/en/setup), open a new terminal and start again. |
| "Claude Code is not signed in" | Run `claude` once, sign in, then start again. |
| "packages are not installed yet" | Run `npm install` in this folder. |
| `EBADENGINE` from npm | Your Node is older than 24. Update it. |
| "Port ... is already in use", or "Found another Vite dev process" | A game is already running from this folder. Stop it first, with Ctrl+C in its terminal. If another program has the port, set `ALIBI_API_PORT` and `ALIBI_WEB_PORT` to other numbers. |
| "A fault in the game lost ...'s answer" | Claude could not be reached, or you have hit your plan's limit. No question was used, so ask again. |
| The microphone does nothing | Allow it in the browser, or type. The text box always works. |

## How to play

1. **Search.** Click things to look closer. Evidence goes into your notebook. Searching costs nothing.
2. **Question.** Click a person and ask. You have a limited number of questions, so make them count.
3. **Show evidence** with a question when a story does not fit.
4. **Leave, and see what changed.** Suspects can only talk among themselves between interrogations.
5. **Accuse** one person, with a motive, or get the culprit to confess. A wrong accusation costs you
   questions, and you only get two.

A few tips:

- Ask one thing at a time, and follow up. "Where were you after midnight?" beats three questions in one.
- Let somebody commit to a story *before* you show them what breaks it.
- *Leads* lists what you still need to find out, without telling you the answer.
- What one suspect tells you can be shown to another.
- In *One Way In*, you can give your constable an order as you leave, or tell a suspect that somebody
  has named them. It may be a lie. It can't be taken back.

Everything works from the keyboard, and the game respects your system's reduced-motion setting.
There is also a terminal version: `npm run play -- haldi-night`.

## How it works

```mermaid
flowchart LR
    You -- "question, by voice or text" --> S["Suspect agent"]
    S -- "line, move, claims" --> E["Game engine<br/>(plain code, no AI)"]
    C["Case file<br/>culprit, timeline, evidence"] --> E
    E -- "only what you have discovered" --> You
    S <-. "one message each, between interrogations" .-> T["Other suspects"]
    E -- "which moves are legal" --> S
```

- **Code owns the truth.** The engine holds the facts and judges every accusation. An agent can lie
  about them but can never change them.
- **Agents choose, the engine checks.** On each turn, the engine offers a suspect the moves that are
  legal: `protect`, `accuse`, `share`, `withhold` or `change_story`. The model picks one and writes the
  words. An invalid reply is retried once, then the suspect simply holds back.
- **Nobody knows too much.** A suspect's prompt is built from an allow-list: their own persona, motive,
  knowledge and history, and the messages sent to them. It never contains the solution or anybody
  else's secrets. The browser never receives them either.
- **The orchestration is written by hand**, in TypeScript, with no agent framework. The art is all SVG
  and the sound effects are synthesised in the browser.

| Folder | |
|---|---|
| `engine/` | The game master: truth, turns, legal moves, verdicts |
| `agents/` | One agent per suspect, and the model client |
| `server/`, `web/` | The local API, and the page (React and Vite) |
| `cases/`, `cast/` | One JSON file per case (spoilers!), and the traits that suspects are built from |
| `voice/` | Optional local voices and speech-to-text |

## Privacy and cost

- The game runs on your computer. Your questions go to Claude through your own Claude Code sign-in and
  count towards your plan's limits or API bill. A full case takes roughly 100 short calls to a Haiku
  model. In our logs, Claude Code reported about a tenth of a US cent for each.
- Speech input uses the browser's own service. **Chrome may send your audio to Google's servers.** You
  can edit the text before it is sent to a suspect.
- Conversations are logged to `logs/` on your computer, and nowhere else.

## Contributing

Alibi is open source and anybody is welcome: new cases, drawings, accessibility, macOS and Linux
testing, translations, bug fixes. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

You do not need to write TypeScript to help. A new case is one JSON file, and `npm run validate-case`
tells you whether it can be solved.

## Licence

[MIT](LICENSE). The optional voice models are downloaded separately and have their own terms. The main
voice was trained on audio whose source restricts commercial use, so read
[voice/README.md](voice/README.md#licences) before using it commercially.

The game began as a mystery played inside the Claude Code command line. That version is
[still here](docs/legacy-cli-game.md).
