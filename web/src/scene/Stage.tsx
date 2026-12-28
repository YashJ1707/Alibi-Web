// The window onto the house: camera, walking between scenes, and the people standing in them.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { PlayerView } from '../../../engine/view.ts';
import { FullBody } from '../art/Portrait.tsx';
import { shortName } from '../components/names.ts';
import { isDone, topProps } from '../components/rules.ts';
import { approach, closeUpShot, createGesture, drag, focusFromPointer, frame, NARROW, zoomTo } from './camera.ts';
import type { Size } from './camera.ts';
import type { CaseArt } from './art.ts';
import { drawn } from './cases/index.ts';
import { Scene, SCENE } from './scenes.tsx';
import type { Point, SceneUi } from './types.ts';
import type { Standing } from './whereabouts.ts';
import './scene.css';

/** Half of the walk: out of one room, then into the next. */
const STEP_MS = 350;
const MIDDLE: Point = { x: SCENE.width / 2, y: SCENE.height / 2 };
const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

interface Props {
  view: PlayerView;
  art: CaseArt;
  place: string;
  light: number;
  standings: Record<string, Standing>;
  talkingTo: string | null;
  /** A thing being looked at closely. */
  zoomAt: Point | null;
  disabled: boolean;
  /** Show that people standing together have been talking. */
  bubbles: boolean;
  onProp: (id: string, at: Point) => void;
  onGo: (placeId: string) => void;
  onPerson: (suspectId: string, place: string) => void;
  onWalk?: () => void;
  /** Told while one room is giving way to the next. */
  onWalking?: (walking: boolean) => void;
}

interface PersonProps {
  standing: Standing;
  suspect: PlayerView['suspects'][number];
  interactive: boolean;
  bubble: boolean;
  onPick: () => void;
  onFocus: (at: Point) => void;
}

export function Person({ standing, suspect, interactive, bubble, onPick, onFocus }: PersonProps) {
  const { x, y, scale } = standing.spot;
  const top = y - 636 * scale;
  const name = shortName(suspect);
  return (
    <g className={interactive ? 'person' : 'person still'} data-person={suspect.id}
      {...(interactive ? {
        role: 'button', tabIndex: 0, 'aria-label': `Question ${name}`,
        onClick: onPick,
        onKeyDown: (e: { key: string; preventDefault: () => void }) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          onPick();
        },
        onFocus: () => onFocus({ x, y: y - 320 * scale }),
      } : {})}>
      <g className="figure" transform={`translate(${x - 120 * scale} ${y - 636 * scale}) scale(${scale})`}>
        <FullBody look={suspect.look} mood={suspect.mood} />
      </g>
      {interactive && <rect x={x - 100 * scale} y={top} width={200 * scale} height={640 * scale} fill="transparent" />}
      {interactive && (
        <g className="name-tag" aria-hidden="true">
          <rect x={x - name.length * 6.5 - 14} y={top - 52} width={name.length * 13 + 28} height="34" rx="17" />
          <text x={x} y={top - 29} textAnchor="middle">{name}</text>
        </g>
      )}
      {bubble && (
        <g className="murmur" aria-hidden="true">
          <ellipse cx={x} cy={top + 4} rx="30" ry="19" />
          <text x={x} y={top + 9} textAnchor="middle">...</text>
        </g>
      )}
    </g>
  );
}

