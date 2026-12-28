// The branch postman: pressed khaki, a peaked cap, round spectacles, a white moustache, and a bag that never comes off.
import { Foot, Hand, LAMP, SHADE } from './parts.tsx';
import type { Figure, Standing } from './parts.tsx';

const HAIR = '#b8b2b0';
const CLOTH = { lit: '#8a7560', base: '#6c594a', low: '#43362f' };
const CANVAS = '#c0a878';

export const dattaram: Figure = {
  skin: '#a56e4c',
  skinDark: '#774932',
  head: 'M120 58 C150 58 167 82 167 116 C167 144 162 162 150 178 C141 191 131 199 120 199 C109 199 99 191 90 178 C78 162 73 144 73 116 C73 82 90 58 120 58Z',
  look: { brow: '#8d8583', browWeight: 3.4, lip: '#7f453c', iris: '#2c1b12' },
  back: <path d="M71 146 C62 96 84 60 120 60 C156 60 178 96 169 146Z" fill="#8b8482" />,
  body: (
    <g>
      <path d="M38 300 C40 254 58 233 98 217 L120 212 L142 217 C182 233 200 254 202 300Z" fill={CLOTH.base} />
      <path d="M99 206 Q120 226 141 206 L120 236Z" fill="#7d4e37" /><path d="M99 202 H141 V214 Q120 240 99 214Z" fill="#774932" /><path d="M99 202 L90 222 L119 244 L121 232Z M141 202 L150 222 L121 244 L120 232Z" fill={CLOTH.lit} stroke={CLOTH.low} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M120 242 V300" stroke={CLOTH.low} strokeWidth="2.4" /><g fill="#d6ae5c"><circle cx="126" cy="256" r="3.2" /><circle cx="126" cy="280" r="3.2" /></g><path d="M146 252 h34 v32 h-34Z M146 252 h34 v10 h-34Z" fill="none" stroke={CLOTH.low} strokeWidth="2.2" />
      <path d="M46 246 L76 230 L82 240 L50 258Z M194 246 L164 230 L158 240 L190 258Z" fill={CLOTH.low} /><path d="M180 234 C198 250 202 272 202 300 H176 C186 276 188 254 180 234Z" fill={SHADE} opacity="0.4" /><path d="M38 300 C40 258 54 240 82 226 C64 248 56 272 56 300Z" fill={LAMP} opacity="0.28" />
      {/* The strap of the bag. */}
      <path d="M150 220 L168 227 C150 256 118 284 92 300 H62 C98 280 132 252 150 220Z" fill={CANVAS} /><path d="M154 222 C136 254 104 282 72 300 M163 226 C146 256 112 284 84 300" stroke="#7d6844" strokeWidth="1.6" strokeDasharray="4 3" fill="none" />
    </g>
  ),
  skinDetail: (
    <g fill="none" stroke="#5a3122" strokeLinecap="round" opacity="0.65">
      <path d="M101 150 Q90 160 93 176 M139 150 Q150 160 147 176" strokeWidth="1.8" /><path d="M86 137 Q98 144 110 137 M130 137 Q142 144 154 137 M81 120 l-6 -3 M81 127 h-6 M159 120 l6 -3 M159 127 h6" strokeWidth="1.4" /><path d="M106 190 Q120 195 134 190" strokeWidth="1.3" />
    </g>
  ),
  front: (
    <g>
      {/* Short grey sides below the cap. */}
      <path d="M71 140 C66 118 68 100 74 90 L86 92 C80 106 78 122 76 142Z M169 140 C174 118 172 100 166 90 L154 92 C160 106 162 122 164 142Z" fill={HAIR} />
      <path d="M66 92 C56 66 70 34 120 32 C170 34 184 66 174 92 Q120 76 66 92Z" fill={CLOTH.base} /><path d="M66 92 C58 66 72 38 112 33 C88 46 80 66 80 87Z" fill={LAMP} opacity="0.26" /><path d="M150 40 C178 52 180 74 174 92 Q160 87 146 85 Q160 64 150 40Z" fill={SHADE} opacity="0.34" />
      <path d="M66 78 Q120 62 174 78 L174 93 Q120 77 66 93Z" fill="#7c2a28" /><path d="M66 80 Q120 64 174 80" stroke="#d6ae5c" strokeWidth="1.8" fill="none" /><path d="M66 91 Q120 74 174 91 Q168 106 146 101 Q120 95 94 101 Q72 106 66 91Z" fill="#231a1c" /><path d="M80 92 Q120 82 156 91" stroke="#75686a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M111 62 h18 v13 q-9 6 -18 0Z" fill="#d6ae5c" stroke="#7a5a20" strokeWidth="1.6" /><path d="M114 66 l6 5 l6 -5" stroke="#7a5a20" strokeWidth="1.8" fill="none" />
      <g fill="#dfe8f2" fillOpacity="0.13" stroke="#2c262b" strokeWidth="2.8"><circle cx="98" cy="126" r="17.5" /><circle cx="142" cy="126" r="17.5" /></g><path d="M115.5 124 Q120 119 124.5 124 M80.5 124 L72 120 M159.5 124 L168 120" stroke="#2c262b" strokeWidth="2.8" fill="none" /><path d="M88 117 l7 -5 M132 117 l7 -5" stroke="#fff" strokeWidth="2.4" opacity="0.6" strokeLinecap="round" />
      <path d="M120 156 C110 153 98 157 91 167 Q100 169 107 167 Q114 167 120 163 Q126 167 133 167 Q140 169 149 167 C142 157 130 153 120 156Z" fill="#d8d3ce" /><path d="M100 164 q8 -5 15 -4 M140 164 q-8 -5 -15 -4" fill="none" stroke="#8f8886" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  ),
};

