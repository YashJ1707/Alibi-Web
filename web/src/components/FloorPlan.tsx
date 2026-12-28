// The house at a glance: walk anywhere, and see who is where.
import { useState } from 'react';
import type { PlayerView } from '../../../engine/view.ts';
import { shortName } from './names.ts';

interface Props {
  view: PlayerView;
  /** How the drawings lay the house out; places they leave out are listed together. */
  layout?: { name: string; places: string[] }[];
  here: string;
  /** Suspect id to place id. */
  where: Record<string, string>;
  disabled: boolean;
  onGo: (placeId: string) => void;
  /** Places with something new in them. What it is, is not said. */
  marked?: string[];
}

export function FloorPlan({ view, layout = [], here, where, disabled, onGo, marked = [] }: Props) {
  const [open, setOpen] = useState(false);
  const planned = layout.flatMap((f) => f.places);
  const floors = [
    ...layout,
    { name: layout.length ? 'Elsewhere' : 'Places', places: view.places.map((p) => p.id).filter((id) => !planned.includes(id)) },
  ];
  const current = view.places.find((p) => p.id === here);
  return (
    <nav className={open ? 'plan open' : 'plan'} aria-label="Floor plan">
      <button type="button" className="plan-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{current?.name ?? 'The house'}</span><small>{open ? 'Hide plan' : 'Show plan'}{marked.length > 0 && <em className="new" role="img" aria-label="Something new somewhere" />}</small>
      </button>
      <div className="floors">
        {floors.map((floor) => {
          const places = floor.places.flatMap((id) => view.places.filter((p) => p.id === id));
          if (!places.length) return null;
          return (
            <div key={floor.name} className="floor">
              <span className="floor-name">{floor.name}</span>
              <ul>
                {places.map((p) => {
                  const people = view.suspects.filter((s) => where[s.id] === p.id).map(shortName);
                  return (
                    <li key={p.id}>
                      <button type="button" aria-current={p.id === here ? 'location' : undefined} disabled={disabled}
                        onClick={() => { setOpen(false); if (p.id !== here) onGo(p.id); }}>
                        <span>{p.name}{marked.includes(p.id) && <em className="new" role="img" aria-label="Something new" />}</span>
                        <small>{people.join(', ')}</small>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </nav>
  );
}