export function Stage(props: Props) {
  const { view, art, place, light, standings, talkingTo, zoomAt, disabled, bubbles } = props;
  const [shown, setShown] = useState(place);
  const [arriving, setArriving] = useState(false);
  const moving = shown !== place || arriving;
  const leaving = shown !== place;

  const root = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const size = useRef<Size>({ width: SCENE.width, height: SCENE.height });
  const look = useRef<Point>(MIDDLE);
  const camera = useRef<{ focus: Point; zoom: number } | null>(null);
  const door = useRef<Point | null>(null);
  const gesture = useRef(createGesture());
  const [dragged, setDragged] = useState(false);

  /** Something worth seeing in a new room: whoever is there, or else a way out. */
  const welcome = (id: string): Point => {
    const there = Object.values(standings).find((s) => s.place === id);
    if (there) return { x: there.spot.x, y: MIDDLE.y };
    const door = root.current?.querySelector('.hot-exit .hot-area');
    if (!door) return MIDDLE;
    return { x: Number(door.getAttribute('x')) + Number(door.getAttribute('width')) / 2, y: MIDDLE.y };
  };

  /** Where the camera wants to be. Read every frame, so it is rebuilt each render. */
  const aim = useRef<() => { focus: Point; zoom: number }>(null!);
  aim.current = () => {
    const win = size.current;
    const narrow = win.width < NARROW;
    const talker = talkingTo ? standings[talkingTo] : null;
    if (talker && talker.place === shown) {
      const face = { x: talker.spot.x, y: talker.spot.y - 450 * talker.spot.scale };
      return { focus: zoomTo(win, SCENE, face, 1.6, narrow ? { x: 0.5, y: 0.25 } : { x: 0.28, y: 0.4 }), zoom: 1.6 };
    }
    if (zoomAt) return closeUpShot(win, SCENE, zoomAt);
    if (leaving) return { focus: zoomTo(win, SCENE, door.current ?? MIDDLE, 1.6), zoom: 1.6 };
    return { focus: look.current, zoom: 1.06 };
  };

  useEffect(() => {
    if (place === shown) return;
    const swap = () => {
      door.current = null;
      setShown(place);
      if (!reduced()) setArriving(true);
    };
    if (reduced()) {
      swap();
      return;
    }
    props.onWalk?.();
    const timer = setTimeout(swap, STEP_MS);
    return () => clearTimeout(timer);
  }, [place, shown]);

  useEffect(() => {
    if (!arriving) return;
    const timer = setTimeout(() => setArriving(false), STEP_MS);
    return () => clearTimeout(timer);
  }, [arriving, shown]);

  // A new room starts a little close, and settles back.
  useLayoutEffect(() => {
    look.current = welcome(shown);
    camera.current = { focus: look.current, zoom: reduced() ? 1.06 : 1.3 };
    // What had the keyboard may have gone with the old room.
    if (document.activeElement === document.body) root.current?.focus({ preventScroll: true });
  }, [shown]);

  const walking = useRef(props.onWalking);
  walking.current = props.onWalking;
  useEffect(() => { walking.current?.(moving); }, [moving]);

  useEffect(() => {
    camera.current = null;
    const el = root.current!;
    const measure = () => { size.current = { width: el.clientWidth, height: el.clientHeight }; };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    let last = performance.now();
    let written = '';
    let raf = requestAnimationFrame(function tick(now) {
      const dt = Math.min(64, now - last);
      last = now;
      const goal = aim.current();
      const at = camera.current ?? goal;
      camera.current = approach(at, goal, dt, reduced());
      const f = frame(size.current, SCENE, camera.current.focus, camera.current.zoom);
      const transform = `translate(${f.x.toFixed(2)}px, ${f.y.toFixed(2)}px) scale(${f.scale.toFixed(4)})`;
      if (transform !== written && world.current) {
        written = transform;
        world.current.style.transform = transform;
        world.current.style.setProperty('--dx', f.dx.toFixed(3));
        world.current.style.setProperty('--dy', f.dy.toFixed(3));
      }
      raf = requestAnimationFrame(tick);
    });
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
    };
  }, []);

  const down = (e: ReactPointerEvent) => {
    gesture.current.eatClick();
    if (e.pointerType === 'mouse' || talkingTo || zoomAt) return;
    gesture.current.down(e.pointerId, e.clientX, e.clientY);
  };
  const move = (e: ReactPointerEvent) => {
    if (talkingTo || zoomAt || moving) return;
    if (e.pointerType === 'mouse') {
      const box = e.currentTarget.getBoundingClientRect();
      look.current = focusFromPointer(size.current, SCENE,
        { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height }, 1.06);
      return;
    }
    const pull = gesture.current.move(e.pointerId, e.clientX, e.clientY);
    if (!pull) return;
    if (pull.started) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragged(true);
    }
    look.current = drag(size.current, SCENE, look.current, pull.dx, pull.dy, 1.06);
    // The finger moves the room directly, with no lag behind it.
    camera.current = { focus: look.current, zoom: 1.06 };
  };
  const up = () => gesture.current.up();

  const pan = (at: Point) => { look.current = at; };
  const here = view.places.find((p) => p.id === shown)!;
  const talking = talkingTo !== null;
  const ui: SceneUi | null = talking ? null : {
    props: Object.fromEntries(topProps(here).map((p) => [p.id, { name: p.name, examined: p.examined, done: isDone(here, p) }])),
    exits: Object.fromEntries(here.exits.flatMap((id) => view.places.filter((p) => p.id === id).map((p) => [id, p.name]))),
    disabled: disabled || moving,
    onProp: (id, at) => { if (!disabled && !moving) props.onProp(id, at); },
    onExit: (id, at) => {
      if (disabled || moving) return;
      door.current = at;
      props.onGo(id);
    },
    onFocus: pan,
  };
  const now = {
    visible: new Set(here.props.map((p) => p.id)),
    examined: new Set(here.props.filter((p) => p.examined).map((p) => p.id)),
    dead: new Set(view.dead),
  };
  const people = Object.values(standings)
    .filter((s) => s.place === shown && s.suspectId !== talkingTo && !now.dead.has(s.suspectId))
    .sort((a, b) => a.spot.y - b.spot.y);

  return (
    <div ref={root} tabIndex={-1} data-home className={['stage', talking ? 'behind' : '', leaving ? 'leaving' : ''].join(' ').trim()}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onClickCapture={(e) => { if (gesture.current.eatClick()) e.stopPropagation(); }}>
      <div ref={world} className="canvas" style={{ width: SCENE.width, height: SCENE.height }}>
        <Scene place={shown} art={drawn(art.places, shown)} light={light} ui={ui} now={now}>
          {people.map((s) => (
            <Person key={s.suspectId} standing={s} suspect={view.suspects.find((x) => x.id === s.suspectId)!}
              interactive={!talking && !disabled && !moving}
              bubble={bubbles && !talking && people.some((o) => o.with === s.suspectId || s.with === o.suspectId)}
              onPick={() => { props.onWalk?.(); props.onPerson(s.suspectId, s.place); }} onFocus={pan} />
          ))}
        </Scene>
      </div>
      {!dragged && !talking && <p className="drag-hint" aria-hidden="true">Drag to look around</p>}
    </div>
  );
}
