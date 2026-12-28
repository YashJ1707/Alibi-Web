// A lorry driver: a very big man in khaki, a thick moustache, a cross on a chain, and grease that no longer washes off.
import { Hand, LAMP, SHADE } from './parts.tsx';
import type { Figure, Standing } from './parts.tsx';

const HAIR = '#19130f';
const KHAKI = { lit: '#b0945f', base: '#927a4c', low: '#5e4d33' };

export const tony: Figure = {
  skin: '#955f43',
  skinDark: '#6a3f2c',
  head: 'M120 54 C156 54 176 77 176 114 C176 140 174 160 164 178 C154 194 138 204 120 204 C102 204 86 194 76 178 C66 160 64 140 64 114 C64 77 84 54 120 54Z',
  look: { brow: '#17100d', browWeight: 6, lip: '#7b4037', iris: '#24160e' },
  back: <path d="M62 142 C52 78 82 40 122 40 C164 40 190 78 178 142Z" fill={HAIR} />,
  body: (
    <g>
      <path d="M4 300 C6 254 28 230 92 212 L120 208 L148 212 C212 230 234 254 236 300Z" fill={KHAKI.base} />
      <path d="M96 204 L120 268 L144 204 Q120 222 96 204Z" fill="#7d4c35" /><path d="M103 238 Q120 252 137 238 L128 262 L120 270 L112 262Z" fill="#e0d8c6" />
      <path d="M99 202 H141 V214 Q120 240 99 214Z" fill="#6a3f2c" /><path d="M96 200 L84 220 L118 276 L122 262Z M144 200 L157 220 L122 276 L120 262Z" fill={KHAKI.lit} stroke={KHAKI.low} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M120 274 V300" stroke={KHAKI.low} strokeWidth="2.6" /><circle cx="128" cy="290" r="3.2" fill="#4a3b2a" />
      <path d="M168 220 C216 236 234 256 236 300 H186 C194 270 188 244 168 220Z" fill={SHADE} opacity="0.4" /><path d="M4 300 C6 258 24 236 70 220 C44 246 30 270 28 300Z" fill={LAMP} opacity="0.3" />
      <path d="M160 254 h38 v40 h-38Z M160 254 h38 v12 h-38Z" fill="none" stroke={KHAKI.low} strokeWidth="2.4" /><path d="M40 262 q14 10 10 38 M62 250 q8 18 2 34 M208 262 q-8 14 -4 34" fill="none" stroke={KHAKI.low} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M46 284 q16 -8 24 4 q-10 10 -24 -4Z M84 288 q8 -4 12 2 q-6 6 -12 -2Z" fill="#2b2320" opacity="0.5" />
      {/* A small steel cross. */}
      <path d="M98 208 Q108 236 120 242 Q132 236 142 208" fill="none" stroke="#c9ced6" strokeWidth="1.8" /><path d="M120 240 V260 M113.5 247 H126.5" stroke="#dfe3ea" strokeWidth="3.6" strokeLinecap="round" />
    </g>
  ),
  skinDetail: (
    <g>
      <path d="M66 134 C72 160 90 154 104 158 Q120 150 136 158 C150 154 168 160 174 134 C174 166 164 180 160 184 C148 198 134 204 120 204 C106 204 92 198 80 184 C72 172 66 158 66 134Z" fill="#231a1c" opacity="0.36" />
      <path d="M82 134 Q97 145 112 134 M128 134 Q143 145 158 134" fill="none" stroke="#4d2630" strokeWidth="2.6" opacity="0.6" strokeLinecap="round" />
      <path d="M104 88 Q120 83 138 89 M113 104 q2 8 0 12 M127 104 q-2 8 0 12" fill="none" stroke="#4d2a1d" strokeWidth="1.6" opacity="0.6" strokeLinecap="round" />
      <path d="M152 88 l10 12" stroke="#c08a70" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
    </g>
  ),
  front: (
    <g>
      {/* Thick hair brushed back with water, and sideburns. */}
      <path d="M64 150 C54 78 80 36 124 36 C166 36 188 78 176 150 L168 146 L166 112 C162 96 154 86 144 80 Q120 68 98 80 C86 88 78 98 74 112 L72 146Z" fill={HAIR} />
      <path d="M96 78 Q92 58 106 44 M112 73 Q110 54 124 41 M130 73 Q134 56 146 46 M146 80 Q154 66 162 60 M82 94 Q76 74 88 58" fill="none" stroke="#574638" strokeWidth="2.2" strokeLinecap="round" /><path d="M70 92 C74 66 90 48 112 43" fill="none" stroke={LAMP} strokeWidth="2.8" opacity="0.5" strokeLinecap="round" />
      <path d="M120 155 C108 151 94 157 87 173 Q95 171 100 169 Q110 168 120 165 Q130 168 140 169 Q145 171 153 173 C146 157 132 151 120 155Z" fill={HAIR} /><path d="M100 163 q8 -5 16 -4 M140 163 q-8 -5 -16 -4" fill="none" stroke="#574638" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  ),
};

