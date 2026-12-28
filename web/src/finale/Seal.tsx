// The mark that ends a case: a pressed seal with a band across it.
import { BRASS, BRASS_LIT, range } from '../scene/bits.tsx';

export function Seal({ over, word, wax = 'red' }: { over: string[]; word: string; wax?: 'red' | 'grey' }) {
  const c = wax === 'red' ? { deep: '#5f1712', mid: '#97291f', lit: '#cf5b48' } : { deep: '#262b3a', mid: '#4a5268', lit: '#8089a3' };
  const band = wax === 'red' ? { fill: BRASS_LIT, edge: BRASS, ink: '#2a1a08' } : { fill: '#cbc7bd', edge: '#8f8b86', ink: '#22242e' };
  const edge = range(22).map((i) => {
    const r = 156 + [0, 9, 3, 12, -2, 7][i % 6]!;
    const a = (i / 22) * Math.PI * 2;
    return [r * Math.cos(a), r * Math.sin(a)] as const;
  });
  const mid = (i: number) => [(edge[i % 22]![0] + edge[(i + 1) % 22]![0]) / 2, (edge[i % 22]![1] + edge[(i + 1) % 22]![1]) / 2].map((n) => n.toFixed(1)).join(' ');
  const blob = `M${mid(21)} ${range(22).map((i) => `Q${edge[i]![0].toFixed(1)} ${edge[i]![1].toFixed(1)} ${mid(i)}`).join(' ')}Z`;
  return (
    <g>
      <path d={blob} fill="#0b0714" opacity="0.4" transform="translate(8 12)" />
      <path d={blob} fill={c.mid} /><path d={blob} fill="none" stroke={c.deep} strokeWidth="6" /><path d="M-134 -62 Q-104 -128 -30 -146" fill="none" stroke={c.lit} strokeWidth="9" strokeLinecap="round" opacity="0.8" />
      <circle r="130" fill="none" stroke={c.deep} strokeWidth="5" /><circle r="130" fill="none" stroke={c.lit} strokeWidth="2" cx="-1.5" cy="-1.5" /><circle r="118" fill={c.deep} opacity="0.35" />
      {over.map((line, i) => <text key={line} y={(over.length > 1 ? -52 : -34) + i * 45} fontSize="44" fontWeight="700" letterSpacing="5" textAnchor="middle" fill="#f8e6cd">{line}</text>)}
      <path d="M-104 78 Q0 96 104 78" fill="none" stroke={c.lit} strokeWidth="3" opacity="0.7" /><path d="M0 92 l6 11 l12 2 l-9 8 l2 12 l-11 -6 l-11 6 l2 -12 l-9 -8 l12 -2Z" fill={c.lit} opacity="0.8" />
      <path d="M-178 14 H178 L166 41 L178 68 H-178 L-166 41Z" fill={band.fill} stroke={band.edge} strokeWidth="4" /><path d="M-158 20 H158 M-158 62 H158" stroke={band.edge} strokeWidth="2" />
      <text y="55" fontSize="41" fontWeight="700" textAnchor="middle" textLength="276" lengthAdjust="spacing" fill={band.ink}>{word}</text>
    </g>
  );
}
