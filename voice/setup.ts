// `npm run voice:setup`: puts a portable Python, the packages, the voice model and the speech-to-text
// model in .voice/. Nothing is installed system-wide. Safe to run again: voices already installed are
// kept as they are, and part downloads are carried on.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream, existsSync, mkdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { VoiceHelper } from './helper.ts';
import type { Helper } from './helper.ts';
import { keepVoices } from './installed.ts';
import { ListenHelper } from './listen.ts';
import { HELPER, LISTEN_MODEL_DIR, LISTEN_READY_FILE, MODEL_DIR, PYTHON, READY_FILE, VOICE_DIR } from './paths.ts';

const UV = {
  url: 'https://github.com/astral-sh/uv/releases/download/0.14.0/uv-x86_64-pc-windows-msvc.zip',
  sha256: '4599e5fcab7f4eb1c1524c2ead0a95f825971b5d32015cdc22477193b4b7e27f',
};
const PYTHON_VERSION = '3.12.16';
const MODEL = 'https://huggingface.co/BH-Builds/goonj-1-82M/resolve/7056ccc1a0b58beaad09fe2057730545d74261cb/';
const MODEL_FILES: [string, string][] = [
  ['config.json', '5abb01e2403b072bf03d04fde160443e209d7a0dad49a423be15196b9b43c17f'],
  ['kokoro_hindi_final.pth', 'beb3b2c31a2339a150bcb7faeb456c2861e0a738906cd816a28c0a448960d154'],
  ['voices/en_priya.pt', '4e24424f158d129f2e91a998973980a32921cbaacc5459084c81732852a56d5e'],
  ['voices/hi_shivani.pt', 'dd99377d7c6e3b3214d54e13fb2e367462f267e26ccf32fe59c1545a7b8204f3'],
  ['voices/en_arjun.pt', '61ce0a26cf138262a879bb40943b3f227bdbaedfdcf899f90415d6df546ff160'],
  ['voices/en_dev.pt', 'a39a001f2c9113460d887203c6c4fbcb585080811d6540d90a0a73844500608d'],
];
// openai/whisper-base.en (Apache 2.0): English only, small enough to answer quickly on a CPU.
const LISTEN_MODEL = 'https://huggingface.co/openai/whisper-base.en/resolve/911407f4214e0e1d82085af863093ec0b66f9cd6/';
const LISTEN_FILES: [string, string][] = [
  ['config.json', '160c1df40a60d4ef5a6014d536fd845c33aabfd1f318458ac7f87cfe91ebbe76'],
  ['generation_config.json', 'c5750f05d94777579e00ce26ef65e5d87c108439f90e3ac519df2587b9d5d41f'],
  ['preprocessor_config.json', '9b5cd03a36fbb8a627c64d98a5b5b126ead95a77720723944487311f0110b666'],
  ['tokenizer.json', '5eb60cec1e77aeeb6869a2bb5a8e01a84c3fe5d072d75369343021fe6f5310d0'],
  ['tokenizer_config.json', '14f84bdf4b9ecdbd4738ddc81c17a1baedfc02bb93c6e049c951e15a1b40b70d'],
  ['vocab.json', '3ba3c3109ff33976c4bd966589c11ee14fcaa1f4c9e5e154c2ed7f99d80709e7'],
  ['merges.txt', '1ce1664773c50f3e0cc8842619a93edc4624525b728b188a9e0be33b7726adc5'],
  ['normalizer.json', 'bf1c507dc8724ca9cf9903640dacfb69dae2f00edee4f21ceba106a7392f26dd'],
  ['added_tokens.json', '560be47bea388757f8d4cc185c5d82067426cbb6361e38016dd90ddc01ab203a'],
  ['special_tokens_map.json', '014f8f802366ed818919550be0ad9e35907327cb9e142e8aaa102420f460bda8'],
  ['model.safetensors', 'd4dd5542fd6a1d35639e21384238f3bfe6c557c849d392b5905d33ee29e71db5'],
];
const LOCK = fileURLToPath(new URL('./requirements.lock', import.meta.url));

