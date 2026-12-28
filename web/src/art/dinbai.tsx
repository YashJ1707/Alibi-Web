// An old Parsi lady: black lace, two rows of pearls, white hair dressed high, chin up.
import { Hand, LAMP } from './parts.tsx';
import type { Figure, Standing } from './parts.tsx';

const LACE = '#25202d';
const THREAD = '#8d84a0';

/** Rows of small scallops with an eyelet in each. */
const lace = (rows: [x: number, y: number, count: number][], step = 14) =>
  rows.flatMap(([x, y, n]) => Array.from({ length: n }, (_, i) => `M${x + i * step} ${y} q${step / 2} ${step * 0.8} ${step} 0 M${x + i * step + step / 2 - 1.5} ${y + 1} h3`)).join(' ');

export const dinbai: Figure = {
  skin: '#deb08c',
  skinDark: '#b57f62',
  head: 'M120 58 C153 58 171 82 171 117 C171 144 167 164 154 181 C144 194 133 202 120 202 C107 202 96 194 86 181 C73 160 69 142 69 117 C69 82 87 58 120 58Z',
  look: { brow: '#8d8488', browWeight: 2.6, browLift: 5, lip: '#a5525a', iris: '#5a4030' },
  back: (
    <g>
      <path d="M66 138 C46 84 74 34 122 30 C172 28 196 84 174 138 L164 160 H76Z" fill="#d8d3d6" />
      <path d="M92 40 C92 14 150 8 154 38 C158 54 90 58 92 40Z" fill="#ece8ea" /><path d="M100 40 Q122 20 148 38 M104 48 Q126 34 150 46" fill="none" stroke="#a49ca6" strokeWidth="2" />
      <path d="M142 22 L160 14 L158 32Z" fill="#5b5168" /><g fill="#fbf4e8"><circle cx="161" cy="13" r="3.4" /><circle cx="162" cy="22" r="3.4" /><circle cx="160" cy="31" r="3.4" /></g>
    </g>
  ),
  body: (
    <g>
      <path d="M36 300 C38 250 58 230 98 215 L120 210 L142 215 C182 230 202 250 204 300Z" fill={LACE} />
      <path d={lace([[60, 246, 9], [50, 262, 10], [44, 278, 11], [46, 292, 11]])} fill="none" stroke={THREAD} strokeWidth="1.5" opacity="0.6" />
      {/* A high net collar, boned so that nobody can slouch in it. */}
      <path d="M97 184 Q120 200 143 184 L145 216 Q120 236 95 216Z" fill="#3a3344" /><path d={lace([[96, 196, 4], [96, 208, 4]], 12)} fill="none" stroke={THREAD} strokeWidth="1.4" /><path d="M97 184 Q120 200 143 184" fill="none" stroke="#b5adc4" strokeWidth="2.6" />
      <path d="M142 216 C182 230 202 250 204 300 L150 300 C160 270 156 240 142 216Z" fill="#17131d" /><path d="M142 216 C156 240 160 270 150 300" fill="none" stroke={THREAD} strokeWidth="5" strokeDasharray="1 5" strokeLinecap="round" />
      <path d="M36 300 C38 256 54 236 84 222 C62 244 54 270 54 300Z" fill={LAMP} opacity="0.2" />
      <g fill="none" strokeLinecap="round">
        <path d="M93 220 Q120 262 147 220" stroke="#8a7f86" strokeWidth="9.5" strokeDasharray="0.1 9.2" /><path d="M93 220 Q120 262 147 220" stroke="#fbf4e8" strokeWidth="7.4" strokeDasharray="0.1 9.2" />
        <path d="M86 223 Q120 298 154 223" stroke="#8a7f86" strokeWidth="10" strokeDasharray="0.1 9.8" /><path d="M86 223 Q120 298 154 223" stroke="#fbf4e8" strokeWidth="7.8" strokeDasharray="0.1 9.8" />
      </g>
    </g>
  ),
  skinDetail: (
    <g fill="none" stroke="#8f5a44" strokeLinecap="round" opacity="0.6">
      <path d="M102 151 Q92 161 94 174 M138 151 Q148 161 146 174 M97 88 Q120 82 143 88 M104 80 Q120 76 136 80" strokeWidth="1.5" />
      <path d="M84 136 Q97 144 110 135 M130 135 Q143 144 156 136 M80 121 l-6 -3 M80 127 l-6 2 M160 121 l6 -3 M160 127 l6 2" strokeWidth="1.3" />
      <path d="M112 163 l1 4 M128 163 l-1 4" strokeWidth="1.3" />
      {/* The underside of a raised chin. */}
      <path d="M96 189 Q120 200 144 189 Q134 202 120 202 Q106 202 96 189Z" fill="#9c6850" stroke="none" />
      {/* Heavy lids, looking down from a height. */}
      <path d="M85 115 Q98 106 111 117 M129 117 Q142 106 155 115" stroke="#a5705a" strokeWidth="2.6" />
      <path d="M78 156 Q84 162 92 160 M162 156 Q156 162 148 160" stroke="#c4756a" strokeWidth="3" opacity="0.6" />
    </g>
  ),
  front: (
    <g>
      {/* Set in waves away from the forehead. */}
      <path d="M68 132 C52 84 80 40 122 40 C166 40 190 86 172 132 C172 108 164 92 150 84 C140 88 128 76 116 78 C102 78 98 90 86 90 C74 100 70 116 68 132Z" fill="#ece8ea" />
      <path d="M72 108 Q76 84 96 80 Q110 70 124 70 Q144 70 154 80 Q166 90 169 108 M76 84 Q92 62 118 60 Q148 58 164 82 M90 58 Q116 44 146 58" fill="none" stroke="#a49ca6" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M74 88 C80 62 98 48 118 46" fill="none" stroke={LAMP} strokeWidth="2.6" opacity="0.55" strokeLinecap="round" />
      <g stroke="#8a7f86" strokeWidth="1"><path d="M69 144 v7 M171 144 v7" /><circle cx="69" cy="142" r="3" fill="#dca63a" /><circle cx="171" cy="142" r="3" fill="#dca63a" /><ellipse cx="69" cy="156" rx="4.6" ry="6" fill="#fbf4e8" /><ellipse cx="171" cy="156" rx="4.6" ry="6" fill="#fbf4e8" /></g>
    </g>
  ),
};

