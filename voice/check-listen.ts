// Optional check of listening with the real models (after `npm run voice:setup`): node voice/check-listen.ts
// The suspect voices say typical questions, which are then written down and compared.
import { ListenHelper } from './listen.ts';
import { VoiceService } from './service.ts';
import type { LineRef } from './service.ts';

const QUESTIONS = [
  'Where were you last night?',
  'What did you see or hear?',
  'How did you get on with the others?',
  'Is there anything you have left out?',
  'Who went into the study after midnight?',
  'Did you go out by the back door?',
  'Why were you on the terrace so late?',
  'Your sister says she heard you arguing with your father about money.',
];
const SPEAKERS = ['meera', 'kusum', 'anand', 'rohit'];

/** The voices are 24 kHz; listening takes 16 kHz. */
function to16k(wav: Buffer): Buffer {
  const from = (wav.length - 44) / 2;
  const count = Math.floor((from * 2) / 3);
  const out = Buffer.alloc(44 + count * 2);
  wav.copy(out, 0, 0, 44);
  out.writeUInt32LE(out.length - 8, 4);
  out.writeUInt32LE(16000, 24);
  out.writeUInt32LE(32000, 28);
  out.writeUInt32LE(count * 2, 40);
  for (let i = 0; i < count; i++) {
    const at = i * 1.5;
    const low = Math.floor(at);
    const a = wav.readInt16LE(44 + low * 2);
    const b = wav.readInt16LE(44 + Math.min(low + 1, from - 1) * 2);
    out.writeInt16LE(Math.round(a + (b - a) * (at - low)), 44 + i * 2);
  }
  return out;
}

const words = (text: string) => text.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').split(' ').filter(Boolean);

/** Words changed, dropped or added. */
function errors(said: string[], heard: string[]): number {
  let row = heard.map((_, j) => j + 1);
  row.unshift(0);
  for (let i = 1; i <= said.length; i++) {
    const next = [i];
    for (let j = 1; j <= heard.length; j++) {
      next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (said[i - 1] === heard[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[heard.length]!;
}

const seconds = (since: number) => (performance.now() - since) / 1000;
const until = async (ready: () => boolean) => {
  for (let waited = 0; !ready() && waited < 1800; waited++) await new Promise((r) => setTimeout(r, 100));
};

const voice = VoiceService.installed();
const listener = ListenHelper.installed();
voice.start();
await until(() => voice.ready);
const clips: { speaker: string; text: string; wav: Buffer }[] = [];
for (const [n, text] of QUESTIONS.entries()) {
  const speaker = SPEAKERS[n % SPEAKERS.length]!;
  const ref: LineRef = { gameId: 'check', suspectId: speaker, exchange: n, line: text, mood: 'calm' };
  const parts: Buffer[] = [];
  for (let i = 0; i < voice.info(ref).parts.length; i++) {
    const wav = await voice.part(ref, i);
    if (wav) parts.push(wav);
  }
  if (parts.length) {
    const joined = Buffer.concat([parts[0]!.subarray(0, 44), ...parts.map((p) => p.subarray(44))]);
    clips.push({ speaker, text, wav: to16k(joined) });
  }
}
voice.stop();
if (!listener || clips.length !== QUESTIONS.length) {
  console.error('Both the voices and listening must be installed: npm run voice:setup');
  process.exit(1);
}

const began = performance.now();
listener.start();
await until(() => listener.ready);
console.log(`listening ready after ${seconds(began).toFixed(1)} s`);
let wrong = 0;
let total = 0;
for (const { speaker, text, wav } of clips) {
  const asked = performance.now();
  const heard = await listener.transcribe(wav);
  const bad = errors(words(text), words(heard));
  wrong += bad;
  total += words(text).length;
  console.log(`${speaker}: ${((wav.length - 44) / 32000).toFixed(1)} s of audio, ${seconds(asked).toFixed(2)} s, ${bad} wrong\n  said  ${text}\n  heard ${heard}`);
}
console.log(`${wrong} of ${total} words wrong (${((100 * wrong) / total).toFixed(0)}%)`);
listener.stop();
