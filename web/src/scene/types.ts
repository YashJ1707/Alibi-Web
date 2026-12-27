export interface Point { x: number; y: number }

/** Where someone stands (feet). */
export interface Spot extends Point { scale: number }

export interface SceneUi {
  /** `done`: nothing in sight in or on it is left to look at. */
  props: Record<string, { name: string; examined: boolean; done: boolean }>;
  /** place id -> visible label */
  exits: Record<string, string>;
  /** No hotspots active. */
  disabled: boolean;
  /** `at` is the centre of the thing in scene units. */
  onProp(id: string, at: Point): void;
  onExit(placeId: string, at: Point): void;
  /** Keyboard focus moved here: the camera pans to it. */
  onFocus(at: Point): void;
}
