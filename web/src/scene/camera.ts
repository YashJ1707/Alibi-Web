// The camera over a scene: pure sums. Focus is the scene point at the centre of the window.
export interface Size { width: number; height: number }
export interface Point { x: number; y: number }

const clamp = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));

/** Pixels per scene unit. At zoom 1 the scene just covers the window. */
export function scaleFor(view: Size, scene: Size, zoom: number): number {
  return Math.max(view.width / scene.width, view.height / scene.height) * Math.max(1, zoom);
}

/** The nearest focus that shows no empty edge. */
export function clampFocus(view: Size, scene: Size, focus: Point, zoom: number): Point {
  const s = scaleFor(view, scene, zoom);
  const half = { x: view.width / s / 2, y: view.height / s / 2 };
  return { x: clamp(focus.x, half.x, scene.width - half.x), y: clamp(focus.y, half.y, scene.height - half.y) };
}

/** Where the pointer is across the window (0..1) to where the camera looks. The outer sixth reaches the edge. */
export function focusFromPointer(view: Size, scene: Size, at: Point, zoom: number): Point {
  const stretch = (v: number) => clamp((v - 0.15) / 0.7, 0, 1);
  const s = scaleFor(view, scene, zoom);
  const half = { x: view.width / s / 2, y: view.height / s / 2 };
  return {
    x: half.x + stretch(at.x) * (scene.width - 2 * half.x),
    y: half.y + stretch(at.y) * (scene.height - 2 * half.y),
  };
}

/** Dragging pulls the scene along with the finger. */
export function drag(view: Size, scene: Size, focus: Point, dx: number, dy: number, zoom: number): Point {
  const s = scaleFor(view, scene, zoom);
  const from = clampFocus(view, scene, focus, zoom);
  return clampFocus(view, scene, { x: from.x - dx / s, y: from.y - dy / s }, zoom);
}

/** Zooms so that `point` sits at `at` (fractions of the window) where the edges allow. */
export function zoomTo(view: Size, scene: Size, point: Point, zoom: number, at: Point = { x: 0.5, y: 0.5 }): Point {
  const s = scaleFor(view, scene, zoom);
  return clampFocus(view, scene, {
    x: point.x + ((0.5 - at.x) * view.width) / s,
    y: point.y + ((0.5 - at.y) * view.height) / s,
  }, zoom);
}

/** Translation and scale for the scene, plus -1..1 offsets for parallax. */
export function frame(view: Size, scene: Size, focus: Point, zoom: number) {
  const scale = scaleFor(view, scene, zoom);
  const f = clampFocus(view, scene, focus, zoom);
  const offset = (v: number, full: number, window: number) => {
    const slack = full / 2 - window / scale / 2;
    return slack > 1 ? clamp((v - full / 2) / slack, -1, 1) : 0;
  };
  return {
    scale,
    x: view.width / 2 - f.x * scale,
    y: view.height / 2 - f.y * scale,
    dx: offset(f.x, scene.width, view.width),
    dy: offset(f.y, scene.height, view.height),
  };
}

export const CLOSE_ZOOM = 1.8;
export const NARROW = 760;

/** How to look at a thing closely, and where the card goes so it does not cover it. */
export function closeUpShot(view: Size, scene: Size, point: Point) {
  const narrow = view.width < NARROW;
  const at = narrow
    ? { x: 0.5, y: point.y > scene.height / 2 ? 0.78 : 0.2 }
    : { x: point.x > scene.width / 2 ? 0.67 : 0.33, y: 0.48 };
  const focus = zoomTo(view, scene, point, CLOSE_ZOOM, at);
  const f = frame(view, scene, focus, CLOSE_ZOOM);
  const card: 'left' | 'right' | 'top' | 'bottom' = narrow
    ? (f.y + point.y * f.scale > view.height / 2 ? 'top' : 'bottom')
    : (f.x + point.x * f.scale > view.width / 2 ? 'left' : 'right');
  return { focus, zoom: CLOSE_ZOOM, card };
}

/** One step of the camera toward where it wants to be. With reduced motion it is simply there. */
export function approach(at: { focus: Point; zoom: number }, goal: { focus: Point; zoom: number }, ms: number, reduced: boolean) {
  const k = reduced ? 1 : 1 - Math.exp(-ms / 150);
  return {
    focus: { x: at.focus.x + (goal.focus.x - at.focus.x) * k, y: at.focus.y + (goal.focus.y - at.focus.y) * k },
    zoom: at.zoom + (goal.zoom - at.zoom) * k,
  };
}

/** Tells a drag from a tap: once a finger has travelled, the click that follows is not one. */
export function createGesture() {
  let from: { id: number; x: number; y: number; dragging: boolean } | null = null;
  let swallow = false;
  return {
    down(id: number, x: number, y: number) {
      swallow = false;
      from = { id, x, y, dragging: false };
    },
    /** How far to pull the scene, or null while this is still a tap. */
    move(id: number, x: number, y: number): { dx: number; dy: number; started: boolean } | null {
      if (!from || from.id !== id) return null;
      const dx = x - from.x;
      const dy = y - from.y;
      const started = !from.dragging;
      if (started && Math.hypot(dx, dy) < 8) return null;
      from = { id, x, y, dragging: true };
      swallow = true;
      return { dx, dy, started };
    },
    up() { from = null; },
    /** Asked once per click. */
    eatClick(): boolean {
      const eat = swallow;
      swallow = false;
      return eat;
    },
  };
}
