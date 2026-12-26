// Stands in for helper.py in tests: same protocol, no Python. The "audio" is the request itself.
// Text containing BOOM kills it, HANG never answers, BAD is refused.
import { createInterface } from 'node:readline';

const send = (message: unknown) => process.stdout.write(`${JSON.stringify(message)}\n`);
const delay = Number(process.argv[2] ?? 0);

createInterface({ input: process.stdin })
  .on('line', (line) => {
    const { id, ...request } = JSON.parse(line) as { id: number; text: string };
    if (request.text.includes('BOOM')) process.exit(3);
    if (request.text.includes('HANG')) return;
    setTimeout(() => send(request.text.includes('BAD')
      ? { id, error: 'no' }
      : { id, wav: Buffer.from(JSON.stringify(request)).toString('base64') }), delay);
  })
  .on('close', () => process.exit(0));
send({ ready: true });