export const dinbaiStanding: Standing = {
  crown: 62,
  sleeves: { y: 160, out: 62, lit: '#332c3d', dark: '#1d1824', trim: THREAD, to: 'wrist' },
  body: (skin, cuffed) => (
    <g>
      <path d="M94 622 q-4 14 8 14 h14 v-14Z M146 622 q4 14 -8 14 h-14 v-14Z" fill="#17131d" />
      <path d="M105 146 Q120 158 135 146 C152 154 170 160 176 178 L164 230 L158 286 C174 330 184 500 188 622 Q154 632 120 627 Q86 632 52 622 C56 500 66 330 82 286 L76 230 L64 178 C70 160 88 154 105 146Z" fill={LACE} />
      <path d="M158 286 C174 330 184 500 188 622 L156 628 C160 500 156 370 142 290 L150 200 L176 178 L164 230Z" fill="#17131d" opacity="0.7" />
      <path d={lace([[80, 190, 6], [84, 210, 5], [86, 230, 5], [82, 320, 5], [78, 350, 6], [76, 380, 6], [74, 410, 7], [70, 440, 7], [68, 470, 7], [66, 500, 8], [64, 530, 8], [62, 560, 8]], 13)} fill="none" stroke={THREAD} strokeWidth="1.4" opacity="0.55" />
      <path d={lace([[54, 596, 10], [56, 607, 10], [54, 617, 10]], 13)} fill="none" stroke="#b5adc4" strokeWidth="1.6" />
      <path d="M83 284 Q120 298 157 284" fill="none" stroke="#5b5168" strokeWidth="7" /><path d="M112 284 h16 v14 h-16Z" fill="none" stroke="#c3c1c9" strokeWidth="3" />
      <path d="M78 330 C70 420 64 520 60 606" fill="none" stroke={LAMP} strokeWidth="4" opacity="0.22" strokeLinecap="round" />
      <path d="M106 130 Q120 140 134 130 L136 148 Q120 162 104 148Z" fill="#3a3344" /><path d="M106 130 Q120 140 134 130" fill="none" stroke="#b5adc4" strokeWidth="2" />
      <g fill="none" stroke="#fbf4e8" strokeLinecap="round"><path d="M102 150 Q120 182 138 150" strokeWidth="4.4" strokeDasharray="0.1 5.4" /><path d="M99 152 Q120 212 141 152" strokeWidth="4.8" strokeDasharray="0.1 5.8" /></g>
      {!cuffed && (
        <g>
          {/* A fan in one hand, an ebony stick under the other. */}
          <path d="M88 160 C70 162 62 174 62 190 C58 226 60 268 64 330 L80 330 C82 280 88 240 96 200Z" fill="#332c3d" /><path d={lace([[63, 230, 2], [62, 250, 2], [62, 270, 2], [63, 290, 2], [64, 326, 2]], 8.5)} fill="none" stroke={THREAD} strokeWidth="1.4" /><Hand x={72} y={330} side={-1} skin={skin} />
          <path d="M71 352 L58 402 L64 408 L70 411 L77 411 L84 407 L90 401Z" fill="#3a3344" stroke={THREAD} strokeWidth="1.4" /><path d="M71 354 L64 407 M71 354 V411 M71 354 L77 410 M71 354 L84 406" stroke={THREAD} strokeWidth="1.2" />
          <path d="M188 330 L193 632" stroke="#120e17" strokeWidth="7" strokeLinecap="round" /><path d="M186 336 L191 620" stroke="#6b6380" strokeWidth="1.6" /><path d="M176 326 Q188 316 200 326" fill="none" stroke="#c3c1c9" strokeWidth="8" strokeLinecap="round" /><path d="M187 336 h4" stroke="#c3c1c9" strokeWidth="8" />
          <path d="M152 160 C170 162 178 174 178 190 C184 226 188 262 194 306 L178 312 C164 276 152 240 144 200Z" fill="#1d1824" /><path d={lace([[160, 236, 2], [166, 256, 2], [170, 276, 2], [176, 300, 2]], 9)} fill="none" stroke={THREAD} strokeWidth="1.4" />
          <path d="M178 308 L194 303 q8 10 5 19 q-9 9 -21 5 q-7 -9 0 -19Z" fill={skin} /><path d="M182 326 v-8 M188 327 v-9 M194 324 v-8" stroke="#8f5a44" strokeWidth="1.2" /><circle cx="188" cy="320" r="2.6" fill="#fbf4e8" />
        </g>
      )}
      <path d="M146 158 C172 162 180 176 176 200 C176 250 172 310 166 360 L144 352 C156 300 158 220 146 158Z" fill="#17131d" opacity="0.6" /><path d="M146 158 C158 220 156 300 144 352 L166 360" fill="none" stroke={THREAD} strokeWidth="4" strokeDasharray="0.5 5" strokeLinecap="round" />
    </g>
  ),
};
