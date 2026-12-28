# Drawing contract

How drawings plug into the page. The page never depends on a particular case; each case's art is registered by id.

## Case art: `web/src/scene/cases/<caseId>.ts`
Exports `art: CaseArt` (type in `web/src/scene/art.ts`), registered in `web/src/scene/cases/index.ts`:

```ts
interface CaseArt {
  places: Record<placeId, Place>;                       // rooms, as today
  stands: Record<suspectId, { spot: Spot; company: Spot[] }>;  // where they stand; which place comes from the case (`home`)
  closeups: Record<propId, CloseUpArt>;                 // a top-level prop with things inside
  cover: (id: string) => ReactNode;                     // start screen and case list, 1600x900
  intro: Record<artId, (id: string) => ReactNode>;      // panels named by intro[].art, 1600x900
  floors?: { name: string; places: placeId[] }[];       // floor plan rows, top floor first
  reveal?: Record<artId, (id: string) => ReactNode>;    // the picture for the case's `reveal`, named by reveal.art, 1600x900
  arrest?: ArrestArt;                                   // the street and the car of the closing scene
  ambience?: 'rain' | 'night';                          // heard behind the opening; night if left out
}
interface CloseUpArt {
  areas: Record<innerPropId, Area>;                     // hotspots, in the same 1600x900 units
  paint(state: { visible: ReadonlySet<string>; examined: ReadonlySet<string> }, id: string): ReactNode;
}
```
Missing art falls back to something plain and playable. It never breaks the page.

`floors` groups the rooms on the floor plan, in the order given. Places it leaves out are listed under "Elsewhere"; without `floors`, all are listed in one row. It is layout only: which rooms join is the case's `exits`.

`visible` holds the inner props the player may see now; `examined` those already looked at. A drawing uses them to change: clothes lifted off, a drawer pulled open. An inner prop not in `visible` must not be drawn as a clear thing, though a fair hint may show, such as a bit of green in the pile. Nothing in code, ids or comments says what a hint means.

### Rooms that change
`Place.paint(light, id, now?)` may use `now` to draw what has changed since the start: `visible` (every thing in sight in that place, inner ones too), `examined`, and `dead` (suspects who have died). The page fills it from the view it already has, so it holds nothing the player has not been shown. Without `now`, draw the place as it is first seen. A drawing that ignores `now` never changes.
- What is not yet in `visible` must leave no trace in the picture, unless its text says that a hint shows.
- Two things of which one takes the other's place (`untilEvent` and `onEvent` naming the same event) may share a hotspot area. No others may.
- Someone in `dead` is no longer drawn among the people.

One Way In uses all of this. Its drawings are in `web/src/scene/farm/`, and `web/test/one-way-in.test.ts` holds it to these rules.

### The turn in the story
`reveal` is drawn like an opening picture, to the same crop. It is shown only once the player has reached it, so nothing drawn earlier may look like it.

### Opening pictures
`intro` holds one drawing for each name used in the case's `intro[].art`; a panel with no `art` gets the cover. Haldi Night's are in `web/src/art/opening-haldi.tsx`, A Very Tidy Burglary's in `web/src/scene/bungalow/pictures.tsx`, One Way In's in `web/src/scene/farm/pictures.tsx`.
- The caption covers the bottom 30%, so the subject sits above it, best above y = 600; the page darkens from about y = 400 down. The picture is enlarged to 1.08 and hangs from its top edge, and wide and tall windows crop it: a phone shows about x 590 to 1010.
- In a picture of people, each figure and its shadow is in `<g className="opening-figure" style={{ '--n': i }}>`, `i` counting from 0 in the order of the panel's `suspectIds`. The page lights them in turn; without its CSS all are fully lit.
- They are seen before the game starts. Draw only what the panel says, and make nothing stand out that could be a find.

## Menu: `web/src/menu/Desk.tsx`
`<Desk id={id} />` returns a `<g>` in 1600x900 units. The left 42% is kept dark for the title and buttons. Only the rain and the lamp move, by `web/src/menu/desk.css`, and neither does with reduced motion. It belongs to no case and shows nothing from one.

## Exhibits: `web/src/exhibits/`
`<Exhibit exhibit={...} name={string} size="thumb" | "full" />` from `web/src/exhibits/Exhibit.tsx`. Props match `exhibit` in `case-format.md`. All words come from props. Unknown `art` falls back to a plain drawing of its `kind`.

## Portraits: `web/src/art/`
`look` picks a portrait. Unknown looks fall back.

## Rules
- Recognisable without a label, and the hotspot fits the drawing.
- One gradient and clip id prefix per drawing, from the `id` given.
- No case text in drawings, and respect reduced motion.
