import { useId } from 'react';
import type { ReactNode } from 'react';
import type { Place, PlaceNow } from './art.ts';
import { Hotspot } from './hotspot.tsx';
import { fallback } from './places/fallback.tsx';
import { spare } from './plain.tsx';
import type { SceneUi } from './types.ts';
import './scene.css';

export const SCENE = { width: 1600, height: 900 };

/** `art` is the drawing of the place, if there is one. `now` is what has changed there since the start. */
export function Scene({ place, art: known, light, ui, now, children }: { place: string; art?: Place; light: number; ui: SceneUi | null; now?: PlaceNow; children?: ReactNode }) {
  const id = `s${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const day = Math.min(1, Math.max(0, light || 0));
  const drawn = known ?? fallback(Object.keys(ui?.props ?? {}), Object.keys(ui?.exits ?? {}));
  const art = drawn.paint(day, id, now);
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
              done={prop.done} delay={(i * 1.3) % 6} disabled={ui.disabled} onPick={(at) => ui.onProp(propId, at)} onFocus={ui.onFocus} />
          ))}
          {Object.entries(ui.exits).map(([placeId, label]) => (
            <Hotspot key={`to-${placeId}`} exit tag={label} label={`Go to: ${label}`}
              area={(Object.hasOwn(drawn.exits, placeId) ? drawn.exits[placeId] : undefined) ?? spare(spareExits++, 600)}
              delay={0} disabled={ui.disabled} onPick={(at) => ui.onExit(placeId, at)} onFocus={ui.onFocus} />
          ))}
        </g>
      )}
      <g className="layer layer-people" style={{ filter: `brightness(${(0.93 + 0.07 * day).toFixed(3)})` }}>{children}</g>
      <g className="layer layer-front" pointerEvents="none">{art.front}</g>
    </svg>
  );
}