const sha256 = async (file: string) => {
  const hash = createHash('sha256');
  await pipeline(createReadStream(file), hash);
  return hash.digest('hex');
};

async function download(url: string, file: string, expected: string): Promise<void> {
  const name = url.split('/').at(-1)!;
  if (existsSync(file) && (await sha256(file)) === expected) return console.log(`  ${name}: already here`);
  const part = `${file}.part`;
  for (let attempt = 1; ; attempt++) {
    try {
      const have = existsSync(part) ? statSync(part).size : 0;
      const res = await fetch(url, have ? { headers: { range: `bytes=${have}-` } } : {});
      // 416: nothing left to fetch, so go straight to the checksum.
      if (res.status !== 416) {
        if (!res.ok || !res.body) throw new Error(`the server answered ${res.status}`);
        const resumed = res.status === 206;
        const total = Number(res.headers.get('content-length') ?? 0) + (resumed ? have : 0);
        let got = resumed ? have : 0;
        let told = 0;
        const body = Readable.fromWeb(res.body as import('node:stream/web').ReadableStream);
        body.on('data', (chunk: Buffer) => {
          got += chunk.length;
          if (total > 20e6 && got - told > total / 10) {
            told = got;
            console.log(`  ${name}: ${Math.round((got / total) * 100)}% of ${Math.round(total / 1e6)} MB`);
          }
        });
        await pipeline(body, createWriteStream(part, { flags: resumed ? 'a' : 'w' }));
      }
      if ((await sha256(part)) !== expected) {
        rmSync(part);
        throw new Error('the checksum does not match, so the file was deleted');
      }
      renameSync(part, file);
      return console.log(`  ${name}: done`);
    } catch (err) {
      if (attempt === 3) throw new Error(`Could not download ${url}: ${(err as Error).message}`, { cause: err });
      console.log(`  ${name}: ${(err as Error).message}; trying again`);
    }
  }
}

function run(command: string, args: string[], env?: NodeJS.ProcessEnv): void {
  const { status, error } = spawnSync(command, args, { stdio: 'inherit', shell: false, ...(env ? { env } : {}) });
  if (error || status !== 0) throw new Error(`${command} failed${error ? `: ${error.message}` : ` (exit ${status})`}`);
}

/** Loads a model and uses it once, so that "installed" means "works". */
async function tryOut<T extends Helper>(helper: T, use: (helper: T) => Promise<unknown>): Promise<void> {
  try {
    await new Promise<void>((resolve, reject) => {
      helper.onReady = resolve;
      helper.onDown = () => reject(new Error('the helper did not start; see the message above'));
      helper.start();
    });
    await use(helper);
  } finally {
    helper.onDown = () => {};
    helper.stop();
  }
}

const DOWNLOADS = join(VOICE_DIR, 'downloads');
const BIN = join(VOICE_DIR, 'bin');
const UV_EXE = join(BIN, 'uv.exe');

