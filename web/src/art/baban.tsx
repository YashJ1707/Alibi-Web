// A housebreaker of the old school: wiry, neat moustache, rained on, handcuffed by one wrist, and delighted to meet you.
import { Foot, Hand, LAMP, SHADE } from './parts.tsx';
import type { Figure, Standing } from './parts.tsx';

const SHIRT = '#d9cdb6';
const WET = '#a3917c';
const HAIR = '#1c1518';

export const baban: Figure = {
  skin: '#935c3d',
  skinDark: '#693d2a',
  head: 'M120 62 C149 62 166 84 166 117 C166 138 162 152 154 166 C146 182 134 199 120 199 C106 199 94 182 86 166 C78 152 74 138 74 117 C74 84 91 62 120 62Z',
  look: { brow: '#1c1214', browWeight: 4, browLift: 2, lip: '#7d3f38', iris: '#2b1810' },
  back: <path d="M72 124 C64 80 86 50 122 50 C156 50 176 80 168 124Z" fill={HAIR} />,
  body: (
    <g>
      <path d="M46 300 C48 256 64 236 100 219 L120 214 L140 219 C176 236 192 256 194 300Z" fill={SHIRT} />
      {/* Soaked across the shoulders and clinging. */}
      <path d="M46 300 C48 256 64 236 100 219 L104 226 C92 242 100 258 86 262 C74 266 84 282 70 300Z M140 219 C176 236 192 256 194 300 H164 C170 284 150 280 156 264 C146 252 144 236 136 226Z" fill={WET} opacity="0.75" />
      <path d="M100 206 L120 262 L140 206 Q120 222 100 206Z" fill="#7d4c33" /><path d="M99 210 L118 264 L112 268 L93 220Z M141 210 L122 264 L128 268 L147 220Z" fill="#eee3cd" />
      <path d="M120 264 V300" stroke="#8a7a66" strokeWidth="2.2" /><circle cx="125" cy="282" r="3" fill="#6d5f48" />
      <path d="M104 232 Q120 238 136 232 M110 246 l8 3 M130 246 l-6 3" fill="none" stroke="#5a3122" strokeWidth="1.8" opacity="0.7" />
      <path d="M72 252 Q82 264 78 284 M60 276 q12 0 18 10 M168 250 Q158 264 164 280 M180 274 q-10 2 -14 12" fill="none" stroke="#6f604f" strokeWidth="2" strokeLinecap="round" />
      <path d="M46 300 C48 262 58 244 82 230 C66 250 60 274 60 300Z" fill={LAMP} opacity="0.3" />
      <g fill="#cfe4ff" opacity="0.9"><path d="M88 270 q4 7 0 10 q-5 -2 0 -10Z M156 240 q4 7 0 10 q-5 -2 0 -10Z" /></g>
      {/* The wrist he waves with is the one with the bracelet. */}
      <path d="M186 300 L190 266 L212 266 L214 300Z" fill="#693d2a" /><path d="M190 270 C182 262 180 252 178 244 q-1 -6 4 -6 q4 1 5 8 l3 6 L187 222 q0 -6 5 -6 q5 0 5 6 l2 24 L201 216 q1 -6 5 -5 q5 0 4 7 L209 246 L214 222 q2 -6 6 -4 q4 2 3 7 L218 252 L224 238 q3 -5 6 -2 q3 3 1 8 C226 256 220 268 213 274Z" fill="#935c3d" stroke="#693d2a" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M194 258 q8 -6 16 0" fill="none" stroke="#5a3122" strokeWidth="1.6" />
      <path d="M185 280 Q200 290 216 280 L217 291 Q200 301 184 291Z" fill="#a9adb9" stroke="#3f4250" strokeWidth="2" /><path d="M188 284 Q200 291 213 284" fill="none" stroke="#f0f2f6" strokeWidth="2" />
      <g fill="none" stroke="#a9adb9" strokeWidth="3.4"><ellipse cx="222" cy="292" rx="7" ry="4.4" transform="rotate(24 222 292)" /><ellipse cx="233" cy="298" rx="7" ry="4.4" transform="rotate(50 233 298)" /></g>
    </g>
  ),
  skinDetail: (
    <g fill="none" stroke="#4d2a1d" strokeLinecap="round" opacity="0.65">
      {/* A face that has smiled at a great many policemen. */}
      <path d="M102 152 Q90 162 95 176 M138 152 Q150 162 145 176" strokeWidth="2" />
      <path d="M81 120 l-7 -5 M80 126 h-7 M82 131 l-6 4 M159 120 l7 -5 M160 126 h7 M158 131 l6 4" strokeWidth="1.5" />
      <path d="M100 90 Q120 84 140 90 M106 189 Q120 194 134 189 M86 150 Q90 160 88 168 M154 150 Q150 160 152 168" strokeWidth="1.4" />
    </g>
  ),
  front: (
    <g>
      {/* Wet hair, combed with his fingers. */}
      <path d="M72 124 C62 78 88 48 122 48 C158 48 178 80 168 124 L161 106 C158 94 152 88 146 84 L141 95 L134 80 L126 92 L118 78 L108 91 L102 80 L92 98 C82 102 78 110 72 124Z" fill={HAIR} />
      <path d="M96 60 Q88 74 88 92 M112 54 Q104 66 104 80 M130 54 Q132 68 138 82 M148 62 Q154 74 156 90" fill="none" stroke="#5b4a4c" strokeWidth="2" strokeLinecap="round" /><path d="M78 88 C84 66 98 56 116 53" fill="none" stroke={LAMP} strokeWidth="2.4" opacity="0.5" strokeLinecap="round" />
      <path d="M119 157 C112 156 104 160 98 166 C106 166 114 166 120 163 C126 166 134 166 142 166 C136 160 128 156 121 157Z" fill="#1c1214" />
      <g fill="#cfe4ff" opacity="0.85"><path d="M92 99 q5 8 0 11 q-6 -3 0 -11Z M160 140 q4 7 0 10 q-5 -3 0 -10Z" /></g>
    </g>
  ),
};

