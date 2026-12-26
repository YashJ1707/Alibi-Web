// Stands in for helper.py and listen.py in tests: same protocol, no Python. The "audio" spoken is the
// request itself, and what is "heard" in a recording is its samples read as text.
// Text containing BOOM kills it, HANG never answers, BAD is refused.
import { createInterface } from 'node:readline';

const send = (message: unknown) => process.stdout.write(`${JSON.stringify(message)}\n`);
const delay = Number(process.argv[2] ?? 0);

createInterface({ input: process.stdin })
  .on('line', (line) => {
    const { id, ...request } = JSON.parse(line) as { id: number; text?: string; wav?: string };
    const recording = request.wav === undefined ? undefined : Buffer.from(request.wav, 'base64').subarray(44).toString('latin1');
    const said = request.text ?? recording!;
    if (said.includes('BOOM')) process.exit(3);
    if (said.includes('HANG')) return;
    setTimeout(() => {
      if (said.includes('BAD')) send({ id, error: 'no' });
      else if (recording !== undefined) send({ id, text: ` ${recording} ` });
      else send({ id, wav: Buffer.from(JSON.stringify(request)).toString('base64') });
    }, delay);
  })
  .on('close', () => process.exit(0));
send({ ready: true });
