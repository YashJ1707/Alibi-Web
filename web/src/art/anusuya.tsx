// The neighbour across the ravine: lean, sixty, white-haired, a checked sari hitched up for work, and eyes that count things.
import { Foot, Hand, LAMP, SHADE } from './parts.tsx';
import type { Figure, Standing } from './parts.tsx';

const HAIR = '#cfc8c4';
const SARI = { lit: '#8d4b52', base: '#6e333d', low: '#431d28', check: '#c79a5c' };
const CHOLI = '#3d3348';

export const anusuya: Figure = {
  skin: '#8c5a40',
  skinDark: '#623b2b',
  head: 'M120 60 C148 60 164 82 164 114 C164 134 158 146 152 160 C146 178 134 200 120 200 C106 200 94 178 88 160 C82 146 76 134 76 114 C76 82 92 60 120 60Z',
  look: { brow: '#a39a96', browWeight: 2.8, lip: '#74403a', iris: '#22150f' },
  back: (
    <g>
      <ellipse cx="164" cy="168" rx="22" ry="20" fill="#a59d9b" /><path d="M150 160 Q166 150 182 164 M148 172 Q166 164 184 176 M156 184 Q168 176 178 184" fill="none" stroke="#efeae4" strokeWidth="2" strokeLinecap="round" />
      <path d="M71 128 C64 82 88 50 121 50 C154 50 176 82 169 128 L164 152 L78 152Z" fill="#a59d9b" />
    </g>
  ),
  body: (
    <g>
      <path d="M50 300 C52 258 68 238 102 222 L120 217 L138 222 C172 238 188 258 190 300Z" fill={CHOLI} /><path d="M100 212 Q120 246 140 212 L146 226 Q120 262 94 226Z" fill="#7a4c36" /><path d="M99 202 H141 V214 Q120 240 99 214Z" fill="#623b2b" /><path d="M106 226 L112 244 M134 226 L128 244" stroke="#4a291d" strokeWidth="2" opacity="0.7" />
      <path d="M140 220 C172 236 190 256 192 300 L62 300 C96 284 124 256 140 220Z" fill={SARI.base} />
      <path d="M156 230 C146 262 122 286 100 300 M170 238 C160 266 144 288 126 300 M182 252 C174 272 164 288 154 300 M128 242 L190 280 M112 262 L176 300 M94 280 L128 300" fill="none" stroke={SARI.check} strokeWidth="1.8" opacity="0.7" />
      <path d="M140 220 C124 256 96 284 62 300 L80 300 C110 286 138 258 152 226Z" fill={SARI.check} /><path d="M145 222 C130 256 102 285 70 300" stroke={SARI.low} strokeWidth="2" fill="none" />
      <path d="M176 240 C188 254 192 272 192 300 H172 C180 278 182 258 176 240Z" fill={SHADE} opacity="0.4" /><path d="M50 300 C52 262 64 244 90 230 C74 250 66 272 66 300Z" fill={LAMP} opacity="0.26" />
      {/* A string of dark beads and one silver coin. */}
      <path d="M99 214 Q106 250 120 256 Q134 250 141 214" fill="none" stroke="#1c1418" strokeWidth="3.4" strokeDasharray="0.5 5" strokeLinecap="round" /><circle cx="120" cy="260" r="6.5" fill="#b9bcc6" stroke="#5c5f6c" strokeWidth="1.8" />
    </g>
  ),
  skinDetail: (
    <g>
      <g fill="none" stroke="#432418" strokeLinecap="round" opacity="0.75">
        <path d="M101 150 Q90 160 94 178 M139 150 Q150 160 146 178" strokeWidth="2" /><path d="M84 134 Q97 142 110 134 M130 134 Q143 142 156 134 M86 139 Q97 147 108 139 M132 139 Q143 147 154 139" strokeWidth="1.5" />
        <path d="M94 88 Q120 80 146 88 M97 95 Q120 88 143 95 M102 102 Q120 97 138 102" strokeWidth="1.5" /><path d="M82 119 l-6 -4 M81 125 h-6 M83 131 l-5 4 M158 119 l6 -4 M159 125 h6 M157 131 l5 4" strokeWidth="1.4" /><path d="M86 156 Q90 168 98 182 M154 156 Q150 168 142 182 M112 160 v6 M128 160 v6" strokeWidth="1.3" />
      </g>
      {/* Old blue tattoo marks: three on the chin, one between the brows. */}
      <g fill="#2f4a5c"><circle cx="120" cy="187" r="2.2" /><circle cx="113" cy="184" r="1.8" /><circle cx="127" cy="184" r="1.8" /><circle cx="120" cy="106" r="2.2" /></g>
    </g>
  ),
  front: (
    <g>
      <path d="M74 126 C66 82 88 52 120 52 C152 52 174 82 166 126 C163 104 152 86 138 77 Q127 71 120 62 Q113 71 102 77 C88 86 77 104 74 126Z" fill={HAIR} />
      <path d="M120 53 V63" stroke="#8f6048" strokeWidth="2.4" /><path d="M116 60 C100 66 84 80 78 104 M112 70 C99 76 88 86 82 100 M124 60 C140 66 156 80 162 104 M128 70 C141 76 152 86 158 100" fill="none" stroke="#8b8283" strokeWidth="1.7" strokeLinecap="round" /><path d="M80 86 C88 66 100 58 114 56" fill="none" stroke={LAMP} strokeWidth="2.4" opacity="0.6" strokeLinecap="round" />
      <circle cx="109" cy="156" r="7.5" fill="none" stroke="#e6b84f" strokeWidth="2.2" /><circle cx="106" cy="162" r="2.6" fill="#c33d34" />
      <g fill="none" stroke="#b9bcc6" strokeWidth="2.4"><circle cx="75" cy="150" r="5" /><circle cx="165" cy="150" r="5" /></g>
    </g>
  ),
};

