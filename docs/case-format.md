# Case format

One JSON file per case: `cases/<id>.json`. Shared building blocks: `cast/*.json`. Types: `engine/types.ts`.
`npm run validate-case -- <id>` must pass. Unknown fields are errors.

## Top level
| Field | Meaning |
|---|---|
| `id`, `title`, `tagline`, `basedOn?` | `basedOn` is a short credit such as "Inspired by a real case". Public. |
| `brief {where, when, text, startTime?}` | Public. Every suspect knows it too. `startTime` is when the inspector's clock starts, "HH:MM" in 24-hour time; "06:40" if left out. |
| `intro: [{id, title, text, art?, suspectIds?}]` | 3 to 8 opening panels, shown one at a time like shots in a film: the place, the victim, what happened, the people, your job. The evidence board shows the panel with id `victim`, so its text must also read well alone. Without `art` the page uses the cover. Public. |
| `common: [string]` | Harmless facts every suspect knows (meals, layout, who was there). Goes in every suspect's prompt, so never anything secret. |
| `limits`, `motives`, `timeline` | As before. |
| `startPlaceId`, `startClueIds` | |
| `places`, `clues`, `suspects`, `claims`, `leads`, `solution` | Below. |

## Places and props
`place: {id, name, text, exits: [placeId], props: [prop]}`

`prop: {id, name, text, clueIds, inside?: [prop], after?: propId}`
- `inside`: found within this one; one level only. Not sent to the browser, not even its name, until the parent is examined.
- `after`: a sibling that must be examined first (move the clothes, then see what was under them). Not sent until then.
- A visible inner prop reaches the browser with `within: <parent id>`, so the page can draw a nested view. Top-level props have none.
- Nothing shows that something is still waiting on an `after`: no count, gap or flag. Prop `text` must not mention it either.
- The engine refuses to examine a prop the player cannot see yet, with the same message as an unknown one.
- Prop ids appear in browser code, so keep them neutral: `basket-3`, not `murder-shawl`.

## Clues
`clue: {id, name, text, exhibit?}`

`exhibit: {kind, art?, title?, lines?: [string], caption?}`; kind is `photo`, `phone`, `receipt`, `document`, `diary` or `object`. `art` names a drawing; `lines` is the writing on it. Sent only with a discovered clue.

A claim's `reveals` means the suspect hands the clue over. The exchange records it in `revealedIds`, and the browser shows the exhibit.

## Suspects
`{id, name, age, role, intro, cast, about, stakes, knowledge, canMessage, home, look, voice}`
- `cast: {traits: [id], speech: id, drive: id, secrets: [id]}` picks blocks from `cast/`. One to three traits.
- `about`: this person's ordinary life, in second person. They talk about it freely.
- `stakes`: what they stand to lose here, added to the drive.
- `knowledge`: private facts, added to the secrets' guidance on how to hide something.
- `home` is a place id. `look` names a portrait, `voice` is `{id, pitch}`.

`cast/traits.json`, `speech.json`, `drives.json` and `secrets.json` each map an id to `{label, text}`. `text` is second person and says how to behave, never facts of a case. `engine/cast.ts` turns a recipe into `persona`, `motive` and `knowledge`; prompts are built from those as before.

## Claims
Unchanged. A truthful claim that hides nothing has no `unlock`.

## The confession
A claim is the confession if it is true, is the culprit's, and has the move `change_story`. A case has exactly one. Saying it solves the case and ends the game, so nothing may depend on it: no gate, `brokenBy` or lead `opens` may need it or a clue it `reveals`, and neither counts as a proof. A lead's `closes` may name it, and then reads as answered at the end. Partial admissions before it are `truth: false` stories.

## Leads
`lead: {id, question, hint, opens?: gate, closes: gate}` using the same gates as claims (OR of ANDs over clue and claim ids). `msg:` is not allowed.
Open once `opens` is met by the notebook (absent: from the start), closed once `closes` is. Derived from the notebook, never stored. The browser gets only leads that have opened: `{id, question, hint, closed}`. A question or hint never names the culprit or an undiscovered item.

## Solution
`{culpritId, motiveId, proofIds, explain: [{id, text}]}`. `explain` covers each proof in plain words, sent only when the game is over. The player may never have heard any of it, so `explain` states what was so on the night ("There is only one key"), never what anybody said or did under questioning ("She had to take it back"). The browser gets each entry as `{id, kind, name, found, text}`: `kind` is `clue` or `claim`, and `found` says whether it was in the notebook, so that unfound ones are shown as missed.

## What validate-case adds
- Error: not exactly one confession.
- Error: anything but a lead's `closes` that needs the confession.
- Error: no proof is a clue (physical evidence).
- Error: a proof that no lead's `closes` mentions.
- Error: a lead that cannot be opened or closed by looking and showing.
- Error: unknown cast ids, exits, homes, `after` targets; places that cannot be walked to from the start.
- Warning: a true claim, other than the confession, whose every way in needs two or more items.
- Warning: a suspect with fewer than two ungated truthful claims.
