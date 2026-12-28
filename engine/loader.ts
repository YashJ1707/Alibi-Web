// The only file I/O in engine/.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { parseCase, referenceErrors } from './caseFile.ts';
import { castCase, castErrors, parseBlocks } from './cast.ts';
import type { CaseFile, CastBlocks } from './types.ts';

const CASES_DIR = fileURLToPath(new URL('../cases', import.meta.url));
const CAST_DIR = fileURLToPath(new URL('../cast', import.meta.url));
const CASE_ID = /^[a-z0-9-]+$/;

export function readBlocks(dir: string = CAST_DIR): CastBlocks {
  const read = (kind: string) => parseBlocks(JSON.parse(readFileSync(join(dir, `${kind}.json`), 'utf8')), kind);
  return { traits: read('traits'), speech: read('speech'), drives: read('drives'), secrets: read('secrets') };
}

/** Reads, shape-checks and casts a case; does not check references (validate-case reports those). */
export function readCase(caseId: string, dir: string = CASES_DIR, blocks: CastBlocks = readBlocks()): CaseFile {
  if (!CASE_ID.test(caseId)) throw new Error('Case id may only contain a-z, 0-9 and "-"');
  let text: string;
  try {
    text = readFileSync(join(dir, `${caseId}.json`), 'utf8');
  } catch {
    throw new Error(`No case called "${caseId}"`);
  }
  const parsed = parseCase(JSON.parse(text));
  if (parsed.id !== caseId) throw new Error(`Case file: id "${parsed.id}" does not match file name "${caseId}"`);
  return castCase(parsed, blocks);
}

/** readCase, refusing a case with broken references. */
export function loadCase(caseId: string, dir?: string, castDir?: string): CaseFile {
  const blocks = readBlocks(castDir);
  const c = readCase(caseId, dir, blocks);
  const errors = [...referenceErrors(c), ...castErrors(c.suspects, blocks)];
  if (errors.length) throw new Error(`Case file: ${errors.join('; ')}`);
  return c;
}

export interface CaseSummary { id: string; title: string; tagline: string; basedOn: string | null; warning?: string }

/** What the start screen may know about each case. A case that will not load is left out. */
export function listCases(
  dir: string = CASES_DIR, log: (message: string) => void = console.error, castDir?: string,
): CaseSummary[] {
  return readdirSync(dir).filter((name) => name.endsWith('.json')).sort().flatMap((name) => {
    try {
      const c = loadCase(name.slice(0, -'.json'.length), dir, castDir);
      return [{
        id: c.id, title: c.title, tagline: c.tagline, basedOn: c.basedOn ?? null,
        ...(c.warning === undefined ? {} : { warning: c.warning }),
      }];
    } catch (err) {
      log(`${name}: ${(err as Error).message}`);
      return [];
    }
  });
}
