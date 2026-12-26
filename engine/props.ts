// Which props exist in a place, and which of them the player can see yet.
import type { Place, Prop } from './types.ts';

export interface ListedProp {
  prop: Prop;
  /** The prop it is inside, if any. */
  parent?: Prop;
  /** Props on the same level, itself included. */
  siblings: Prop[];
}

/** Every prop of a place, each followed by what is inside it. */
export function propList(place: Place): ListedProp[] {
  return place.props.flatMap((prop) => [
    { prop, siblings: place.props },
    ...(prop.inside ?? []).map((inner) => ({ prop: inner, parent: prop, siblings: prop.inside! })),
  ]);
}

/** Visible once the prop it is inside and the one it comes after have both been examined. */
export function visibleProps(place: Place, examined: ReadonlySet<string>): ListedProp[] {
  return propList(place)
    .filter(({ prop, parent }) => (!parent || examined.has(parent.id)) && (!prop.after || examined.has(prop.after)));
}
