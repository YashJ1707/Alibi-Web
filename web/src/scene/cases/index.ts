// Which drawings belong to which case. A case with none of its own can still be played.
import type { CaseArt } from '../art.ts';
import { PlainCover } from '../plain.tsx';
import { art as haldiNight } from './haldi-night.ts';
import { art as oneWayIn } from './one-way-in.ts';
import { art as tidyBurglary } from './tidy-burglary.ts';
import { createElement } from 'react';

const CASES: Record<string, CaseArt> = { 'haldi-night': haldiNight, 'tidy-burglary': tidyBurglary, 'one-way-in': oneWayIn };

const plain: CaseArt = { places: {}, stands: {}, closeups: {}, cover: (id) => createElement(PlainCover, { id }), intro: {} };

/** Looks a drawing up by an id from a case file, which may be anything. */
export const drawn = <T>(all: Record<string, T>, id: string | undefined): T | undefined =>
  (id !== undefined && Object.hasOwn(all, id) ? all[id] : undefined);

export const artFor = (caseId: string): CaseArt => drawn(CASES, caseId) ?? plain;
