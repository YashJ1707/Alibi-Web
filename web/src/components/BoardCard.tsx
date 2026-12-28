// One card on the board, or waiting beside it. The board listens for presses and keys, so a card only draws.
import { memo } from 'react';
import { Face } from './Face.tsx';
import { sizeOf, tiltOf } from '../board/board.ts';
import { kindWord, lineOf } from '../board/items.ts';
import type { Item } from '../board/items.ts';
import { Exhibit } from '../exhibits/Exhibit.tsx';

/** Each card has its own pin; the board draws another over the strings that end there. */
export const Pin = () => <><ellipse cx="5" cy="8" rx="9" ry="5" /><circle r="9" /><circle className="shine" cx="-3" cy="-3" r="3" /></>;

export function CardFace({ item }: { item: Item }) {
  const { clue, claim, suspect } = item;
  if (suspect) {
    return (
      <>
        <Face suspect={suspect} dead={item.dead} />
        <strong className={item.dead ? 'struck' : undefined}>{item.title}</strong><small>{item.dead ? 'Dead' : suspect.role}</small>
      </>
    );
  }
  if (clue?.exhibit) return <><span className="pc-picture"><Exhibit exhibit={clue.exhibit} name="" size="thumb" /></span><strong>{item.title}</strong></>;
  if (claim) {
    return (
      <>
        <strong>{item.title} said</strong>
        <span className={claim.retired ? 'pc-words retired' : 'pc-words'}>{item.text}</span>
        {(claim.brokenShown || claim.retired || claim.overheard) && (
          <span className="pc-marks">
            {claim.retired && <em className="pc-changed">Story since changed</em>}
            {claim.brokenShown && <em className="pc-stamp">Does not fit</em>}
            {claim.overheard && <em className="pc-heard">Overheard</em>}
          </span>
        )}
      </>
    );
  }
  if (item.kind === 'note') return <span className="pc-words">{item.text}</span>;
  return <><strong>{item.title}</strong><span className="pc-words">{item.text}</span></>;
}

/** What a screen reader says of a card: what it is, how it stands, and what it is joined to. */
export function cardName(item: Item, joined: string[]): string {
  const marks = [item.dead && 'dead', item.claim?.overheard && 'overheard', item.claim?.brokenShown && 'does not fit', item.claim?.retired && 'story since changed'].filter(Boolean);
  return [`${item.kind === 'note' ? '' : `${kindWord(item)}: `}${lineOf(item)}`, ...marks, joined.length ? `joined to ${joined.join('; ')}` : 'no strings'].join(', ');
}

interface Props { item: Item; x: number; y: number; z: number; name: string; state: '' | 'picked' | 'joining' }

export const cardMove = (id: string, x: number, y: number) => `translate(${x}px, ${y}px) rotate(${tiltOf(id)}deg)`;

export const BoardCard = memo(function BoardCard({ item, x, y, z, name, state }: Props) {
  return (
    <div data-card={item.id} role="button" tabIndex={0} aria-label={name} aria-pressed={state === 'picked'}
      className={`pc pc-${item.kind} ${state}`.trim()} style={{ ...sizeOf(item.id), zIndex: z, transform: cardMove(item.id, x, y) }}>
      <CardFace item={item} />
      <svg className={`pin pin-${item.kind}`} viewBox="-15 -9 30 24" aria-hidden="true"><Pin /></svg>
    </div>
  );
});