export const tonyStanding: Standing = {
  crown: 6,
  sleeves: { y: 104, out: 44, lit: KHAKI.lit, dark: '#6f5c3b', trim: KHAKI.low, to: 'elbow' },
  body: (skin, cuffed) => (
    <g>
      {/* Boots, still wet. */}
      <path d="M84 596 H116 L117 630 Q116 637 104 637 H78 Q70 636 74 626 Q84 618 84 596Z M156 596 H124 L123 630 Q124 637 136 637 H162 Q170 636 166 626 Q156 618 156 596Z" fill="#2a201d" /><path d="M75 630 H117 M123 630 H165" stroke="#8a4a34" strokeWidth="4" /><path d="M90 606 h20 M130 606 h20" stroke="#5a4a42" strokeWidth="2" />
      <path d="M70 318 H170 C172 400 166 500 158 606 H124 L120 380 L116 606 H82 C74 500 68 400 70 318Z" fill="#3a3a48" /><path d="M120 380 L124 606 H158 C166 500 172 400 170 318 H146 Q152 460 140 600Z" fill={SHADE} opacity="0.4" /><path d="M92 340 q12 14 26 10 M148 340 q-12 14 -26 10 M84 470 q14 8 28 0 M128 472 q14 6 28 -2 M86 588 q14 8 30 2 M124 590 q16 6 32 -2" fill="none" stroke="#20202b" strokeWidth="2.2" strokeLinecap="round" /><path d="M76 360 Q76 470 86 580" stroke={LAMP} strokeWidth="4" fill="none" opacity="0.25" strokeLinecap="round" />
      <path d="M102 92 Q120 106 138 92 C162 98 190 102 194 124 L178 172 C176 236 176 290 174 336 Q148 346 120 340 Q92 346 66 336 C64 290 64 236 62 172 L46 124 C50 102 78 98 102 92Z" fill={KHAKI.base} />
      <path d="M160 100 C186 108 192 116 194 124 L178 172 C176 236 176 290 174 336 L146 342 C156 260 150 170 152 120Z" fill={SHADE} opacity="0.32" />
      <path d="M106 94 L120 136 L134 94 Q120 104 106 94Z" fill="#7d4c35" /><path d="M110 116 Q120 124 130 116 L120 138Z" fill="#e0d8c6" /><path d="M106 90 L96 106 L119 142 L121 134Z M134 90 L144 106 L121 142 L120 134Z" fill={KHAKI.lit} stroke={KHAKI.low} strokeWidth="1.2" /><path d="M108 96 Q113 112 120 116 Q127 112 132 96" stroke="#c9ced6" strokeWidth="1.2" fill="none" /><path d="M120 115 V126 M116.5 119 H123.5" stroke="#dfe3ea" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M120 142 V340" stroke={KHAKI.low} strokeWidth="2" /><g fill="#4a3b2a"><circle cx="125" cy="170" r="2.2" /><circle cx="125" cy="214" r="2.2" /><circle cx="125" cy="258" r="2.2" /><circle cx="125" cy="302" r="2.2" /></g><path d="M138 160 h28 v32 h-28Z M138 160 h28 v9 h-28Z M74 160 h28 v32 h-28Z M74 160 h28 v9 h-28Z" fill="none" stroke={KHAKI.low} strokeWidth="1.8" />
      <path d="M74 236 q14 12 26 10 M80 290 q16 -4 24 -18 M160 244 q-14 14 -26 12 M162 306 q-12 -2 -20 -14" fill="none" stroke={KHAKI.low} strokeWidth="1.9" strokeLinecap="round" /><path d="M72 262 q12 -8 20 4 q-8 12 -20 -4Z M146 280 q8 -6 14 2 q-6 8 -14 -2Z" fill="#2b2320" opacity="0.45" />
      {!cuffed && (
        <g>
          <path d="M39 218 L64 222 C62 262 58 300 56 332 L42 331 C38 294 37 254 39 218Z M201 218 L176 222 C178 262 182 300 184 332 L198 331 C202 294 203 254 201 218Z" fill={skin} /><path d="M46 262 q6 12 2 28 M194 262 q-6 12 -2 28" stroke="#6a3f2c" strokeWidth="1.8" fill="none" />
          <path d="M80 104 C58 106 46 118 44 136 C38 168 36 198 36 226 L66 232 C68 204 74 176 82 154Z" fill={KHAKI.lit} /><path d="M160 104 C182 106 194 118 196 136 C202 168 204 198 204 226 L174 232 C172 204 166 176 158 154Z" fill="#6f5c3b" /><path d="M35 214 L67 220 L65 234 L35 228Z M205 214 L173 220 L175 234 L205 228Z" fill={KHAKI.base} stroke={KHAKI.low} strokeWidth="1.6" />
          <g transform="translate(49 332) scale(1.16)"><Hand x={0} y={0} side={-1} skin={skin} /><path d="M-6 32 q5 5 11 0" stroke="#1f1818" strokeWidth="3.5" fill="none" opacity="0.6" /></g><g transform="translate(191 332) scale(1.16)"><Hand x={0} y={0} side={1} skin={skin} /><path d="M-6 32 q5 5 11 0" stroke="#1f1818" strokeWidth="3.5" fill="none" opacity="0.6" /></g>
        </g>
      )}
    </g>
  ),
};
