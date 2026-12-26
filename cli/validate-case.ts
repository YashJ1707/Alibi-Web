import { readCase } from '../engine/loader.ts';
import { validateCase } from '../engine/validate.ts';

const caseId = process.argv[2];
if (!caseId) {
  console.error('Usage: npm run validate-case -- <caseId>');
  process.exit(2);
}
try {
  const { errors, warnings } = validateCase(readCase(caseId));
  for (const w of warnings) console.log(`warning: ${w}`);
  for (const e of errors) console.log(`error: ${e}`);
  console.log(errors.length ? `${caseId}: NOT solvable (${errors.length} errors)` : `${caseId}: OK`);
  process.exitCode = errors.length ? 1 : 0;
} catch (err) {
  console.error((err as Error).message);
  process.exitCode = 1;
}