export const dattaramStanding: Standing = {
  crown: 38,
  sleeves: { y: 136, out: 58, lit: CLOTH.lit, dark: '#54453a', trim: CLOTH.low, to: 'wrist' },
  body: (skin, cuffed) => (
    <g>
      {/* Khaki shorts to the knee, bare shins, sandals. */}
      <Foot x={104} side={-1} skin={skin} /><Foot x={136} side={1} skin={skin} /><path d="M94 500 H115 L111 606 H97Z M125 500 H146 L143 606 H129Z" fill={skin} /><path d="M137 500 h9 l-3 106 h-7Z" fill="#774932" opacity="0.7" /><path d="M91 622 L114 616 M92 632 H116 M149 622 L126 616 M148 632 H124" stroke="#3b2419" strokeWidth="5" strokeLinecap="round" />
      <path d="M82 330 H158 L164 506 L125 510 L120 410 L115 510 L76 506Z" fill="#5a4a3e" /><path d="M120 410 L125 510 L164 506 L158 330 H142 Q146 430 140 506Z" fill={SHADE} opacity="0.35" /><path d="M98 340 L94 506 M142 340 L146 506" stroke={CLOTH.low} strokeWidth="2" /><path d="M77 494 H114 M126 494 H163" stroke={CLOTH.low} strokeWidth="2" />
      <path d="M105 122 Q120 136 135 122 C152 129 172 133 177 150 L164 198 L164 344 Q120 356 76 344 L76 198 L63 150 C68 133 88 129 105 122Z" fill={CLOTH.base} /><path d="M154 132 C170 138 176 142 177 150 L164 198 L164 344 L142 349 C150 270 148 200 150 150Z" fill={SHADE} opacity="0.32" />
      <path d="M106 120 Q120 134 134 120 L120 148Z" fill="#7d4e37" /><path d="M106 118 L99 132 L119 152 L121 142Z M134 118 L141 132 L121 152 L120 142Z" fill={CLOTH.lit} stroke={CLOTH.low} strokeWidth="1.2" /><path d="M120 152 V346" stroke={CLOTH.low} strokeWidth="1.8" /><g fill="#d6ae5c"><circle cx="124" cy="170" r="2.3" /><circle cx="124" cy="206" r="2.3" /><circle cx="124" cy="242" r="2.3" /><circle cx="124" cy="322" r="2.3" /></g><path d="M132 176 h24 v26 h-24Z M132 176 h24 v8 h-24Z" fill="none" stroke={CLOTH.low} strokeWidth="1.7" />
      <path d="M76 272 Q120 284 164 272 V288 Q120 300 76 288Z" fill="#33231c" /><path d="M112 278 h16 v14 h-16Z" fill="none" stroke="#d6ae5c" strokeWidth="3" />
      {!cuffed && (
        <g>
          <path d="M87 136 C71 138 62 149 61 164 C57 212 57 266 58 316 L79 318 C80 272 85 222 93 180Z" fill={CLOTH.lit} /><path d="M58 306 L79 308" stroke={CLOTH.low} strokeWidth="4" /><path d="M62 316 h13 v12 h-13Z" fill={skin} /><path d="M61 322 q7 4 15 1" stroke="#a3463c" strokeWidth="2.6" fill="none" /><Hand x={68.5} y={326} side={-1} skin={skin} />
          <path d="M153 136 C169 138 178 149 179 164 C183 196 184 232 182 262 L160 262 C158 230 153 206 147 180Z" fill="#54453a" />
          {/* The bag, held closed. */}
          <path d="M138 126 L150 131 C136 190 112 250 92 292 L78 288 C104 238 126 182 138 126Z" fill={CANVAS} transform="translate(240 0) scale(-1 1)" /><path d="M140 282 H206 L212 372 Q176 386 136 372Z" fill={CANVAS} stroke="#7d6844" strokeWidth="2" /><path d="M138 280 H208 L204 326 Q174 338 142 326Z" fill="#d4be90" stroke="#7d6844" strokeWidth="2" /><path d="M156 326 v18 M190 326 v18" stroke="#6a4029" strokeWidth="5" /><path d="M152 338 h8 v8 h-8Z M186 338 h8 v8 h-8Z" fill="none" stroke="#d6ae5c" strokeWidth="2" /><path d="M164 298 h20 v13 h-20Z" fill="#a3322c" />
          <path d="M182 254 L161 256 C162 276 166 290 172 300 L186 296 C186 282 184 268 182 254Z" fill="#54453a" /><path d="M170 298 q8 -6 16 0 q6 12 0 24 q-8 6 -14 0 q-6 -12 -2 -24Z" fill={skin} /><path d="M174 308 v12 M180 308 v13" stroke="#6e3524" strokeWidth="1.2" opacity="0.6" />
        </g>
      )}
    </g>
  ),
};
