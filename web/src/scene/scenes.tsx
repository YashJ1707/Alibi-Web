import { useId } from 'react';
import type { ReactNode } from 'react';
import type { Area, Place } from './art.ts';
import { Hotspot } from './hotspot.tsx';
import { backDoor } from './places/back-door.tsx';
import { courtyard } from './places/courtyard.tsx';
import { fallback } from './places/fallback.tsx';
import { kitchen } from './places/kitchen.tsx';
import { laundry } from './places/laundry.tsx';
import { study } from './places/study.tsx';
import { terrace } from './places/terrace.tsx';
import type { SceneUi, Spot } from './types.ts';
import './scene.css';

export const SCENE = { width: 1600, height: 900 };
export const START_PLACE = 'courtyard';

const at = (scale: number, x: number, y: number): Spot => ({ x, y, scale });

/** Where each person waits, and where up to three others stand when they are with them, nearest first. */
export const HOMES: Record<string, { place: string; spot: Spot; company: Spot[] }> = {
  rohit: { place: 'courtyard', spot: at(0.72, 390, 748), company: [at(0.72, 490, 757), at(0.72, 585, 766), at(0.72, 675, 774)] },
  anand: { place: 'courtyard', spot: at(0.72, 1210, 748), company: [at(0.72, 1110, 757), at(0.72, 1015, 766), at(0.72, 925, 774)] },
  kusum: { place: 'kitchen', spot: at(0.74, 720, 765), company: [at(0.74, 825, 772), at(0.74, 930, 779), at(0.74, 1035, 786)] },
  meera: { place: 'terrace', spot: at(0.74, 980, 772), company: [at(0.74, 875, 762), at(0.74, 1085, 782), at(0.74, 770, 752)] },
};

export const EXITS: Record<string, string[]> = {
  courtyard: ['kitchen', 'study', 'laundry'],
  kitchen: ['courtyard'],
  study: ['courtyard', 'terrace'],
  laundry: ['courtyard', 'back-door'],
  terrace: ['study'],
  'back-door': ['laundry'],
};

const PLACES: Record<string, Place> = { courtyard, kitchen, study, laundry, terrace, 'back-door': backDoor };

/** Somewhere for a thing the drawing has no spot for: rows of five along the given height. */
const spare = (i: number, y: number): Area => ({ x: 120 + (i % 5) * 290, y: y + Math.floor(i / 5) * 190, w: 200, h: 150 });

export function Scene({ place, light, ui, children }: { place: string; light: number; ui: SceneUi | null; children?: ReactNode }) {
  const id = `s${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const day = Math.min(1, Math.max(0, light || 0));
  const known = Object.hasOwn(PLACES, place) ? PLACES[place] : undefined;
  const drawn = known ?? fallback(Object.keys(ui?.props ?? {}), Object.keys(ui?.exits ?? {}));
  const art = drawn.paint(day, id);
  let spareProps = 0;
  let spareExits = 0;
  return (
    <svg viewBox="0 0 1600 900" className="scene-art" data-place={place}>
      <g className="layer layer-far">{art.far}</g>
      <g className="layer layer-back">{art.back}</g>
      <g className="layer layer-mid">{art.mid}</g>
      {/* The hour falls on the room, not on the labels or the people. */}
      <g pointerEvents="none">
        <rect x="-100" y="-100" width="1800" height="1100" fill="#a9bce6" opacity={0.85 * (1 - day)} style={{ mixBlendMode: 'multiply' }} />
        <rect x="-100" y="-100" width="1800" height="1100" fill="#ffab4a" opacity={0.07 * day} />
        <radialGradient id={`${id}-edge`} cx="0.5" cy="0.52" r="0.72">
          <stop offset="0.6" stopColor="#0b0a1c" stopOpacity="0" />
          <stop offset="1" stopColor="#0b0a1c" stopOpacity={0.45 - day * 0.1} />
        </radialGradient>
        <rect x="-100" y="-100" width="1800" height="1100" fill={`url(#${id}-edge)`} />
      </g>
      {ui && (
        <g className="layer layer-hot">
          {Object.entries(ui.props).map(([propId, prop], i) => (
            <Hotspot key={propId} exit={false} tag={prop.name} label={`${prop.examined ? 'Look again' : 'Examine'}: ${prop.name}`}
              area={(Object.hasOwn(drawn.props, propId) ? drawn.props[propId] : undefined) ?? spare(spareProps++, 130)}
              glint={!prop.examined} delay={(i * 1.3) % 6} disabled={ui.disabled} onPick={(at) => ui.onProp(propId, at)} onFocus={ui.onFocus} />
          ))}
          {Object.entries(ui.exits).map(([placeId, label]) => (
            <Hotspot key={`to-${placeId}`} exit tag={label} label={`Go to: ${label}`}
              area={(Object.hasOwn(drawn.exits, placeId) ? drawn.exits[placeId] : undefined) ?? spare(spareExits++, 600)}
              glint={false} delay={0} disabled={ui.disabled} onPick={(at) => ui.onExit(placeId, at)} onFocus={ui.onFocus} />
          ))}
        </g>
      )}
      <g className="layer layer-people" style={{ filter: `brightness(${(0.93 + 0.07 * day).toFixed(3)})` }}>{children}</g>
      <g className="layer layer-front" pointerEvents="none">{art.front}</g>
    </svg>
  );
}
