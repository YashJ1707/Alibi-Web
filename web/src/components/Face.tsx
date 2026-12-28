// A suspect's portrait wherever people are listed: greyed and struck through once they are dead.
import { Portrait } from '../art/Portrait.tsx';
import type { Suspect } from './names.ts';
import './events.css';

export function Face({ suspect, dead }: { suspect: Suspect; dead?: boolean }) {
  const face = <Portrait look={suspect.look} mood={suspect.mood} />;
  return dead ? <span className="gone">{face}</span> : face;
}
