// A constable, in the same 240 x 640 box as the suspects, in today's khaki or the blue of the 1930s.
import { Face } from '../art/Face.tsx';
import { Foot, Hand, LAMP, SHADE } from '../art/parts.tsx';
import { BRASS, BRASS_LIT } from '../scene/bits.tsx';

const SKIN = '#a9704c';
const SKIN_DARK = '#7d4c35';
const HEAD = 'M120 56 C153 56 171 80 171 116 C171 148 166 168 155 182 C145 193 133 200 120 200 C107 200 95 193 85 182 C74 168 69 148 69 116 C69 80 87 56 120 56Z';

/** `reach` holds the arm of whoever is on the left of the drawing. */
export function Officer({ uniform, reach = false }: { uniform: 'modern' | 'period'; reach?: boolean }) {
  const old = uniform === 'period';
  const cloth = old ? '#34486e' : '#b0935f';
  const dark = old ? '#26365a' : '#8d7349';
  const line = old ? '#1b2742' : '#6d5835';
  return (
    <g>
      <ellipse cx="120" cy="635" rx="70" ry="9" fill="#0b0714" opacity="0.45" />
      {old ? (
        <g>
          <Foot x={104} side={-1} skin="#1c191e" /><Foot x={136} side={1} skin="#1c191e" />
          <path d="M92 440 H117 L114 500 H94Z M123 440 H148 L146 500 H126Z" fill={SKIN} /><path d="M93 494 H115 L112 612 H96Z M125 494 H147 L144 612 H128Z" fill="#9a8458" /><path d="M93 516 l21 7 M94 540 l20 7 M94 564 l19 7 M95 588 l17 6 M126 523 l21 -7 M126 547 l20 -7 M127 571 l19 -7 M128 594 l17 -6" stroke="#6f5d38" strokeWidth="2.6" />
          <path d="M82 296 H158 L166 452 H124 L120 380 L116 452 H74Z" fill="#a08a5b" /><path d="M120 380 L124 452 H166 L158 296 H140 Q144 380 138 446Z" fill={SHADE} opacity="0.25" />
        </g>
      ) : (
        <g>
          <path d="M82 290 H158 C160 470 152 550 148 616 H125 L120 430 L115 616 H92 C88 550 80 470 82 290Z" fill={cloth} /><path d="M120 430 L125 616 H148 C152 550 160 470 158 330 H142 C146 470 140 560 136 610Z" fill={SHADE} opacity="0.3" /><path d="M102 340 V606 M138 340 V606" stroke={line} strokeWidth="1.8" opacity="0.7" />
          <path d="M92 612 h23 v18 q-18 9 -34 2 q0 -10 11 -20Z M125 612 h23 q11 10 11 20 q-16 7 -34 -2Z" fill="#4a2a1c" />
        </g>
      )}
      <path d="M104 106 Q120 118 136 106 C160 112 181 116 183 138 L167 192 L163 306 Q120 316 77 306 L73 192 L57 138 C59 116 80 112 104 106Z" fill={cloth} /><path d="M150 110 C172 116 181 120 183 138 L167 192 L163 306 L146 310 C152 240 156 170 150 110Z" fill={SHADE} opacity="0.28" />
      {/* Pockets, buttons, shoulder straps, whistle cord, belt. */}
      <path d="M88 172 h24 v30 h-24Z M128 172 h24 v30 h-24Z" fill={dark} opacity="0.55" /><path d="M86 168 h28 v9 l-14 5 l-14 -5Z M126 168 h28 v9 l-14 5 l-14 -5Z" fill={dark} /><path d="M120 118 V290" stroke={line} strokeWidth="2.2" /><g fill={BRASS_LIT}><circle cx="120" cy="140" r="3" /><circle cx="120" cy="176" r="3" /><circle cx="120" cy="212" r="3" /><circle cx="120" cy="248" r="3" /></g>
      <path d="M102 104 L88 124 L106 132 L120 118 L134 132 L152 124 L138 104 Q120 122 102 104Z" fill={dark} /><path d="M150 122 Q166 160 140 176" fill="none" stroke="#e8dcc0" strokeWidth="3" />
      <path d="M76 284 Q120 296 164 284 V304 Q120 316 76 304Z" fill="#3a2119" /><rect x="107" y="284" width="26" height="25" rx="3" fill={BRASS_LIT} /><rect x="113" y="290" width="14" height="13" rx="2" fill="#8a5f25" />
      {/* The far arm hangs; the near one hangs too, or holds on. */}
      <path d="M156 116 C176 118 187 128 189 146 C195 200 196 258 193 324 L172 326 C171 272 164 224 154 184Z" fill={dark} /><Hand x={182.5} y={325} side={1} skin={SKIN} /><path d="M172 312 L194 310" stroke={line} strokeWidth="4" />
      {reach ? (
        <g>
          <path d="M86 116 C64 118 53 128 50 148 C44 178 40 204 36 226 Q38 246 54 246 L66 236 C76 214 84 196 92 172Z" fill={cloth} /><path d="M54 246 Q36 246 26 232 L6 212 L20 196 L50 220Z" fill={cloth} /><path d="M66 232 Q50 236 38 220" fill="none" stroke={line} strokeWidth="2.2" /><path d="M4 214 L22 194" stroke={line} strokeWidth="5" />
          <path d="M8 214 L20 199 Q12 188 0 184 Q-12 182 -20 188 Q-26 194 -18 197 L-26 200 Q-32 206 -24 209 L-28 214 Q-30 221 -20 221 L-20 226 Q-16 231 -6 226Z" fill={SKIN} stroke={SKIN_DARK} strokeWidth="1.4" /><path d="M-18 197 L-4 200 M-24 209 L-8 210 M-20 221 L-8 218" stroke={SKIN_DARK} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      ) : (
        <g><path d="M84 116 C64 118 53 128 51 146 C45 200 44 258 47 324 L68 326 C69 272 76 224 86 184Z" fill={cloth} /><Hand x={57.5} y={325} side={-1} skin={SKIN} /><path d="M46 310 L68 312" stroke={line} strokeWidth="4" /></g>
      )}
      <path d="M80 122 C66 125 59 134 57 148 C53 172 50 190 48 206" fill="none" stroke={LAMP} strokeWidth="3.4" opacity="0.4" strokeLinecap="round" />
      <path d="M60 128 L88 112 L94 120 L64 138Z M180 128 L152 112 L146 120 L176 138Z" fill={dark} stroke={line} strokeWidth="1.6" />
      <g transform="translate(52.8 -11.4) scale(0.56)">
        <path d="M99 170 V215 Q120 236 141 215 V170Z" fill={SKIN_DARK} />
        <path d="M66 134 C58 86 84 56 120 56 C156 56 182 86 174 134Z" fill="#1d1517" /><ellipse cx="68" cy="132" rx="8" ry="14" fill={SKIN} /><ellipse cx="172" cy="132" rx="8" ry="14" fill={SKIN_DARK} />
        <path d={HEAD} fill={SKIN} /><path d="M150 64 C140 100 164 118 152 150 C144 176 132 188 116 200 C142 200 171 172 171 116 C171 90 164 74 150 64Z" fill={SHADE} opacity="0.2" /><path d="M69 116 C69 148 74 168 88 184 C78 156 76 130 78 98Z" fill={LAMP} opacity="0.25" />
        <Face mood="calm" look={{ brow: '#1d1517', browWeight: 4.6, lip: '#864a40', iris: '#2b1810' }} />
        <path d="M90 170 Q102 154 120 162 Q138 154 150 170 Q136 172 120 168 Q104 172 90 170Z" fill="#1d1517" />
        {/* The cap. Its badge is a plain brass shape, no real force's. */}
        <path d={old ? 'M68 92 C62 40 88 24 120 24 C152 24 178 40 172 92Z' : 'M64 88 Q44 74 52 54 Q76 26 120 26 Q164 26 188 54 Q196 74 176 88Z'} fill={old ? dark : cloth} /><path d="M66 80 Q120 64 174 80 V100 Q120 84 66 100Z" fill={old ? '#e0b34a' : '#4a2a1c'} /><path d="M66 98 Q120 82 174 98 Q170 116 120 109 Q70 116 66 98Z" fill="#17131a" /><path d="M78 101 Q120 90 162 101" fill="none" stroke="#5d5665" strokeWidth="3" /><path d="M108 50 L120 40 L132 50 L128 68 H112Z" fill={BRASS_LIT} stroke={BRASS} strokeWidth="2" />
      </g>
    </g>
  );
}
