// Optional check with the real voice (after `npm run voice:setup`): node voice/check.ts [folder]
// Times real lines and, given a folder, writes the audio there to listen to.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadCase } from '../engine/loader.ts';
import { VoiceService } from './service.ts';
import type { LineRef } from './service.ts';
import { spoken } from './pronounce.ts';

const LINES: [string, LineRef['mood'], string][] = [
  ['meera', 'nervous', 'Are you accusing me, in my own father\'s house?'],
  ['kusum', 'calm', 'Saheb, I heard raised voices from the study at about 1:05 am. Devacha shapath, I am telling the truth.'],
  ['anand', 'angry', 'Arre, kay re, why does everyone look at me first? I went out by the back door at 12:20 am.'],
  ['rohit', 'calm', 'Sir, main abhi kuch aur nahi bolunga. The fight was about my Rs 25,000 advance, bhai, and after that I went to sleep.'],
  ['meera', 'calm', 'Inspector, I will not be walked through my father\'s house by a shawl and a sheet of printer paper. Ask me properly.'],
];

const out = process.argv[2];
const { suspects } = loadCase('haldi-night');
const voice = VoiceService.installed();
const began = performance.now();
const seconds = (since: number) => ((performance.now() - since) / 1000).toFixed(2);

voice.start();
for (let waited = 0; !voice.ready && waited < 1800; waited++) await new Promise((r) => setTimeout(r, 100));
if (!voice.ready) {
  console.error('The voice did not become ready.');
  voice.stop();
  process.exit(1);
}
console.log(`ready after ${seconds(began)} s`);
if (out) mkdirSync(out, { recursive: true });

let failed = false;
for (const [n, [suspectId, mood, line]] of LINES.entries()) {
  const cast = suspects.find((s) => s.id === suspectId)!.voice;
  const ref: LineRef = { gameId: 'check', suspectId, exchange: n, line, mood, voice: cast };
  const asked = performance.now();
  voice.say(ref);
  const { parts } = voice.info(ref);
  const made: string[] = [];
  let audio = 0;
  for (const [i, part] of parts.entries()) {
    const wav = await voice.part(ref, i);
    if (!wav) failed = true;
    else audio += (wav.length - 44) / 48000;
    made.push(`${seconds(asked)}s`);
    if (wav && out) writeFileSync(join(out, `${n}_${suspectId}_${mood}_${i}.wav`), wav);
    console.log(`  part ${i}: ${spoken(line.slice(part.start, part.end))}`);
  }
  console.log(`${suspectId}: ${line.length} characters, first audio ${made[0]}, all ${made.at(-1)} for ${audio.toFixed(1)} s of audio`);
}
voice.stop();
process.exitCode = failed ? 1 : 0;
