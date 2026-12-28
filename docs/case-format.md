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
- Error: an allowed plant pair `{to, about}` that nothing depends on: no claim of `to` has `plant:<about>` in its gate, and no event condition reads it (`planted` with that pair, or `knows` for `to`). An `afterword` condition does not count.
- Error: a proof that no lead's `closes` mentions.
- Error: a lead that cannot be opened or closed by looking and showing.
- Error: unknown cast ids, exits, homes, `after` targets; places that cannot be walked to from the start.
- Warning: a true claim, other than the confession, whose every way in needs two or more items.
- Warning: a suspect with fewer than two ungated truthful claims.

## Orders, planted words and events
Every field below is optional. A case without them plays exactly as before. The engine decides all of it from recorded facts, never from the words of a line.

| Top level | Meaning |
|---|---|
| `warning?: string` | Content warning. Public, also in the case list. |
| `night?: string` | The night in question, for example "Sunday night", when it was not last night. Public: the view carries it, and suspects are told that what they know is of that night and since. |
| `orders?: ['guard' \| 'apart' \| 'listen']` | What may be ordered as an interview ends. |
| `plants?: {count, pairs: [{to, about}]}` | Who may be told that whom has named them, and how often. |
| `reveal?: {art, text: [string]}` | Sent to the browser only once a `reveal` event has fired. |
| `events?: [event]` | Below. |
| `afterword?: [{when?: [condition], text}]` | The road not taken. Sent only when the game is over; without `when`, always. |
| `messages?: 'statements'` | A recipient's prompt gets the move and the text of what was passed, never the sender's words. With no ids, only that they spoke. The words are still written and logged. |
| `secretWords?: [{words, allow}]` | A reply or message holding one of the words or phrases (whole words, any case, any spacing, straight and curly apostrophes alike) is rejected unless an `allow` id is in the notebook, carried by that very line, or (`event:<id>`) has fired. The model is told only `do not say "<word>"`. |
| `pushes?: [{from, to, claimIds, until?}]` | While possible, the sender's only message is to share one of those claims with `to`: no `withhold`. Possible means the claim can be passed to them, the two are not kept apart, both live, and fewer than `until` rounds have ended. The first possible push wins. If the call fails twice, no message. |

`place.after?: [{event, text}]` replaces the description; the last to fire wins. `prop.onEvent` appears once that event has fired; `prop.untilEvent` disappears then (a clue already held is kept). `claim.closedBy` can no longer be said for the first time once that event has fired. A claim's `unlock` also takes `event:<id>` and `plant:<suspectId>` (a claim an event completes may be said; one a planted word completes must be). A claim opened through `event:` needs no old story to have been told before it can replace it, and from then on the claims it `replaces` are no longer offered or counted in the speaker's story. A lead's gates also take `event:<id>`.

### Events
`{id, at, when: [condition], unless?: [condition], notice?, kind, dies?, warnedBy?, harm?: true, card?: {suspectId, name?, role?, intro?}}`
- `at`: `now` is checked after any new look, any planted word or any charged answer, and at a round's end; `round` only at a round's end. One pass in file order, so a later event sees an earlier one. An `at: now` event may not read `guarded` or `apart`: it is refused at load. Nor may one condition ask for both `guarded` and `apart`: there is one order a round.
- A round's events fire even when every model call for its messages failed: the round did happen.
- `when`: any one condition is enough. `unless`: any one prevents it, this time. Each event fires at most once, and none after the game is over.
- `kind`: `change`, `warning`, `death` or `reveal`. `notice` is public: it goes to the player and into every suspect's later prompts.
- A death names `dies`, is `at: round`, and names in `warnedBy` a `warning` event that fired in an earlier round. An event fired during an interview belongs to the round that interview ends in. At most one death a game, never the culprit.
- `harm: true`: at most one harmful event a round. Once one has fired in a round, any other waits: it is skipped, stays unfired and is tested again (`when` and `unless`) the next round, so the next order can still prevent it. A death is always a harm. `validate-case` counts a harm that could be made to wait as firing a round later.
- An `at: now` event that fires during an interview counts as fired in the round that interview ends in. So `since: {event, rounds: 1}` is first true at the end of the NEXT round, not of that one.
- `unless` is read at each try. One that holds only for now (an order, a message) lets the event fire in a later round; one written with `event` or `holds` prevents it for good.
- Once a `card` changes a name, the engine's own notices use it.

A condition holds when every field given does:

| Field | Holds when |
|---|---|
| `round: n` | n rounds have ended |
| `questions: n` | n questions are used (a wrong accusation's penalty counts) |
| `holds: [id]`, `lacks: [id]` | all, or none, are in the notebook. `validate-case` takes `lacks` to be possible unless one of the ids is held from the start |
| `knows: {suspect, ids}` | they were shown, said, sent or planted all of them |
| `messaged: {from, to}` | sent in the latest round |
| `planted: {to, about}` | that word has been planted |
| `event`, `notEvent` | that event has, or has not, fired |
| `since: {event, rounds}` | it fired at least that many whole rounds ago (1 or more) |
| `guarded: id`, `apart: [a, b]` | the latest round's order |

### Orders
One at most, for the round it is given with. An interview with no charged question earns no round and takes none. `apart` stops the two messaging each other either way. `guard` does nothing by itself; events read it. `listen` puts what passed between the two that round in the notebook: clues as clues, statements as their first speaker's, marked overheard. Never a confession, never the words. An overheard statement can be shown to be false like any other. Its speaker has still not told it: it stays theirs to say under its usual gates (not closed by `closedBy`), and saying it then does all that a first telling does.

### Planted words
A free action, which opens the interview as a question would. The one told gets the fixed item "The inspector says that <name> has named you." in this and every later prompt. Until they next answer, it presses like something just shown.

### validate-case, for these
Errors: unknown ids, pairs and events; a gate or condition on an order or plant the case does not offer; events that wait for each other in a circle (`event`, `since`, `warnedBy`); a death of the culprit, not at `round`, or whose warning is missing or has no `notice`; two deaths neither of which rules the other out (`unless: {event}` or `notEvent`).

A death must be preventable against every one of its `when` triggers. Either an `unless` asks for an order (`guarded` or `apart`) and for nothing that need not already be so when the trigger is (so no later `round`, no `notEvent`, `holds` or the like), or an earlier event in the file, not itself a harm, is set off by such a condition and stops the death for good (`unless: {event}` alone, or the trigger's `notEvent`), with no `unless` of its own that would not also stop the death.

Then every combination of the events that take something away is walked, with them fired from the start and no messages, orders or plants. An event takes something away if it kills, closes a claim, removes a prop, opens a claim that `replaces` another (the replaced ones are then gone), or appears in the `unless` of an event that gives something. In each, every proof, a reveal event, each lead's `closes` (unless the lead can never open there: every way in needs an event that one of those fired rules out. That is so when the event has `unless: {event: X}` alone and either `X` cannot fire after it, having the same lone `unless` or `notEvent` the other way, or `X` is bound to fire first: listed earlier, no harm, no `unless`, `at: now` if the event is, and set off by whatever sets the event off) and the confession must be had by looking and showing within the question limit (a `knows` condition costs a question), and each lie still told by someone living must have a breaker. An `unless: lacks` can be avoided only if one of the ids can be had. At most 14 such events.
