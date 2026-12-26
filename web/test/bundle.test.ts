// The browser must hold no case data: check what web/ imports and what the build emits.
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { build } from 'vite';
import { haldi } from '../../testing/support.ts';

const web = fileURLToPath(new URL('..', import.meta.url));
const files = (dir: string): string[] => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? files(path) : [path];
});

test('web/ takes only types from outside itself', () => {
  for (const file of files(join(web, 'src'))) {
    if (!/\.tsx?$/.test(file)) continue;
    const source = readFileSync(file, 'utf8');
    for (const [statement, typeOnly, from] of source.matchAll(/(?:import|export)\s+(type\s+)?(?:[\w*{}\s,]*?\sfrom\s+)?['"]([^'"]+)['"]/g)) {
      if (!from!.startsWith('.')) continue;
      const target = relative(web, resolve(dirname(file), from!));
      if (!target.startsWith('..')) continue;
      assert.ok(typeOnly && target.startsWith(`..${sep}engine${sep}`), `${file}: ${statement}`);
    }
    assert.doesNotMatch(source, /import\s*\(\s*['"]/, file);
  }
});

test('the built bundle contains no case text', async () => {
  const out = mkdtempSync(join(tmpdir(), 'alibi-build-'));
  try {
    await build({ configFile: join(web, 'vite.config.ts'), logLevel: 'error', build: { outDir: out, minify: false } });
    const bundle = files(out).map((f) => readFileSync(f, 'utf8')).join('\n');
    assert.ok(bundle.includes('Open the case'), 'the build has the app in it');
    const c = haldi();
    const secrets = [
      ...c.suspects.flatMap((s) => [s.persona, s.motive, ...s.knowledge, s.intro]),
      ...c.claims.flatMap((x) => [x.text, x.id]),
      ...c.clues.flatMap((x) => [x.name, x.text]),
      ...c.timeline.map((t) => t.text),
      ...c.places.flatMap((p) => p.props.map((x) => x.text)),
      ...c.motives.map((m) => m.label),
      c.solution.motiveId, 'brokenBy', 'proofIds', 'culpritId',
    ].filter((s) => s.length > 4);
    for (const secret of secrets) assert.ok(!bundle.includes(secret), secret);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("nothing in the page uses the browser's own voice", () => {
  for (const file of files(join(web, 'src'))) assert.doesNotMatch(readFileSync(file, 'utf8'), /speechSynthesis|SpeechSynthesisUtterance/, file);
});
