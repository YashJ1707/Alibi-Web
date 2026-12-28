// A butler: black tail coat, white gloves, silver hair, and a grievance he is too correct to mention.
import { LAMP, SHADE } from './parts.tsx';
import type { Figure, Standing } from './parts.tsx';

const COAT = '#22202c';

export const caetano: Figure = {
  skin: '#a86f4d',
  skinDark: '#7c4a35',
  head: 'M120 54 C150 54 167 76 167 112 C167 146 164 166 152 184 C143 197 132 205 120 205 C108 205 97 197 88 184 C76 166 73 146 73 112 C73 76 90 54 120 54Z',
  look: { brow: '#b9b4bc', browWeight: 3.8, browLift: 3, lip: '#84463f', iris: '#2f1d16' },
  back: <path d="M72 134 C62 82 84 46 120 46 C156 46 178 82 168 134 L162 150 H78Z" fill="#9d99a5" />,
  body: (
    <g>
      <path d="M22 300 C24 252 46 232 96 215 L120 210 L144 215 C194 232 216 252 218 300Z" fill={COAT} />
      <path d="M98 208 L120 300 L142 208Z" fill="#f4f0ea" /><path d="M120 236 V300" stroke="#cfc9c6" strokeWidth="1.6" />
      <circle cx="120" cy="258" r="2.6" fill="#c3c1c9" /><circle cx="120" cy="280" r="2.6" fill="#c3c1c9" />
      {/* Lapels, then a stiff wing collar and a black tie. */}
      <path d="M96 214 L82 250 L98 254 L116 300 H92 L70 226Z" fill="#33303f" /><path d="M144 214 L158 250 L142 254 L124 300 H148 L170 226Z" fill="#17151f" />
      <path d="M96 214 L82 250 L98 254 L116 300" fill="none" stroke="#5a5668" strokeWidth="2" />
      <path d="M98 194 Q120 208 142 194 L143 216 Q120 232 97 216Z" fill="#fbf8f2" /><path d="M97 214 L108 224 L120 226 L108 208Z M143 214 L132 224 L120 226 L132 208Z" fill="#fff" stroke="#bdb6b6" strokeWidth="1.4" />
      <path d="M118 229 L98 219 V243Z M122 229 L142 219 V243Z" fill="#15131b" /><path d="M115 223 h10 v13 h-10Z" fill="#2d2a38" />
      <path d="M62 262 l22 -5 l4 14 l-23 4Z" fill="#fbf8f2" />
      <path d="M22 300 C24 258 40 240 74 224 C50 248 42 270 42 300Z" fill={LAMP} opacity="0.25" />
      <path d="M172 226 C206 240 216 258 218 300 H184 C188 270 184 246 172 226Z" fill={SHADE} opacity="0.5" />
    </g>
  ),
  skinDetail: (
    <g fill="none" stroke="#5e3325" strokeLinecap="round" opacity="0.65">
      <path d="M103 150 Q93 163 96 180 M137 150 Q147 163 144 180" strokeWidth="1.8" />
      <path d="M96 89 Q120 80 144 89 M100 79 Q120 72 140 79" strokeWidth="1.6" />
      {/* Drooping lids and long shadows below them. */}
      <path d="M84 116 Q97 108 111 117 M129 117 Q143 108 156 116" strokeWidth="2.2" /><path d="M85 133 Q98 145 111 134 M129 134 Q142 145 155 133" strokeWidth="2" />
      <path d="M82 158 Q86 172 92 180 M158 158 Q154 172 148 180 M112 192 Q120 188 128 192" strokeWidth="1.4" />
    </g>
  ),
  front: (
    <g>
      {/* Brushed flat from a side parting. */}
      <path d="M71 132 C62 80 84 44 122 44 C158 44 178 80 169 132 L163 130 C166 106 160 88 148 78 C130 84 108 78 96 66 C84 76 76 98 77 128Z" fill="#cbc7d0" />
      <path d="M96 66 C110 76 132 80 150 76 M98 58 C116 68 138 70 156 78 M104 52 C124 58 146 62 162 86 M92 68 C82 80 78 98 77 114" fill="none" stroke="#8b8694" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M97 66 L102 50" stroke="#7c4a35" strokeWidth="2" /><path d="M76 92 C80 70 88 58 98 51" fill="none" stroke={LAMP} strokeWidth="2.4" opacity="0.55" strokeLinecap="round" />
      <path d="M71 118 L79 120 L79 150 L73 144Z M169 118 L161 120 L161 150 L167 144Z" fill="#b1acb8" />
    </g>
  ),
};