async function installUv(): Promise<void> {
  for (const dir of [DOWNLOADS, BIN]) mkdirSync(dir, { recursive: true });
  const zip = join(DOWNLOADS, 'uv.zip');
  await download(UV.url, zip, UV.sha256);
  // Windows' own tar reads zip files.
  run(join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe'), ['-xf', zip, '-C', BIN]);
}

const uvEnv = () => ({
  ...process.env,
  UV_CACHE_DIR: join(VOICE_DIR, 'cache'),
  UV_PYTHON_INSTALL_DIR: join(VOICE_DIR, 'python'),
  UV_PYTHON_PREFERENCE: 'only-managed',
  UV_PYTHON_INSTALL_REGISTRY: '0',
  UV_NO_CONFIG: '1',
  UV_HTTP_TIMEOUT: '300',
});

function syncPackages(): void {
  run(UV_EXE, ['pip', 'sync', LOCK, '--python', PYTHON, '--require-hashes', '--torch-backend', 'cpu'], uvEnv());
}

async function tryVoices(): Promise<void> {
  const helper = new VoiceHelper({ command: PYTHON, args: ['-I', '-X', 'utf8', '-u', HELPER, MODEL_DIR, '4'], maxRestarts: 0 });
  await tryOut(helper, (h) => h.speak({ voice: 'en_priya', speed: 1, text: 'Setup is complete, साहेब.' }));
}

function cleanUp(): void {
  for (const dir of [DOWNLOADS, join(VOICE_DIR, 'cache')]) rmSync(dir, { recursive: true, force: true });
}

/** For voices installed before the package list was recorded: the packages only, no voice files. */
async function updatePackages(): Promise<void> {
  console.log('Checking the installed packages against the current list.');
  if (!existsSync(UV_EXE)) await installUv();
  syncPackages();
  await tryVoices();
  cleanUp();
}

async function installVoices(lock: string): Promise<void> {
  mkdirSync(join(MODEL_DIR, 'voices'), { recursive: true });
  rmSync(READY_FILE, { force: true });

  console.log('1/5 uv (the Python installer)');
  await installUv();

  console.log('2/5 Python and packages (this is the long one)');
  run(UV_EXE, ['python', 'install', PYTHON_VERSION, '--no-bin'], uvEnv());
  run(UV_EXE, ['venv', '--python', PYTHON_VERSION, '--allow-existing', join(VOICE_DIR, 'venv')], uvEnv());
  syncPackages();

  console.log('3/5 voice model');
  for (const [name, hash] of MODEL_FILES) await download(MODEL + name, join(MODEL_DIR, name), hash);

  console.log('4/5 trying the voices');
  await tryVoices();
  writeFileSync(READY_FILE, `${JSON.stringify({ installed: new Date().toISOString(), lock })}\n`);
  cleanUp();
}

/** A second of silence: enough to load the model and run it once. */
function silence(): Buffer {
  const wav = Buffer.alloc(44 + 32000);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write('WAVEfmt ', 8);
  [16, 0x10001, 16000, 32000, 0x100002].forEach((value, i) => wav.writeUInt32LE(value, 16 + 4 * i));
  wav.write('data', 36);
  wav.writeUInt32LE(32000, 40);
  return wav;
}

async function installListening(): Promise<void> {
  console.log('5/5 speech-to-text model (about 300 MB)');
  mkdirSync(LISTEN_MODEL_DIR, { recursive: true });
  rmSync(LISTEN_READY_FILE, { force: true });
  for (const [name, hash] of LISTEN_FILES) await download(LISTEN_MODEL + name, join(LISTEN_MODEL_DIR, name), hash);
  await tryOut(ListenHelper.real({ maxRestarts: 0 }), (h) => h.transcribe(silence()));
  writeFileSync(LISTEN_READY_FILE, `${JSON.stringify({ installed: new Date().toISOString() })}\n`);
}

async function main(): Promise<void> {
  if (process.platform !== 'win32' || process.arch !== 'x64') {
    throw new Error('Voice setup only supports 64-bit Windows so far. The game itself runs without it.');
  }
  console.log('Setting up suspect voices and listening in .voice/: a download of about 900 MB, about 1.8 GB on disk.');
  console.log('Delete the .voice folder to remove them.\n');
  const lock = await sha256(LOCK);
  const kept = await keepVoices(READY_FILE, PYTHON, lock, updatePackages);
  if (kept) console.log('1/5 to 4/5: the voices are already installed; no voice files to download.');
  else await installVoices(lock);
  await installListening();
  console.log('\nVoices and listening are ready. Start the game with: npm run dev');
}

main().catch((err: unknown) => {
  console.error(`\nVoice setup did not finish: ${(err as Error).message}\nRun it again to carry on where it stopped.`);
  process.exitCode = 1;
});
