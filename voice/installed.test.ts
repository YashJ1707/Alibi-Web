import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import type { TestContext } from 'node:test';
import { keepVoices } from './installed.ts';

function setup(t: TestContext, marker?: string) {
  const dir = mkdtempSync(join(tmpdir(), 'alibi-installed-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const ready = join(dir, 'ready.json');
  const python = join(dir, 'python.exe');
  writeFileSync(python, '');
  if (marker !== undefined) writeFileSync(ready, marker);
  let syncs = 0;
  return {
    ready, python,
    keep: (sync = async () => {}) => keepVoices(ready, python, 'new', () => { syncs++; return sync(); }),
    syncs: () => syncs,
    marker: () => readFileSync(ready, 'utf8'),
  };
}

test('voices matching the list of packages are kept untouched', async (t) => {
  const s = setup(t, '{"installed":"then","lock":"new"}');
  assert.equal(await s.keep(), true);
  assert.equal(s.syncs(), 0);
});

test('a marker without a lock has its packages brought in line, and the lock recorded once', async (t) => {
  const s = setup(t, '{"installed":"then"}');
  assert.equal(await s.keep(), true);
  assert.deepEqual(JSON.parse(s.marker()), { installed: 'then', lock: 'new' });
  assert.equal(await s.keep(), true);
  assert.equal(s.syncs(), 1);
});

test('if that fails, the marker is left as it was', async (t) => {
  const s = setup(t, '{"installed":"then"}');
  await assert.rejects(s.keep(async () => { throw new Error('offline'); }), /offline/);
  assert.equal(s.marker(), '{"installed":"then"}');
});

test('a changed list, a broken marker or nothing installed means installing', async (t) => {
  for (const marker of ['{"lock":"old"}', 'not json', undefined]) {
    const s = setup(t, marker);
    assert.equal(await s.keep(), false, marker);
    assert.equal(s.syncs(), 0);
  }
  const gone = setup(t, '{"lock":"new"}');
  rmSync(gone.python);
  assert.equal(await gone.keep(), false);
});
