import assert from 'node:assert/strict';
import type { IncomingMessage } from 'node:http';
import test from 'node:test';
import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { readRaw } from './app.ts';

setFlagsFromString('--expose-gc');
const gc = runInNewContext('gc') as () => void;

test('a body over the limit is read to the end but not kept', async () => {
  const chunks: WeakRef<Buffer>[] = [];
  let held = -1;
  async function* body() {
    for (let i = 0; i < 20; i++) {
      const chunk = Buffer.alloc(100_000);
      chunks.push(new WeakRef(chunk));
      yield chunk;
    }
    // Weak references last until the current turn ends.
    await new Promise((r) => setImmediate(r));
    gc();
    held = chunks.filter((c) => c.deref()).length;
  }
  const req = Object.assign(body(), { headers: { 'content-type': 'audio/wav' } }) as unknown as IncomingMessage;
  await assert.rejects(readRaw(req, 'audio/wav', 150_000), { status: 413 });
  // The one chunk within the limit, and at most what the loop still has in hand.
  assert.ok(held >= 0 && held <= 3, `${held} chunks held`);
});
