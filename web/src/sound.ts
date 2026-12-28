// Tiny synthesised sounds. Nothing plays before the player has touched the page, and a browser
// without WebAudio is simply silent. `blip` stands in for a voice.
const KEY = 'alibi.muted';

export interface Sound {
  muted: () => boolean;
  setMuted: (muted: boolean) => void;
  /** Told of every change; returns how to stop being told. */
  watch: (changed: () => void) => () => void;
  /** Call from a user gesture. */
  unlock: () => void;
  footsteps: () => void;
  paper: () => void;
  sting: () => void;
  /** Under the confession's stamp. */
  chord: () => void;
  /** Low and long, for a death and for the reveal. */
  toll: () => void;
  // The closing scene's, by the names it asks for them.
  signature: () => void;
  stamp: () => void;
  camera: () => void;
  door: () => void;
  seal: () => void;
  blip: (suspectId: string) => void;
  /** The change from one shot of an opening to the next. */
  cut: () => void;
  /** The weather behind the menu and the openings, one at a time. null fades it away. `level` is how loud, of 1. */
  ambience: (kind: Ambience | null, level?: number) => void;
  /** The page has gone out of sight, or come back. */
  hidden: (away: boolean) => void;
}

export type Ambience = 'rain' | 'night';

const FADE = 0.8;
const PEAK: Record<Ambience, number> = { rain: 0.035, night: 0.03 };

const PITCH: Record<string, number> = { meera: 330, kusum: 270, anand: 150, rohit: 190 };

