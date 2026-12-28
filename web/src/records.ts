// The best each case has been solved in this browser. It is read back with suspicion and only ever improves.
import type { How, Rank } from '../../engine/report.ts';
import type { PlayerView } from '../../engine/view.ts';

export type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Both null: played to the end and never solved. */
export interface CaseRecord { rank: Rank | null; how: How | null }
export type Records = Record<string, CaseRecord>;

export const RECORDS_KEY = 'alibi.records';

/** Lowest first, as the engine grades them; a test holds the two together. */
export const RANK_ORDER: Record<Rank, number> = { Constable: 1, 'Sub-inspector': 2, Inspector: 3, 'Master detective': 4 };
const HOWS: Record<How, true> = { confession: true, accusation: true };

const worth = (r: CaseRecord) => (r.rank ? RANK_ORDER[r.rank] : 0);

function checked(value: unknown): CaseRecord | null {
  const { rank, how } = (value ?? {}) as Record<string, unknown>;
  if (rank === null && how === null) return { rank, how };
  if (typeof rank !== 'string' || typeof how !== 'string') return null;
  return Object.hasOwn(RANK_ORDER, rank) && Object.hasOwn(HOWS, how) ? { rank: rank as Rank, how: how as How } : null;
}

export function readRecords(store: Store): Records {
  try {
    const data: unknown = JSON.parse(store.getItem(RECORDS_KEY) ?? '{}');
    if (typeof data !== 'object' || data === null || Array.isArray(data)) return {};
    return Object.fromEntries(Object.entries(data).flatMap(([id, value]) => {
      const record = checked(value);
      return record ? [[id, record]] : [];
    }));
  } catch {
    return {};
  }
}

/** Writes down how a finished game went, unless the case has done as well before. */
export function record(store: Store, view: PlayerView): void {
  if (view.status === 'playing') return;
  const report = view.ending?.report;
  const rank = view.status === 'solved' ? report?.rank ?? null : null;
  const how = view.status === 'solved' ? view.ending?.how ?? null : null;
  const result: CaseRecord = rank && how ? { rank, how } : { rank: null, how: null };
  const all = readRecords(store);
  const old = Object.hasOwn(all, view.caseId) ? all[view.caseId] : undefined;
  if (old && worth(old) >= worth(result)) return;
  store.setItem(RECORDS_KEY, JSON.stringify({ ...all, [view.caseId]: result }));
}