export const anusuyaStanding: Standing = {
  crown: 78,
  sleeves: { y: 176, out: 68, lit: '#4e4259', dark: '#2d2538', trim: SARI.check, to: 'elbow' },
  body: (skin, cuffed) => (
    <g>
      <Foot x={102} side={-1} skin={skin} /><Foot x={138} side={1} skin={skin} />
      {/* The sari is drawn up between the legs, so her shins are bare. */}
      <path d="M94 500 H112 L109 606 H96Z M128 500 H146 L144 606 H131Z" fill={skin} /><path d="M138 500 h8 l-2 106 h-6Z" fill="#623b2b" opacity="0.7" /><path d="M95 592 h15 M130 592 h15" stroke="#b9bcc6" strokeWidth="4" /><path d="M96 560 l12 10 M132 548 l10 14" stroke="#a8482c" strokeWidth="4" opacity="0.7" strokeLinecap="round" />
      <path d="M107 164 Q120 178 133 164 C146 171 160 175 164 190 L153 232 L151 290 H89 L87 232 L76 190 C80 175 94 171 107 164Z" fill={CHOLI} /><path d="M106 162 Q120 196 134 162 L138 172 Q120 206 102 172Z" fill="#7a4c36" />
      <path d="M88 284 Q120 296 152 284 C168 330 170 380 166 430 Q164 480 150 520 Q134 528 126 516 L120 440 L114 516 Q106 528 90 520 Q76 480 74 430 C70 380 72 330 88 284Z" fill={SARI.base} />
      <path d="M96 290 Q82 400 98 520 M108 292 Q100 400 110 510 M132 292 Q140 400 130 510 M144 290 Q158 400 142 520 M78 340 Q120 356 162 340 M73 390 Q120 410 167 390 M74 440 Q96 452 116 440 M124 440 Q146 452 165 440 M82 486 Q98 494 113 486 M127 486 Q142 494 158 486" fill="none" stroke={SARI.check} strokeWidth="1.7" opacity="0.65" />
      <path d="M120 300 L114 516 M120 300 L126 516" stroke={SARI.low} strokeWidth="2.6" fill="none" /><path d="M84 510 Q98 526 114 512 M126 512 Q142 526 156 510" stroke={SARI.check} strokeWidth="5" fill="none" /><path d="M150 290 C168 330 170 380 166 430 Q164 480 150 520 L138 522 C152 440 152 360 140 292Z" fill={SHADE} opacity="0.3" />
      <path d="M134 164 C148 170 161 175 164 190 C166 222 160 254 153 280 C134 298 110 306 88 308 L86 284 C112 264 129 218 134 164Z" fill={SARI.lit} /><path d="M134 164 C129 218 112 264 86 284 L87 296 C119 276 137 224 143 167Z" fill={SARI.check} /><path d="M150 172 C146 226 128 274 98 304 M159 180 C156 230 142 272 118 300 M122 224 L162 236 M108 256 L156 270" fill="none" stroke={SARI.check} strokeWidth="1.5" opacity="0.7" />
      <path d="M106 160 Q110 196 120 202 Q130 196 134 160" fill="none" stroke="#1c1418" strokeWidth="2.2" strokeDasharray="0.5 3.6" strokeLinecap="round" /><circle cx="120" cy="205" r="4" fill="#b9bcc6" stroke="#5c5f6c" />
      {!cuffed && (
        <g>
          {/* One fist on her hip. */}
          <path d="M91 176 C78 178 71 188 71 200 C66 216 60 232 55 246 L73 256 C82 240 90 224 97 206Z" fill="#4e4259" /><path d="M56 242 L73 252 C74 268 80 278 92 284 L86 300 C66 294 54 270 56 242Z" fill={skin} /><path d="M86 282 q12 -4 18 4 q4 12 -6 16 q-12 2 -18 -6Z" fill={skin} /><path d="M94 286 q6 6 4 14" stroke="#4a291d" strokeWidth="1.4" fill="none" /><path d="M54 245 L74 256" stroke={SARI.check} strokeWidth="3.4" /><path d="M70 288 l10 -14 M75 292 l9 -13" stroke="#b9bcc6" strokeWidth="3" />
          <path d="M149 176 C162 178 169 188 169 200 C173 226 172 250 168 272 L149 270 C148 244 146 224 143 206Z" fill="#2d2538" /><path d="M168 268 L151 267 C153 304 157 336 159 360 L169 359 C171 328 170 296 168 268Z" fill={skin} /><path d="M169 268 L149 266" stroke={SARI.check} strokeWidth="3.4" /><path d="M158 346 h12 M158 352 h12" stroke="#b9bcc6" strokeWidth="3" /><Hand x={164} y={359} side={1} skin={skin} />
        </g>
      )}
    </g>
  ),
};
