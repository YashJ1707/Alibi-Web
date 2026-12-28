// A secretary: grey sari, hair pinned tight, a pencil behind her ear.
import { Foot, Hand, LAMP, SHADE } from './parts.tsx';
import type { Figure, Standing } from './parts.tsx';

const HAIR = '#1a1417';

export const leela: Figure = {
  skin: '#bd8059',
  skinDark: '#8f573d',
  head: 'M120 57 C150 57 167 80 167 116 C167 146 160 166 145 184 C136 194 129 200 120 200 C111 200 104 194 95 184 C80 166 73 146 73 116 C73 80 90 57 120 57Z',
  look: { brow: '#1c1214', browWeight: 3, lip: '#94474a', iris: '#33201a', lashes: true },
  back: (
    <g>
      {/* A flat knot low on the neck, held by pins. */}
      <ellipse cx="152" cy="190" rx="26" ry="21" fill={HAIR} />
      <path d="M134 184 Q152 172 172 186 M133 194 Q154 184 175 196 M140 204 Q156 198 168 205" fill="none" stroke="#54454b" strokeWidth="2" strokeLinecap="round" />
      <path d="M164 180 l9 -5 M168 189 l9 -2" stroke="#a9adb9" strokeWidth="2.4" strokeLinecap="round" />
      {/* The pencil, tucked behind the ear. */}
      <g transform="translate(177 110) rotate(20)">
        <path d="M-4.5 -58 h9 V36 h-9Z" fill="#c8452f" /><path d="M-4.5 -58 h3.4 V36 h-3.4Z" fill="#ee8a5e" />
        <path d="M-4.5 -58 h9 L1.5 -73 h-3Z" fill="#e8c79a" /><path d="M-2 -70 h4 L0 -77Z" fill="#4a4452" />
      </g>
      <path d="M70 134 C62 82 86 50 120 50 C154 50 178 82 170 134 L164 156 L76 156Z" fill={HAIR} />
    </g>
  ),
  body: (
    <g>
      <path d="M40 300 C42 250 60 230 100 216 L120 212 L140 216 C180 230 198 250 200 300Z" fill="#ded8d2" />
      <path d="M99 200 L99 216 Q120 230 141 216 L141 200 Q120 214 99 200Z" fill="#f0ebe4" />
      <path d="M99 216 Q120 230 141 216 M120 226 V300" fill="none" stroke="#a79f9c" strokeWidth="2" />
      <g fill="#8b838a"><circle cx="112" cy="240" r="2.4" /><circle cx="112" cy="256" r="2.4" /></g>
      {/* The sari pinned flat and exactly pleated over the shoulder. */}
      <path d="M146 215 C180 227 198 250 200 300 L64 300 C98 282 130 250 146 215Z" fill="#82818f" />
      <path d="M146 215 C130 250 98 282 64 300 L84 300 C114 282 144 252 157 219Z" fill="#474556" />
      <path d="M150 217 C135 250 104 282 72 300" fill="none" stroke="#c9c5d2" strokeWidth="1.8" />
      <path d="M168 224 C158 254 132 284 110 300 M179 230 C170 258 150 284 134 300 M189 242 C182 264 170 286 158 300" fill="none" stroke="#5f5d6e" strokeWidth="2" />
      <path d="M180 230 C194 244 199 266 200 300 L176 300 C184 276 186 250 180 230Z" fill={SHADE} opacity="0.35" />
      <path d="M40 300 C42 254 56 236 84 223 C64 244 58 268 58 300Z" fill={LAMP} opacity="0.3" />
      <path d="M154 228 l20 7" stroke="#d6d3de" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  skinDetail: (
    <g>
      <circle cx="120" cy="99" r="2.4" fill="#5f1c26" />
      <path d="M88 134 Q98 140 109 134 M131 134 Q142 140 152 134" fill="none" stroke="#6d3b28" strokeWidth="1.2" opacity="0.45" />
    </g>
  ),
  front: (
    <g>
      {/* Parted in the middle, scraped back over the ears. */}
      <path d="M70 128 C62 80 86 50 120 50 C154 50 178 80 170 128 C167 102 154 84 138 76 Q126 71 120 61 Q114 71 102 76 C86 84 73 102 70 128Z" fill={HAIR} />
      <path d="M120 52 V62" stroke="#a87355" strokeWidth="2" />
      <path d="M116 60 C100 64 82 78 75 104 M112 69 C98 75 84 86 78 100 M124 60 C140 64 158 78 165 104 M128 69 C142 75 156 86 162 100" fill="none" stroke="#54454b" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M76 86 C84 66 98 57 114 55" fill="none" stroke={LAMP} strokeWidth="2.4" opacity="0.5" strokeLinecap="round" />
      <circle cx="72" cy="147" r="2.6" fill="#d9d5e0" /><circle cx="168" cy="147" r="2.6" fill="#d9d5e0" />
    </g>
  ),
};

export const leelaStanding: Standing = {
  crown: 36,
  sleeves: { y: 134, out: 64, lit: '#e8e3dc', dark: '#cfc8c4', trim: '#a79f9c', to: 'elbow' },
  body: (skin, cuffed) => (
    <g>
      <Foot x={109} side={-1} skin={skin} /><Foot x={131} side={1} skin={skin} />
      <path d="M99 630 q8 -9 18 0 M123 630 q8 -9 18 0" fill="none" stroke="#2b2430" strokeWidth="4" />
      <path d="M106 122 Q120 134 134 122 C150 130 166 134 172 150 L160 200 L156 262 H84 L80 200 L68 150 C74 134 90 130 106 122Z" fill="#ded8d2" />
      <path d="M106 116 V124 Q120 136 134 124 V116 Q120 128 106 116Z" fill="#f0ebe4" />
      <path d="M84 256 Q120 268 156 256 C166 300 168 360 168 400 C169 480 172 560 174 612 Q148 622 120 617 Q92 622 66 612 C68 560 71 480 72 400 C72 360 74 300 84 256Z" fill="#82818f" />
      <path d="M150 262 C166 310 168 360 168 400 C169 480 172 560 174 612 L148 618 C152 500 150 380 140 266Z" fill={SHADE} opacity="0.28" />
      {/* Six pleats, all the same. */}
      <path d="M104 270 L97 616 M111 270 L107 617 M118 270 L117 617 M125 270 L127 617 M132 270 L137 617 M139 270 L147 616" fill="none" stroke="#5f5d6e" strokeWidth="2" />
      <path d="M66 596 Q92 606 120 601 Q148 606 174 596 L174 612 Q148 622 120 617 Q92 622 66 612Z" fill="#474556" /><path d="M66 591 Q92 601 120 596 Q148 601 174 591" fill="none" stroke="#c9c5d2" strokeWidth="1.8" />
      <path d="M77 300 C73 380 72 500 69 588" fill="none" stroke={LAMP} strokeWidth="4" opacity="0.28" strokeLinecap="round" />
      <path d="M138 124 C156 130 168 136 172 150 C174 184 168 222 160 250 C138 270 110 278 84 280 L82 256 C112 234 132 180 138 124Z" fill="#8b8a98" />
      <path d="M138 124 C132 180 112 234 82 256 L84 268 C120 246 142 190 149 128Z" fill="#474556" /><path d="M143 126 C137 184 116 236 84 261" fill="none" stroke="#c9c5d2" strokeWidth="1.5" />
      <path d="M156 132 C152 190 130 244 96 276 M166 140 C162 196 146 244 118 272" fill="none" stroke="#5f5d6e" strokeWidth="1.8" />
      {!cuffed && (
        <g>
          {/* One arm at her side; the other holds a shorthand book. */}
          <path d="M67 232 L84 234 C82 276 79 310 76 334 L65 333 C65 300 65 264 67 232Z" fill={skin} />
          <path d="M88 134 C72 136 64 148 64 162 C61 190 63 214 65 238 L86 240 C87 210 91 188 94 166Z" fill="#e8e3dc" /><path d="M65 234 L86 236" stroke="#a79f9c" strokeWidth="3" />
          <Hand x={70.5} y={333} side={-1} skin={skin} />
          <path d="M154 134 C168 136 176 148 176 162 C180 194 178 222 172 246 L152 242 C152 210 149 188 146 166Z" fill="#cfc8c4" />
          <g transform="translate(118 232) rotate(-10)">
            <path d="M-20 -30 h40 v56 h-40Z" fill="#2b2430" /><path d="M-17 -27 h34 v50 h-34Z" fill="#f4ecd8" />
            <path d="M-12 -16 h24 M-12 -8 h20 M-12 0 h24 M-12 8 h16" stroke="#7a7488" strokeWidth="2" /><path d="M-15 -30 h30" stroke="#d9d5e0" strokeWidth="4" strokeDasharray="2 3" />
          </g>
          <path d="M173 240 L156 236 C150 246 142 250 128 252 L130 266 C152 266 168 258 173 240Z" fill={skin} />
          <path d="M134 250 q-12 -4 -20 1 q-5 5 0 9 q-2 5 3 6 q8 4 18 0Z" fill={skin} /><path d="M114 252 l10 2 M113 259 l11 1" stroke="#6e3524" strokeWidth="1.2" opacity="0.6" />
        </g>
      )}
    </g>
  ),
};
