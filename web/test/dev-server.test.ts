// The game is played through Vite's dev server, so it must not hand out the rest of the repo.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replaceAll('\\', '/').replace(/\/$/, '');

test('the dev server serves the app and nothing else from the repo', async () => {
  const cacheDir = mkdtempSync(join(tmpdir(), 'alibi-vite-'));
  const vite = await createServer({
    configFile: join(root, 'web/vite.config.ts'), logLevel: 'silent', cacheDir,
    server: { port: 0, strictPort: false, ws: false, watch: null },
  });
  try {
    await vite.listen();
    const base = `http://127.0.0.1:${(vite.httpServer!.address() as AddressInfo).port}`;
    const status = async (path: string) => {
      const res = await fetch(base + path, { headers: { accept: '*/*' } });
      return { status: res.status, body: await res.text() };
    };
    for (const path of ['/', '/src/main.tsx', '/src/styles.css', '/@vite/client']) {
      assert.equal((await status(path)).status, 200, path);
    }
    const hidden = [
      'cases/haldi-night.json', 'cases/haldi-night/private/truth.md', 'engine/rules.ts', 'agents/prompts.ts',
      'testing/support.ts', 'package.json', 'web/test/render.test.ts',
    ];
    for (const file of hidden) {
      for (const query of ['', '?raw', '?url', '?import&raw', '?inline', '?raw??']) {
        const got = await status(`/@fs/${root}/${file}${query}`);
        assert.notEqual(got.status, 200, `${file}${query}`);
      }
    }
  } finally {
    await vite.close();
    rmSync(cacheDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
});
