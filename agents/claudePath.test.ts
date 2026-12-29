import assert from 'node:assert/strict';
import { win32 } from 'node:path';
import { test } from 'node:test';
import { findClaude } from './claudePath.ts';

const npm = 'C:\\Users\\a\\AppData\\Roaming\\npm';
const native = 'C:\\Users\\a\\.local\\bin';
const shim = win32.join(npm, 'claude.cmd');
const packaged = win32.join(npm, 'node_modules', '@anthropic-ai', 'claude-code', 'bin', 'claude.exe');

const find = (path: string, files: string[], name = 'Path') => findClaude({ [name]: path }, 'win32', (f) => files.includes(f));

test('finds claude.exe on PATH, however PATH is spelt', () => {
  const exe = win32.join(native, 'claude.exe');
  for (const name of ['Path', 'PATH']) {
    assert.deepEqual(find(`C:\\Windows;"${native}"`, [exe], name), { command: exe });
  }
});

test('prefers a real claude.exe to an npm shim earlier on PATH', () => {
  const exe = win32.join(native, 'claude.exe');
  assert.deepEqual(find(`${npm};${native}`, [shim, packaged, exe]), { command: exe });
});

test('looks past an npm shim to the program in the package', () => {
  assert.deepEqual(find(npm, [shim, packaged]), { command: packaged });
});

test('says whether claude is missing or only a shim', () => {
  assert.deepEqual(find(npm, [shim]), { problem: 'shim' });
  assert.deepEqual(find(npm, []), { problem: 'missing' });
  assert.deepEqual(findClaude({}, 'win32', () => true), { problem: 'missing' });
  // A relative entry would depend on the folder the game happens to be in.
  assert.deepEqual(find('.;bin', ['claude.exe', 'bin\\claude.exe']), { problem: 'missing' });
});

test('other systems search PATH themselves', () => {
  for (const platform of ['linux', 'darwin']) {
    assert.deepEqual(findClaude({}, platform, () => false), { command: 'claude' });
  }
});
