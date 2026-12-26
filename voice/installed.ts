// Whether setup may keep the voices that are already there.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

/**
 * true if the voices are installed and match the list of packages (`lock` is its sha256). A marker
 * from before the lock was recorded may be behind it: `sync` brings the packages in line first. If
 * it throws, the marker is left as it was.
 */
export async function keepVoices(readyFile: string, python: string, lock: string, sync: () => Promise<void>): Promise<boolean> {
  if (!existsSync(readyFile) || !existsSync(python)) return false;
  let was: { lock?: string };
  try {
    was = JSON.parse(readFileSync(readyFile, 'utf8')) as { lock?: string };
  } catch {
    return false;
  }
  if (was.lock !== undefined) return was.lock === lock;
  await sync();
  writeFileSync(readyFile, `${JSON.stringify({ ...was, lock })}\n`);
  return true;
}