export function createSound(store: () => Pick<Storage, 'getItem' | 'setItem'> = () => localStorage): Sound {
  let muted = false;
  try {
    muted = store().getItem(KEY) === '1';
  } catch {
    // Blocked storage: the choice just does not last.
  }
  let ctx: AudioContext | null = null;
  let lastBlip = 0;
  const watchers = new Set<() => void>();
  let wanted: { kind: Ambience; level: number } | null = null;
  let playing: { kind: Ambience; level: number; volume: GainNode; sources: (AudioBufferSourceNode | OscillatorNode)[] } | null = null;
  let away = false;

  function ramp(volume: GainNode, to: number) {
    const now = ctx!.currentTime;
    const from = Math.max(volume.gain.value || 0, 0.0001);
    volume.gain.cancelScheduledValues?.(now);
    volume.gain.setValueAtTime(from, now);
    volume.gain.exponentialRampToValueAtTime(to, now + FADE);
  }

  /** Looped noise through two filters: all of the rain, and the air of the night. */
  function noise(low: number, high: number, gain: number, into: GainNode): AudioBufferSourceNode {
    const buffer = ctx!.createBuffer(1, Math.ceil(ctx!.sampleRate * 2), ctx!.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = ctx!.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const volume = ctx!.createGain();
    volume.gain.setValueAtTime(gain, ctx!.currentTime);
    let last: AudioNode = source;
    for (const [type, freq] of [['highpass', low], ['lowpass', high]] as const) {
      if (!freq) continue;
      const filter = ctx!.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = freq;
      last = last.connect(filter);
    }
    last.connect(volume).connect(into);
    source.start();
    return source;
  }

  function start(kind: Ambience, level: number) {
    const volume = ctx!.createGain();
    volume.connect(ctx!.destination);
    ramp(volume, PEAK[kind] * level);
    const sources: (AudioBufferSourceNode | OscillatorNode)[] = [];
    if (kind === 'rain') sources.push(noise(500, 4000, 1, volume));
    else {
      sources.push(noise(0, 260, 0.6, volume));
      // Two low notes a little apart, so that they beat slowly against each other.
      for (const freq of [98, 98.7]) {
        const osc = ctx!.createOscillator();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        osc.connect(volume);
        osc.start();
        sources.push(osc);
      }
    }
    playing = { kind, level, volume, sources };
  }

  /** Makes what is heard match what is wanted. */
  function sync() {
    if (!ctx) return;
    const target = muted || away ? null : wanted;
    try {
      if (playing && playing.kind !== target?.kind) {
        const old = playing;
        playing = null;
        ramp(old.volume, 0.0001);
        for (const source of old.sources) source.stop(ctx.currentTime + FADE);
      }
      if (!target) return;
      if (!playing) start(target.kind, target.level);
      else if (playing.level !== target.level) {
        playing.level = target.level;
        ramp(playing.volume, PEAK[target.kind] * target.level);
      }
    } catch {
      // Sound is never worth an error.
    }
  }

  /** A short note, or a burst of filtered noise when `noise` is set. */
  function hit(at: number, length: number, gain: number, freq: number, type: OscillatorType | 'noise') {
    if (!ctx || muted) return;
    try {
      const start = ctx.currentTime + at;
      const volume = ctx.createGain();
      volume.gain.setValueAtTime(0.0001, start);
      volume.gain.exponentialRampToValueAtTime(gain, start + 0.008);
      volume.gain.exponentialRampToValueAtTime(0.0001, start + length);
      volume.connect(ctx.destination);
      if (type === 'noise') {
        const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = freq;
        source.connect(filter).connect(volume);
        source.start(start);
      } else {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.value = freq;
        osc.connect(volume);
        osc.start(start);
        osc.stop(start + length);
      }
    } catch {
      // Sound is never worth an error.
    }
  }

  return {
    muted: () => muted,
    setMuted(value) {
      muted = value;
      try {
        store().setItem(KEY, value ? '1' : '0');
      } catch {
        // As above.
      }
      sync();
      for (const changed of [...watchers]) changed();
    },
    watch(changed) {
      watchers.add(changed);
      return () => void watchers.delete(changed);
    },
    unlock() {
      try {
        ctx ??= new AudioContext();
        if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
      } catch {
        ctx = null;
      }
      sync();
    },
    ambience(kind, level = 1) {
      wanted = kind && { kind, level };
      sync();
    },
    hidden(value) {
      away = value;
      sync();
    },
    cut() {
      hit(0, 0.5, 0.09, 65, 'sine');
      hit(0, 0.14, 0.05, 240, 'noise');
    },
    footsteps() {
      [0, 0.22, 0.44].forEach((at, i) => hit(at, 0.09, 0.14, i % 2 ? 420 : 320, 'noise'));
    },
    paper() {
      hit(0, 0.18, 0.08, 3500, 'noise');
      hit(0.12, 0.5, 0.07, 660, 'sine');
      hit(0.24, 0.6, 0.06, 990, 'sine');
    },
    sting() {
      hit(0, 0.55, 0.09, 110, 'sawtooth');
      hit(0, 0.55, 0.06, 116.5, 'sawtooth');
      hit(0, 0.15, 0.18, 900, 'noise');
    },
    chord() {
      // Low and minor, and slow to die away.
      for (const [freq, gain] of [[73.4, 0.12], [110, 0.08], [174.6, 0.05]] as const) hit(0, 1.8, gain, freq, 'triangle');
      hit(0, 0.2, 0.14, 500, 'noise');
    },
    toll() {
      for (const [freq, gain] of [[55, 0.18], [58.3, 0.08], [110, 0.05]] as const) hit(0, 2.4, gain, freq, 'sine');
      hit(0, 0.3, 0.07, 240, 'noise');
    },
    signature() {
      [0, 0.13, 0.24, 0.4].forEach((at) => hit(at, 0.1, 0.035, 2600, 'noise'));
    },
    stamp() {
      hit(0, 0.12, 0.18, 700, 'noise');
      hit(0, 0.25, 0.12, 85, 'sine');
    },
    camera() {
      hit(0, 0.035, 0.09, 6000, 'noise');
      hit(0.06, 0.05, 0.06, 3000, 'noise');
    },
    door() {
      hit(0, 0.16, 0.16, 380, 'noise');
      hit(0.01, 0.2, 0.1, 62, 'sine');
    },
    seal() {
      hit(0, 0.45, 0.16, 70, 'sine');
      hit(0, 0.09, 0.15, 1100, 'noise');
    },
    blip(suspectId) {
      if (!ctx || Date.now() - lastBlip < 90) return;
      lastBlip = Date.now();
      hit(0, 0.07, 0.035, (PITCH[suspectId] ?? 220) * (0.94 + Math.random() * 0.12), 'triangle');
    },
  };
}