const GLOVE = '#f6f3ee';

export const caetanoStanding: Standing = {
  crown: 18,
  sleeves: { y: 114, out: 55, lit: '#2d2b38', dark: '#211f2a', trim: '#ffffff', to: 'wrist', glove: GLOVE },
  body: (_skin, cuffed) => (
    <g>
      <path d="M84 290 H156 C158 470 150 550 146 622 H125 L120 440 L115 622 H94 C90 550 82 470 84 290Z" fill="#2b2935" />
      <path d="M120 440 L125 622 H146 C150 550 158 470 156 390 H142 C144 470 138 560 134 616Z" fill={SHADE} opacity="0.45" /><path d="M103 420 V614 M137 420 V614" stroke="#484556" strokeWidth="1.6" />
      <path d="M94 620 h22 v12 q-18 8 -32 2 q0 -8 10 -14Z M124 620 h22 q10 6 10 14 q-14 6 -32 -2Z" fill="#121018" /><path d="M92 627 q6 -5 14 -4 M132 623 q8 -1 14 4" stroke="#8b8694" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {/* Tails behind, then the coat cut away over a white waistcoat. */}
      <path d="M78 270 H162 L172 470 L142 458 L130 300 H110 L98 458 L68 470Z" fill="#1a1822" />
      <path d="M104 104 Q120 116 136 104 L148 296 L120 308 L92 296Z" fill="#f4f0ea" /><path d="M98 196 L120 222 L142 196 L148 296 L128 310 L120 300 L112 310 L92 296Z" fill="#e6e0da" stroke="#bdb6b6" strokeWidth="1.4" />
      <g fill="#a9a4ae"><circle cx="120" cy="236" r="2.2" /><circle cx="120" cy="254" r="2.2" /><circle cx="120" cy="272" r="2.2" /><circle cx="120" cy="140" r="1.8" /><circle cx="120" cy="164" r="1.8" /></g>
      <path d="M104 103 C84 110 62 114 58 134 L72 180 C74 220 74 262 74 300 L96 306 L100 200Z" fill="#282632" /><path d="M136 103 C156 110 178 114 182 134 L168 180 C166 220 166 262 166 300 L144 306 L140 200Z" fill="#1d1b26" />
      <path d="M103 104 L90 134 L99 140 L98 202 L108 130Z" fill="#3a3747" /><path d="M137 104 L150 134 L141 140 L142 202 L132 130Z" fill="#15131b" />
      <path d="M103 100 L120 112 L137 100 L138 112 L120 122 L102 112Z" fill="#fff" stroke="#bdb6b6" strokeWidth="1.2" /><path d="M119 119 L106 112 V126Z M121 119 L134 112 V126Z" fill="#15131b" />
      <path d="M82 160 h14 l1 8 l-15 1Z" fill={GLOVE} />
      {!cuffed && (
        <g>
          {/* One arm straight; the other carries a folded napkin. */}
          <path d="M84 114 C66 116 56 126 55 142 C48 196 48 260 50 318 H72 C72 268 78 222 88 176Z" fill="#2d2b38" /><path d="M60 140 C54 196 53 250 55 308" fill="none" stroke={LAMP} strokeWidth="3" opacity="0.3" strokeLinecap="round" />
          <path d="M51 314 h20 v8 h-20Z" fill="#fff" />
          <path d="M53 322 h16 C74 334 74 344 71 354 C68 364 57 364 53 354 C49 344 50 332 53 322Z" fill={GLOVE} /><path d="M58 346 v12 M63 347 v13 M67 345 v10 M56 326 h11" stroke="#a9a4ae" strokeWidth="1.3" />
          <path d="M156 114 C174 116 184 126 185 142 C192 180 192 214 186 246 L160 244 C160 216 156 196 152 176Z" fill="#211f2a" />
          <path d="M186 238 C180 262 150 270 116 264 L118 244 C138 246 152 242 160 232Z" fill="#2d2b38" />
          <path d="M134 244 L166 240 L172 330 L140 334Z" fill="#fff" /><path d="M150 243 L156 331 M140 334 L172 330 M136 262 q16 6 32 -2" stroke="#c9c2c4" strokeWidth="2" fill="none" />
          <path d="M118 243 l-7 0 v22 l7 0Z" fill="#fff" /><path d="M111 244 q-18 -4 -24 4 q-4 9 2 14 q12 5 22 2Z" fill={GLOVE} /><path d="M88 252 h12 M89 258 h12" stroke="#a9a4ae" strokeWidth="1.3" />
        </g>
      )}
    </g>
  ),
};
