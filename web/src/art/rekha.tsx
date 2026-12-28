// A young schoolteacher in somebody's plain cotton sari: a long plait, no ornaments, and no sleep.
import { Foot, Hand, LAMP, SHADE } from './parts.tsx';
import type { Figure, Standing } from './parts.tsx';

const HAIR = '#1b1316';
const COTTON = { lit: '#6f7fa3', base: '#566588', low: '#38425f', edge: '#d8ccb0' };
const BLOUSE = '#d9cdb8';

export const rekha: Figure = {
  skin: '#bd8059',
  skinDark: '#8d553b',
  head: 'M120 60 C149 60 166 82 166 117 C166 143 157 164 142 182 C134 192 127 198 120 198 C113 198 106 192 98 182 C83 164 74 143 74 117 C74 82 91 60 120 60Z',
  look: { brow: '#20151a', browWeight: 3.6, lip: '#8f4b46', iris: '#2f1c14', lashes: true },
  back: (
    <g>
      <path d="M70 132 C60 82 86 48 120 48 C154 48 180 82 170 132 L172 176 Q160 196 150 192 L90 192 Q74 190 70 170Z" fill={HAIR} />
      {/* Strands that have come out of the plait. */}
      <path d="M72 150 Q64 176 70 198 M168 150 Q178 172 172 194 M76 168 Q70 186 78 204" fill="none" stroke={HAIR} strokeWidth="2.6" strokeLinecap="round" />
    </g>
  ),
  body: (
    <g>
      <path d="M44 300 C46 254 62 232 100 217 L120 213 L140 217 C178 232 194 254 196 300Z" fill={BLOUSE} />
      <path d="M99 202 H141 V214 Q120 240 99 214Z" fill="#8d553b" /><path d="M97 212 Q120 246 143 212" fill="none" stroke="#b9a98f" strokeWidth="5" />
      <path d="M142 216 C176 230 196 252 198 300 L58 300 C94 282 124 252 142 216Z" fill={COTTON.base} />
      <path d="M142 216 C124 252 94 282 58 300 L74 300 C106 284 136 254 152 220Z" fill={COTTON.edge} /><path d="M147 218 C130 252 100 283 66 300" fill="none" stroke="#8c4a44" strokeWidth="1.8" />
      <path d="M164 226 C152 258 126 284 104 300 M178 236 C166 264 148 286 130 300 M189 250 C182 270 170 288 160 300" fill="none" stroke={COTTON.low} strokeWidth="2.2" />
      <path d="M182 236 C194 250 198 270 198 300 L176 300 C184 278 188 256 182 236Z" fill={SHADE} opacity="0.4" />
      <path d="M44 300 C46 258 60 238 88 224 C70 246 62 270 62 300Z" fill={LAMP} opacity="0.3" />
      {/* The plait, brought forward over one shoulder. */}
      <path d="M78 196 Q64 214 70 236 Q62 256 72 274 Q66 290 72 300 L92 300 Q98 284 90 272 Q98 254 90 238 Q98 218 94 200Z" fill={HAIR} /><path d="M72 214 Q84 220 92 212 M70 234 Q80 242 92 234 M70 254 Q80 262 92 254 M72 274 Q82 282 92 274 M82 200 Q76 212 84 222 M80 236 Q74 246 84 254 M80 276 Q76 288 84 296" fill="none" stroke="#5a474b" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  skinDetail: (
    <g fill="none" stroke="#5a2f34" strokeLinecap="round">
      <path d="M86 134 Q98 143 111 134 M129 134 Q142 143 154 134" strokeWidth="2.2" opacity="0.55" /><path d="M87 131 Q98 141 110 131 Q98 147 87 131Z M130 131 Q142 141 153 131 Q142 147 130 131Z" fill="#5a2f34" stroke="none" opacity="0.25" />
    </g>
  ),
  front: (
    <g>
      <path d="M71 134 C62 82 86 49 120 49 C154 49 178 82 169 134 C167 108 156 88 141 78 Q128 71 122 62 Q112 74 99 80 C84 90 73 108 71 134Z" fill={HAIR} />
      <path d="M121 51 V63" stroke="#a5704f" strokeWidth="2" /><path d="M117 60 C100 66 82 82 76 108 M112 70 C98 77 86 88 79 104 M126 60 C142 66 158 82 164 108 M130 70 C144 77 154 88 161 104" fill="none" stroke="#54414a" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M100 79 Q88 96 90 112 M141 78 Q150 92 149 106" fill="none" stroke={HAIR} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M77 88 C85 66 98 56 114 54" fill="none" stroke={LAMP} strokeWidth="2.4" opacity="0.5" strokeLinecap="round" />
    </g>
  ),
};

export const rekhaStanding: Standing = {
  crown: 50,
  sleeves: { y: 148, out: 60, lit: BLOUSE, dark: '#b9a98f', trim: '#a08e74', to: 'elbow' },
  body: (skin, cuffed) => (
    <g>
      <Foot x={108} side={-1} skin={skin} /><Foot x={132} side={1} skin={skin} />
      <path d="M106 136 Q120 150 134 136 C150 143 166 147 171 162 L158 210 L154 270 H86 L82 210 L69 162 C74 147 90 143 106 136Z" fill={BLOUSE} /><path d="M103 137 Q120 160 137 137 L140 144 Q120 170 100 144Z" fill="#b9a98f" />
      <path d="M85 264 Q120 276 155 264 C166 306 168 364 168 402 C169 480 173 560 176 606 Q148 616 120 611 Q92 616 64 606 C67 560 71 480 72 402 C72 364 74 306 85 264Z" fill={COTTON.base} />
      <path d="M150 268 C166 312 168 364 168 402 C169 480 173 560 176 606 L150 612 C152 500 150 384 140 272Z" fill={SHADE} opacity="0.3" />
      <path d="M106 276 Q98 440 95 608 M115 278 Q110 440 108 610 M124 278 Q124 440 122 611 M133 276 Q138 440 138 610 M142 272 Q152 440 154 608" fill="none" stroke={COTTON.low} strokeWidth="2" />
      <path d="M64 592 Q92 602 120 597 Q148 602 176 592 L176 606 Q148 616 120 611 Q92 616 64 606Z" fill={COTTON.edge} /><path d="M65 588 Q92 598 120 593 Q148 598 175 588" fill="none" stroke="#8c4a44" strokeWidth="1.8" />
      <path d="M78 310 C73 390 72 500 68 580" fill="none" stroke={LAMP} strokeWidth="4" opacity="0.26" strokeLinecap="round" />
      <path d="M137 138 C154 143 168 148 171 162 C173 196 167 232 159 260 C138 280 110 288 85 290 L83 266 C112 244 131 194 137 138Z" fill={COTTON.lit} /><path d="M137 138 C131 194 112 244 83 266 L84 278 C120 256 141 202 147 141Z" fill={COTTON.edge} /><path d="M142 140 C136 198 116 248 84 272" fill="none" stroke="#8c4a44" strokeWidth="1.4" />
      <path d="M154 146 C150 204 130 256 98 286 M164 154 C160 208 146 254 120 282" fill="none" stroke={COTTON.low} strokeWidth="1.8" />
      {!cuffed && (
        <g>
          {/* Holding her own elbow, as people do who are cold. */}
          <path d="M153 148 C167 150 175 160 175 174 C179 204 177 230 172 252 L152 250 C151 220 148 200 145 180Z" fill="#c4b69c" /><path d="M172 244 L155 246 C146 262 122 270 98 272 L98 288 C130 290 164 278 172 244Z" fill={skin} />
          <path d="M88 148 C73 150 65 160 65 174 C61 204 63 230 66 254 L87 256 C88 224 91 202 94 180Z" fill={BLOUSE} /><path d="M66 250 L86 252 C84 296 80 330 77 352 L66 351 C66 318 66 284 66 250Z" fill={skin} /><path d="M65 249 L87 251" stroke="#a08e74" strokeWidth="3" /><Hand x={71.5} y={351} side={-1} skin={skin} />
          <path d="M102 270 q-14 -3 -26 0 q-6 3 -1 7 q-4 4 1 7 q-1 5 6 5 q12 2 22 -2Z" fill={skin} /><path d="M78 277 l13 1 M77 284 l13 1" stroke="#6e3524" strokeWidth="1.2" opacity="0.6" />
        </g>
      )}
      <path d="M92 116 Q82 134 86 152 Q80 170 87 188 Q81 206 87 222 L84 244 Q92 250 98 243 L98 222 Q104 206 98 190 Q105 170 99 154 Q104 136 101 122Z" fill={HAIR} /><path d="M85 150 Q93 156 100 150 M86 170 Q94 176 101 170 M85 190 Q93 196 100 190 M86 210 Q93 216 99 210" fill="none" stroke="#5a474b" strokeWidth="1.7" strokeLinecap="round" /><path d="M86 224 h12" stroke="#8c4a44" strokeWidth="4" />
    </g>
  ),
};