export const babanStanding: Standing = {
  crown: 46,
  sleeves: { y: 144, out: 62, lit: SHIRT, dark: '#c2b49c', trim: '#8a7a66', to: 'elbow' },
  body: (skin, cuffed) => (
    <g>
      <Foot x={106} side={-1} skin={skin} /><Foot x={134} side={1} skin={skin} />
      {/* Bare shins, and shorts that have been in the garden. */}
      <path d="M97 480 H117 L113 606 H100Z M123 480 H143 L140 606 H127Z" fill={skin} /><path d="M134 480 h9 l-3 126 h-7Z" fill="#693d2a" opacity="0.7" /><path d="M99 512 q8 5 16 0 M125 512 q8 5 16 0" fill="none" stroke="#4d2a1d" strokeWidth="1.6" />
      <path d="M86 326 H154 L160 494 L126 498 L120 400 L114 498 L80 494Z" fill="#6b5a4a" /><path d="M120 400 L126 498 L160 494 L154 326 H138 Q142 420 136 490Z" fill={SHADE} opacity="0.35" /><path d="M81 470 l33 5 M159 470 l-33 5" stroke="#4a3b31" strokeWidth="3" />
      <path d="M84 480 q8 -10 18 2 q6 8 -4 13 l-17 -1Z M140 484 q10 -8 18 2 l1 8 l-18 2Z" fill="#46311f" />
      <path d="M105 130 Q120 142 135 130 C150 136 168 140 172 156 L160 204 L160 344 Q120 356 80 344 L80 204 L68 156 C72 140 90 136 105 130Z" fill={SHIRT} />
      <path d="M105 130 C90 136 72 140 68 156 L80 204 L82 250 Q94 236 90 214 Q106 200 98 176 Q110 160 105 130Z M135 130 C150 136 168 140 172 156 L160 204 V262 Q146 246 152 220 Q136 200 144 176 Q134 160 135 130Z M80 344 L80 318 Q100 330 118 320 Q140 332 160 316 V344 Q120 356 80 344Z" fill={WET} opacity="0.75" />
      <path d="M106 128 L120 174 L134 128 Q120 142 106 128Z" fill="#7d4c33" /><path d="M105 130 L119 175 L114 178 L100 138Z M135 130 L121 175 L126 178 L140 138Z" fill="#eee3cd" /><path d="M120 176 V346" stroke="#8a7a66" strokeWidth="1.8" /><g fill="#6d5f48"><circle cx="124" cy="206" r="2.1" /><circle cx="124" cy="246" r="2.1" /><circle cx="124" cy="286" r="2.1" /></g>
      <path d="M92 270 q10 10 22 8 M148 256 q-12 12 -20 10 M96 308 q14 -4 18 -14 M148 300 q-8 4 -10 14" fill="none" stroke="#6f604f" strokeWidth="1.8" strokeLinecap="round" />
      {!cuffed && (
        <g>
          {/* One arm loose, the other lifted by the chain. */}
          <path d="M64 236 L82 238 C80 280 78 312 75 340 L65 339 C63 304 62 268 64 236Z" fill={skin} /><path d="M88 144 C72 146 62 156 62 170 C59 196 60 220 62 246 L85 248 C86 216 90 196 94 176Z" fill={SHIRT} /><path d="M62 170 C59 196 60 220 62 246 L74 247 Q70 210 80 184 Q72 164 88 144 C72 146 62 156 62 170Z" fill={WET} opacity="0.7" /><path d="M61 238 L86 240" stroke="#8a7a66" strokeWidth="4" /><Hand x={70} y={338} side={-1} skin={skin} />
          <path d="M152 144 C168 146 178 156 180 170 C186 194 190 216 190 240 L170 250 C162 222 152 198 146 176Z" fill="#c2b49c" /><path d="M152 144 C168 146 178 156 180 170 C186 194 190 216 190 240 L180 245 Q176 212 166 192 Q166 164 152 144Z" fill={WET} opacity="0.7" />
          <path d="M189 232 L170 240 C172 262 180 276 192 280 C204 276 214 262 218 248 L206 242 C202 252 198 256 194 256Z" fill={skin} /><path d="M168 236 L191 228 L192 240 L171 250Z" fill="#eee3cd" />
          <path d="M205 246 C200 232 203 222 203 210 q1 -5 4 -4 l2 10 l1 -18 q1 -5 4 -4 q3 1 3 5 l0 14 l4 -15 q2 -4 5 -3 q2 2 2 5 l-3 17 l5 -9 q3 -3 5 0 q0 10 -9 24 l-5 18Z" fill={skin} stroke="#693d2a" strokeWidth="1" />
          <path d="M200 242 Q210 250 222 250 L220 260 Q208 258 197 251Z" fill="#a9adb9" stroke="#3f4250" strokeWidth="1.6" /><path d="M202 245 Q210 251 220 253" fill="none" stroke="#f0f2f6" strokeWidth="1.6" />
          <g fill="none" stroke="#8d92a2" strokeWidth="2.6"><ellipse cx="224" cy="259" rx="5" ry="3.2" transform="rotate(20 224 259)" /><ellipse cx="231" cy="262" rx="5" ry="3.2" transform="rotate(-8 231 262)" /></g>
        </g>
      )}
      <path d="M60 632 q50 10 120 2" stroke="#9fb4d8" strokeWidth="3" opacity="0.4" fill="none" strokeLinecap="round" />
    </g>
  ),
};
