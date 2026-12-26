// The only recording the server takes: what web/src/record.ts writes.

export const RATE = 16000;
export const MAX_SECONDS = 30;
const HEADER = 44;
export const MAX_AUDIO = HEADER + MAX_SECONDS * RATE * 2;

/** A whole 16 kHz mono 16-bit PCM WAV with a plain header, not empty and no longer than allowed. */
export function isRecording(wav: Buffer): boolean {
  if (wav.length <= HEADER || wav.length > MAX_AUDIO || wav.length % 2) return false;
  const tag = (at: number) => wav.toString('latin1', at, at + 4);
  return tag(0) === 'RIFF' && wav.readUInt32LE(4) === wav.length - 8 && tag(8) === 'WAVE'
    && tag(12) === 'fmt ' && wav.readUInt32LE(16) === 16
    && wav.readUInt16LE(20) === 1 && wav.readUInt16LE(22) === 1
    && wav.readUInt32LE(24) === RATE && wav.readUInt32LE(28) === RATE * 2
    && wav.readUInt16LE(32) === 2 && wav.readUInt16LE(34) === 16
    && tag(36) === 'data' && wav.readUInt32LE(40) === wav.length - HEADER;
}
