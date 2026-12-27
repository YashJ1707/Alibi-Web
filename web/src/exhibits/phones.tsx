import type { Exhibit } from '../../../engine/types.ts';
import { range } from '../scene/bits.tsx';
import type { ExhibitArt } from './art.ts';
import { Table, Under } from './cloth.tsx';
import type { Block } from './words.ts';

const BODY = 'M206 24 Q206 -14 246 -14 H574 Q614 -14 614 24 V640 H206Z';

/** A phone lying face up, nearer than the edge of the picture. Its screen is 380 wide, from x = 220. */
function Phone({ id, bar }: { id: string; bar: string }) {
  return (
    <g>
      <Table id={id} />
      <Under d={BODY} dx={16} dy={10} />
      <path d={BODY} fill="#14141d" />
      <path d="M207 600 V24 Q207 -13 246 -13" fill="none" stroke="#ffc46b" strokeWidth="2.5" opacity="0.6" />
      <path d="M614 130 h6 v62 h-6Z M614 212 h6 v104 h-6Z" fill="#2c2c3a" />
      <path d="M220 22 Q220 0 242 0 H578 Q600 0 600 22 V600 H220Z" fill="#f4f2f8" />
      <path d="M220 22 Q220 0 242 0 H578 Q600 0 600 22 V126 H220Z" fill={bar} />
      <circle cx="410" cy="18" r="7" fill="#14141d" />
      {/* Signal, wifi and battery. */}
      <path d="M500 26 v-5 h4 v5Z M507 26 v-9 h4 v9Z M514 26 v-13 h4 v13Z M521 26 v-17 h4 v17Z" fill="#fff" />
      <path d="M536 15 q9 -8 18 0 M540 20 q5 -4 10 0" fill="none" stroke="#fff" strokeWidth="3" />
      <path d="M563 11 h22 v13 h-22Z M586 15 h3 v5 h-3Z" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M566 14 h7 v7 h-7Z" fill="#fff" />
      <path d="M258 66 l-14 14 l14 14 M245 80 h26" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

const heading = (title: string | undefined, fill = '#ffffff'): Block[] =>
  (title ? [{ text: [title], x: 286, y: 60, w: 300, h: 60, size: 32, min: 24, lead: 1.05, font: 'sans', fill, bold: true }] : []);

/** The rows of a list share the screen between them. */
const rows = (lines: string[]) => {
  const h = Math.min(146, 440 / Math.max(1, lines.length));
  return lines.map((line, i) => ({ line, y: 142 + i * h, h }));
};

/** "Rs 500 to Someone, 9:15 pm", with or without a place after it. */
const PAID = /^((?:Rs\.?|₹)\s?[\d,.]*\d)\s+(?:paid\s+)?to\s+(.+?),\s*(\d{1,2}[:.]\d{2}\s?[ap]\.?m\.?)(?:,\s*(.+))?$/i;

export const phoneUpi: ExhibitArt = {
  paint: (id, { lines = [] }: Exhibit) => (
    <g>
      <Phone id={id} bar="#4b2f86" />
      {rows(lines).map(({ y, h }, i) => {
        const r = Math.min(24, h * 0.3);
        return (
          <g key={i}>
            <path d={`M228 ${y} h364 v${h - 10} h-364Z`} fill="#dcd8e6" transform="translate(0 3)" />
            <path d={`M228 ${y} h364 v${h - 10} h-364Z`} fill="#ffffff" />
            {/* Money going out: an arrow, and a tick for paid. */}
            <circle cx="262" cy={y + h * 0.36} r={r} fill={['#d9633a', '#2f6f8f', '#8a5aa8'][i % 3]} />
            <path d={`M${262 - r * 0.38} ${y + h * 0.36 + r * 0.38} l${r * 0.76} ${-r * 0.76} m${-r * 0.62} 0 h${r * 0.62} v${r * 0.62}`} fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="262" cy={y + h * 0.75} r={r * 0.46} fill="#2e8b57" />
            <path d={`M${262 - r * 0.2} ${y + h * 0.75} l${r * 0.16} ${r * 0.16} l${r * 0.28} ${-r * 0.32}`} fill="none" stroke="#fff" strokeWidth="2.6" />
          </g>
        );
      })}
      {lines.length < 3 && range(3 - lines.length).map((i) => (
        <g key={i} opacity={0.5 - i * 0.15}>
          <path d={`M228 ${142 + (lines.length + i) * 146} h364 v136 h-364Z`} fill="#fff" />
          <circle cx="262" cy={194 + (lines.length + i) * 146} r="24" fill="#c9c4d6" />
          <path d={`M302 ${182 + (lines.length + i) * 146} h150 M302 ${212 + (lines.length + i) * 146} h90 M520 ${182 + (lines.length + i) * 146} h56`} stroke="#c9c4d6" strokeWidth="12" />
        </g>
      ))}
    </g>
  ),
  write: ({ title, lines = [] }) => [
    ...heading(title),
    ...rows(lines).flatMap(({ line, y, h }): Block[] => {
      const paid = PAID.exec(line);
      if (!paid || h < 120) return [{ text: [line], x: 302, y: y + 8, w: 280, h: h - 22, size: 28, min: 24, lead: 1.15, font: 'sans', fill: '#211c30' }];
      const [, sum, name, when, place] = paid as unknown as [string, string, string, string, string?];
      const who = place ? `${name}, ${place}` : name;
      return [
        { text: [who], from: [line], x: 302, y: y + 6, w: 282, h: h - 58, size: 28, min: 24, lead: 1.12, font: 'sans', fill: '#211c30', bold: true },
        { text: [when], from: [line], x: 302, y: y + h - 50, w: 120, h: 34, size: 26, min: 22, font: 'sans', fill: '#5c566e' },
        { text: [sum], from: [line], x: 426, y: y + h - 52, w: 156, h: 38, size: 30, min: 22, font: 'sans', fill: '#211c30', bold: true, align: 'end' },
      ];
    }),
  ],
};

export const plainPhone: ExhibitArt = {
  paint: (id, { lines = [] }) => (
    <g>
      <Phone id={id} bar="#285a63" />
      <path d="M220 126 H600 V600 H220Z" fill="#e8e2d6" />
      {(lines.length ? rows(lines) : rows(['', '', ''])).map(({ y, h }, i) => (
        <path key={i} d={`M${234 + (i % 2) * 24} ${y} h328 v${h - 14} h-328Z`} fill={i % 2 ? '#d5e6df' : '#ffffff'} stroke="#cfc6b4" strokeLinejoin="round" />
      ))}
    </g>
  ),
  write: ({ title, lines = [] }) => [
    ...heading(title),
    ...rows(lines).map(({ line, y, h }, i): Block => ({ text: [line], x: 248 + (i % 2) * 24, y: y + 8, w: 302, h: h - 26, size: 28, min: 24, lead: 1.15, font: 'sans', fill: '#211c30' })),
  ],
};
