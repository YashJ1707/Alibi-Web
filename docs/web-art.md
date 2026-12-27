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
}
interface CloseUpArt {
  areas: Record<innerPropId, Area>;                     // hotspots, in the same 1600x900 units
  paint(state: { visible: ReadonlySet<string>; examined: ReadonlySet<string> }, id: string): ReactNode;
}
```
Missing art falls back to something plain and playable. It never breaks the page.

`floors` groups the rooms on the floor plan, in the order given. Places it leaves out are listed under "Elsewhere"; without `floors`, all are listed in one row. It is layout only: which rooms join is the case's `exits`.

`visible` holds the inner props the player may see now; `examined` those already looked at. A drawing uses them to change: clothes lifted off, a drawer pulled open. An inner prop not in `visible` must not be drawn as a clear thing, though a fair hint may show, such as a bit of green in the pile. Nothing in code, ids or comments says what a hint means.

## Exhibits: `web/src/exhibits/`
`<Exhibit exhibit={...} name={string} size="thumb" | "full" />` from `web/src/exhibits/Exhibit.tsx`. Props match `exhibit` in `case-format.md`. All words come from props. Unknown `art` falls back to a plain drawing of its `kind`.

## Portraits: `web/src/art/`
`look` picks a portrait. Unknown looks fall back.

## Rules
- Recognisable without a label, and the hotspot fits the drawing.
- One gradient and clip id prefix per drawing, from the `id` given.
- No case text in drawings, and respect reduced motion.
