// The only file I/O in engine/.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { parseCase, referenceErrors } from './caseFile.ts';
import type { CaseFile } from './types.ts';

const CASES_DIR = fileURLToPath(new URL('../cases', import.meta.url));
const CASE_ID = /^[a-z0-9-]+$/;

/** Reads and shape-checks a case; does not check references (validate-case reports those). */
export function readCase(caseId: string, dir: string = CASES_DIR): CaseFile {
  if (!CASE_ID.test(caseId)) throw new Error('Case id may only contain a-z, 0-9 and "-"');
  let text: string;
  try {
    text = readFileSync(join(dir, `${caseId}.json`), 'utf8');
  } catch {
    throw new Error(`No case called "${caseId}"`);
  }
  const parsed = parseCase(JSON.parse(text));
  if (parsed.id !== caseId) throw new Error(`Case file: id "${parsed.id}" does not match file name "${caseId}"`);
  return parsed;
}

/** readCase, refusing a case with broken references. */
export function loadCase(caseId: string, dir?: string): CaseFile {
  const c = readCase(caseId, dir);
  const errors = referenceErrors(c);
  if (errors.length) throw new Error(`Case file: ${errors.join('; ')}`);
  return c;
}
