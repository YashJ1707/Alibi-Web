// The suspects, lit from the left by one lamp. One base figure per suspect; only the face changes.
// Heads and busts are drawn in a 240 x 300 box; full bodies in a 240 x 640 box that reuses the head.
import { useId } from 'react';
import type { ReactNode } from 'react';
import type { Mood } from '../../../engine/view.ts';
import type { Mouth } from '../speaking.ts';
import './characters.css';
import { Face } from './Face.tsx';
import type { FaceStyle } from './Face.tsx';

const SHADE = '#1c1233';
const LAMP = '#ffc46b';
/** Lamplight on slate blue: plain amber there mixes to an olive. */
const ROSE = '#d98a78';

interface Figure {
  skin: string;
  skinDark: string;
  head: string;
  look: FaceStyle;
  /** Hair and anything else behind the body. */
  back: ReactNode;
  body: ReactNode;
  /** Drawn on the skin, under the features. */
  skinDetail?: ReactNode;
  /** Hair and ornaments over the face. */
  front: ReactNode;
}

const meera: Figure = {
  skin: '#c98d66',
  skinDark: '#9c5f45',
  head: 'M120 58 C152 58 169 82 169 118 C169 148 159 169 143 184 C135 192 128 197 120 197 C112 197 105 192 97 184 C81 169 71 148 71 118 C71 82 88 58 120 58Z',
  look: { brow: '#1d1210', browWeight: 3.6, lip: '#99434a', iris: '#4a2a1a', lashes: true },
  back: (
    <g>
      {/* A tight high bun, pinned. */}
      <ellipse cx="128" cy="43" rx="31" ry="25" fill="#1d1414" />
      <path d="M103 41 Q126 20 154 37 M106 50 Q130 33 156 49 M114 28 Q140 30 152 52" fill="none" stroke="#4d3430" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M140 25 L170 16" stroke="#c9a04a" strokeWidth="3" strokeLinecap="round" />
      <circle cx="171" cy="15.5" r="3.5" fill="#e8c46a" />
      <path d="M68 120 C62 70 90 48 120 48 C152 48 179 70 172 122 L167 140 L74 140Z" fill="#1d1414" />
    </g>
  ),
  body: (
    <g>
      <path d="M44 300 C47 250 62 229 101 215 L120 210 L139 215 C178 229 193 250 196 300Z" fill="#33424f" />
      <path d="M150 221 C178 233 192 253 196 300 L160 300 C164 272 162 244 150 221Z" fill={SHADE} opacity="0.45" />
      <path d="M44 300 C47 253 61 232 94 218 C70 240 62 266 62 300Z" fill={ROSE} opacity="0.3" />
      {/* Stand collar and placket with a thin old-gold piping. */}
      <path d="M99 201 L101 216 Q120 230 139 216 L141 201 Q120 214 99 201Z" fill="#3c4d5b" />
      <path d="M99 201 Q120 215 141 201 M101 216 Q120 230 139 216" fill="none" stroke="#a8894f" strokeWidth="2.6" />
      <path d="M120 224 L120 300" stroke="#a8894f" strokeWidth="2.6" />
      <g fill="#d9b35a"><circle cx="126" cy="236" r="2.4" /><circle cx="126" cy="254" r="2.4" /><circle cx="126" cy="272" r="2.4" /></g>
      <path d="M72 262 Q70 280 73 300 M168 262 Q170 280 167 300" stroke="#1f2b36" strokeWidth="2" fill="none" />
    </g>
  ),
  skinDetail: <circle cx="120" cy="99" r="3.2" fill="#8e1f2c" />,
  front: (
    <g>
      <path d="M69 130 C64 80 84 52 124 52 C156 52 176 76 171 130 C168 104 161 90 150 82 C138 72 124 68 108 68 C96 80 80 90 76 106 C73 114 71 122 69 130Z" fill="#1d1414" />
      <path d="M108 68 C112 60 118 56 126 54" stroke="#8a5a48" strokeWidth="1.6" fill="none" />
      <path d="M104 68 C92 66 80 80 76 100 M114 68 C132 62 156 74 164 100 M122 60 C142 58 160 72 166 90" fill="none" stroke="#4d3430" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M77 82 C86 62 102 55 118 55" fill="none" stroke={LAMP} strokeWidth="2.5" opacity="0.55" strokeLinecap="round" />
      <g fill="#e8c46a"><circle cx="71" cy="146" r="3.4" /><circle cx="169" cy="146" r="3.4" /></g>
    </g>
  ),
};

const kusum: Figure = {
  skin: '#b0744f',
  skinDark: '#85503a',
  head: 'M120 62 C155 62 175 88 175 123 C175 146 169 166 154 181 C144 191 133 197 120 197 C107 197 96 191 86 181 C71 166 65 146 65 123 C65 88 85 62 120 62Z',
  look: { brow: '#4a3b38', browWeight: 2.8, lip: '#8a4a45', iris: '#3d2416' },
  back: (
    <g>
      {/* A heavy low bun at the nape. */}
      <ellipse cx="179" cy="172" rx="31" ry="34" fill="#2a2123" />
      <path d="M163 149 Q198 150 204 180 M158 164 Q188 162 196 196 M160 184 Q178 182 182 204" fill="none" stroke="#a89f9a" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M58 140 C52 82 82 52 120 52 C160 52 190 82 182 142 L180 176 L62 170Z" fill="#2a2123" />
    </g>
  ),
  body: (
    <g>
      <path d="M26 300 C28 246 50 226 96 212 L120 208 L144 212 C190 226 212 246 214 300Z" fill="#6e4a74" />
      {/* The pallu, over her left shoulder. */}
      <path d="M144 212 C178 222 206 238 212 270 L214 300 L62 300 C92 280 126 244 144 212Z" fill="#8e3b37" />
      <path d="M144 212 C126 244 92 280 62 300 L86 300 C116 278 142 250 160 218Z" fill="#c98a2e" />
      <path d="M151 215 C133 247 102 281 73 300" fill="none" stroke="#5e2423" strokeWidth="2" strokeDasharray="3 5" />
      <path d="M170 230 C158 254 132 284 112 300 M192 244 C182 264 166 286 152 300 M206 260 C200 276 192 290 186 300" fill="none" stroke="#c46a5c" strokeWidth="2" opacity="0.6" />
      <path d="M180 228 C202 242 213 262 214 300 L188 300 C192 274 190 248 180 228Z" fill={SHADE} opacity="0.4" />
      <path d="M26 300 C28 251 46 230 82 217 C58 240 46 266 46 300Z" fill={LAMP} opacity="0.3" />
      <path d="M96 212 Q106 242 130 240" fill="none" stroke="#4e3054" strokeWidth="3" />
      {/* Black bead necklace. */}
      <path d="M99 208 Q112 240 134 228" fill="none" stroke="#1d1414" strokeWidth="3" strokeDasharray="0.5 5.5" strokeLinecap="round" />
    </g>
  ),
  skinDetail: (
    <g fill="none" stroke="#6d3b28" strokeWidth="1.5" strokeLinecap="round" opacity="0.65">
      <path d="M103 150 Q95 160 97 174" />
      <path d="M138 150 Q147 160 144 174" />
      <path d="M85 135 Q96 141 108 135 M132 135 Q144 141 155 135" />
      <path d="M100 86 Q120 82 140 86 M106 93 Q120 90 134 93" opacity="0.6" />
      <path d="M82 122 l-6 -2 M82 128 l-6 2 M158 122 l6 -2 M158 128 l6 2" />
      <path d="M108 190 Q120 194 132 190" opacity="0.5" />
    </g>
  ),
  front: (
    <g>
      {/* Oiled hair with a centre parting, greying. */}
      <path d="M64 136 C56 80 84 56 120 56 C156 56 184 80 176 136 C171 108 160 92 146 84 C136 78 126 72 120 66 C114 72 104 78 94 84 C80 92 69 108 64 136Z" fill="#2a2123" />
      <path d="M120 57 L120 67" stroke="#c7a08a" strokeWidth="2.4" />
      <path d="M117 62 C104 70 84 80 74 106 M114 69 C100 76 88 86 80 100 M123 62 C136 70 156 80 167 106 M126 69 C140 76 152 86 160 100 M110 60 C92 62 76 76 70 96" fill="none" stroke="#b7aea8" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M70 92 C78 70 94 60 112 58" fill="none" stroke={LAMP} strokeWidth="2.5" opacity="0.55" strokeLinecap="round" />
      <g fill="#e3b64f"><circle cx="66" cy="148" r="4.5" /><circle cx="174" cy="148" r="4.5" /></g>
      {/* Nose ring. */}
      <circle cx="111" cy="156" r="5" fill="none" stroke="#f0c656" strokeWidth="1.8" />
      <circle cx="109" cy="152" r="2" fill="#f7dc8a" />
    </g>
  ),
};

const anand: Figure = {
  skin: '#bb7f59',
  skinDark: '#8d573f',
  head: 'M120 56 C153 56 172 78 172 114 C172 146 169 166 158 181 C148 192 134 202 120 202 C106 202 92 192 82 181 C71 166 68 146 68 114 C68 78 87 56 120 56Z',
  look: { brow: '#211512', browWeight: 5.2, lip: '#8f4f45', iris: '#35200f' },
  back: <path d="M68 130 C60 76 86 46 122 46 C160 46 182 76 173 130Z" fill="#211715" />,
  body: (
    <g>
      <path d="M18 300 C20 254 40 232 94 214 L120 210 L146 214 C200 232 220 254 222 300Z" fill="#b9a98a" />
      <path d="M160 220 C206 236 220 258 222 300 L172 300 C180 270 176 244 160 220Z" fill={SHADE} opacity="0.4" />
      <path d="M18 300 C20 258 36 236 76 221 C52 246 40 270 40 300Z" fill={LAMP} opacity="0.35" />
      {/* Open neck, one collar flap turned wrong. */}
      <path d="M100 208 L120 252 L140 208 Q120 220 100 208Z" fill="#9c6248" />
      <path d="M100 205 L94 224 L120 254 L111 224Z" fill="#cbbc9d" />
      <path d="M140 205 L153 217 L120 254 L130 226Z" fill="#a8987a" />
      <path d="M120 254 L122 300" stroke="#7d6e55" strokeWidth="2.4" />
      <circle cx="128" cy="272" r="3" fill="#6d5f48" />
      <path d="M58 252 Q50 274 52 300 M182 252 Q190 274 188 300" fill="none" stroke="#6d5f48" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M50 262 l22 10 l-14 8 M62 240 q12 16 8 34 M176 254 l-20 12 l12 10 M96 270 q10 4 16 18 M150 232 q-4 18 6 34 M190 286 l-18 6" fill="none" stroke="#7d6e55" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  ),
  skinDetail: (
    <g>
      {/* Stubble. */}
      <path d="M70 136 C76 160 92 156 104 160 Q120 152 136 160 C148 156 164 160 170 136 C170 164 164 176 158 181 C148 192 134 202 120 202 C106 202 92 192 82 181 C74 170 70 156 70 136Z" fill="#3a2a2c" opacity="0.28" />
      <g fill="none" stroke="#2b1a18" strokeWidth="1.8" strokeLinecap="round" opacity="0.55" strokeDasharray="1 7">
        <path d="M78 156 Q92 178 118 188 M82 168 Q100 190 126 194 M92 184 Q110 198 140 190 M162 156 Q150 178 126 186 M160 168 Q146 184 130 192 M102 162 Q120 156 138 162 M106 184 Q120 190 134 184 M86 150 Q90 166 104 176 M154 150 Q150 166 138 176" />
      </g>
      {/* Tired eyes. */}
      <path d="M84 134 Q98 144 112 133 M128 133 Q142 144 156 134" fill="none" stroke="#5d2f3a" strokeWidth="2.4" opacity="0.55" strokeLinecap="round" />
      <path d="M86 131 Q98 141 111 131 Q98 148 86 131Z M129 131 Q142 141 154 131 Q142 148 129 131Z" fill="#5d2f3a" opacity="0.28" />
      <path d="M98 85 Q120 80 144 86" fill="none" stroke="#6d3b28" strokeWidth="1.3" opacity="0.5" />
    </g>
  ),
  front: (
    <g>
      {/* Short, uncombed, thinning at the temples. */}
      <path d="M68 126 C60 92 68 70 80 66 L76 56 L92 58 L96 43 L109 52 L122 38 L130 50 L146 42 L148 55 L166 54 L160 66 C176 76 180 98 172 126 C170 104 164 90 156 84 L150 70 C142 80 132 74 124 78 L112 72 L104 82 L96 74 C86 84 72 98 68 126Z" fill="#211715" />
      <path d="M92 66 l8 -10 M112 62 l8 -12 M134 62 l8 -9 M152 68 l8 -4 M80 78 l-4 -8" stroke="#5a3f36" strokeWidth="2" strokeLinecap="round" />
      <path d="M72 100 C72 78 82 68 92 62" fill="none" stroke={LAMP} strokeWidth="2.5" opacity="0.5" strokeLinecap="round" />
    </g>
  ),
};

/** Curls drawn as overlapping rounds, each with a highlight on the lamp side. */
function curls(list: [number, number, number][]) {
  return list.map(([x, y, r]) => (
    <g key={`${x}-${y}`}>
      <circle cx={x} cy={y} r={r} fill="#2b1a14" />
      <path d={`M${x - r * 0.65} ${y + r * 0.1} A${r * 0.65} ${r * 0.65} 0 1 1 ${x + r * 0.2} ${y + r * 0.55}`} fill="none" stroke={x < 120 ? '#8a5530' : '#553522'} strokeWidth="2" strokeLinecap="round" />
    </g>
  ));
}

const rohit: Figure = {
  skin: '#cc9169',
  skinDark: '#9d6347',
  head: 'M120 64 C150 64 168 86 168 120 C168 148 158 169 143 183 C135 191 128 196 120 196 C112 196 105 191 97 183 C82 169 72 148 72 120 C72 86 90 64 120 64Z',
  look: { brow: '#2b1a14', browWeight: 4.2, lip: '#a05650', iris: '#5a351c' },
  back: <g>{curls([[70, 104, 20], [62, 132, 16], [170, 104, 20], [178, 132, 16], [78, 72, 22], [162, 72, 22], [72, 156, 11], [170, 156, 11]])}</g>,
  body: (
    <g>
      <path d="M40 300 C42 252 60 232 100 216 L120 212 L140 216 C180 232 198 252 200 300Z" fill="#d8cdb8" />
      <path d="M102 213 Q120 238 138 213" fill="none" stroke="#9d917e" strokeWidth="4" />
      {/* Open checked shirt over the T-shirt. */}
      <path d="M40 300 C42 252 60 232 100 216 L106 222 C96 248 92 274 94 300Z" fill="#8f3f36" />
      <path d="M200 300 C198 252 180 232 140 216 L134 222 C146 248 150 274 147 300Z" fill="#7a332e" />
      <path d="M100 214 L88 238 L106 236 L108 224Z M140 214 L153 238 L135 236 L132 224Z" fill="#a44c40" />
      <g stroke="#e0a58a" strokeWidth="1.2" opacity="0.35" fill="none">
        <path d="M55 250 L90 262 M46 272 L93 284 M68 236 L76 300 M50 254 L54 300 M186 250 L150 262 M196 272 L148 284 M172 236 L166 300 M192 258 L188 300" />
      </g>
      <path d="M166 228 C190 244 200 262 200 300 L172 300 C176 272 174 248 166 228Z" fill={SHADE} opacity="0.4" />
      <path d="M40 300 C42 256 56 236 86 222 C68 244 60 268 60 300Z" fill={LAMP} opacity="0.32" />
      <path d="M64 258 Q60 278 62 300 M176 258 Q180 278 178 300" fill="none" stroke="#4e2320" strokeWidth="2.6" strokeLinecap="round" />
      {/* Camera strap across the chest. */}
      <path d="M74 227 L94 218 L172 300 L140 300Z" fill="#20222b" />
      <path d="M80 229 L150 300 M90 224 L163 298" stroke="#c98a2e" strokeWidth="1.4" strokeDasharray="4 4" fill="none" />
      <rect x="104" y="254" width="26" height="9" rx="2" fill="#9aa0ab" transform="rotate(45 117 258)" />
    </g>
  ),
  skinDetail: (
    <g>
      <path d="M106 163 Q113 159 119 163 M121 163 Q127 159 134 163" fill="none" stroke="#3a241c" strokeWidth="2" opacity="0.55" strokeLinecap="round" />
      <path d="M110 186 Q120 193 130 186 L125 193 L115 193Z" fill="#3a241c" opacity="0.45" />
    </g>
  ),
  front: (
    <g>
      {curls([[88, 66, 18], [112, 52, 20], [138, 54, 19], [158, 74, 16], [100, 74, 14], [125, 72, 15], [146, 82, 12], [78, 90, 13], [164, 96, 11], [130, 42, 13], [98, 46, 13]])}
      <circle cx="71" cy="146" r="2.6" fill="#d9d3c4" />
    </g>
  ),
};

const FIGURES: Record<string, Figure> = { meera, kusum, anand, rohit };

const SKIN_LINE = '#6e3524';

/** A relaxed hand hanging from the wrist at (x, y). side is -1 on the left of the drawing, 1 on the right. */
function Hand({ x, y, side, skin }: { x: number; y: number; side: 1 | -1; skin: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${-side * 0.93} 0.93)`}>
      <path d="M5 2 C11 8 15 17 13 24 C11 28 8 27 7 23 L5 17Z" fill={skin} />
      <path d="M-7 -3 L7 -3 C10 7 11 17 9 26 C8 34 4 39 -1 39 C-7 39 -10 33 -10 24 C-11 14 -9 6 -7 -3Z" fill={skin} />
      <path d="M-4.5 26 L-4 36 M0.5 27 L1 38 M5 25 L5 34 M6 9 Q4 15 5 21" fill="none" stroke={SKIN_LINE} strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
    </g>
  );
}

/** A bare foot seen from the front, standing on y = 636 with the ankle at x. */
function Foot({ x, side, skin }: { x: number; side: 1 | -1; skin: string }) {
  return (
    <g transform={`translate(${x} 604.5) scale(${side * 0.84} 0.84)`}>
      <path d="M-8 0 L8 0 C8 12 10 19 15 26 C20 32 18 37 10 37.5 L-7 38 C-12 37 -13 31 -10 24 C-8 17 -8 9 -8 0Z" fill={skin} />
      <path d="M-4 37 q0 -5 1 -6 M2 37.5 q0 -5 1 -6 M8 37 q0 -4 0 -5 M13 35 q-1 -3 -1.5 -4 M-6 18 q2 2 4 0" fill="none" stroke={SKIN_LINE} strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
    </g>
  );
}

interface Standing {
  /** Where the top of the head (without hair) sits: it sets the person's height. */
  crown: number;
  /** Everything below the chin, in the 240 x 640 box. */
  body: (skin: string) => ReactNode;
}

const HEAD_SCALE = 0.56;

const STANDING: Record<string, Standing> = {
  // Knee-length kurta and churidar.
  meera: {
    crown: 34,
    body: (skin) => (
      <g>
        <path d="M92 430 L148 430 C150 490 142 545 135 610 L123 610 C124 560 123 500 120 468 C117 500 116 560 117 610 L105 610 C98 545 90 490 92 430Z" fill="#ddd2ba" />
        <path d="M120 468 C122 500 123 560 123 604 L134 604 C140 540 146 480 147 440 L132 440 C134 500 130 560 128 600 L127 520Z" fill={SHADE} opacity="0.18" />
        <path d="M107 578 q7 4 15 1 M107 586 q7 4 15 1 M108 594 q7 4 14 1 M119 580 m2 0 q6 3 13 -1 M121 589 q6 3 11 -1" fill="none" stroke="#9d9178" strokeWidth="1.5" strokeLinecap="round" />
        <Foot x={111} side={-1} skin={skin} />
        <Foot x={129} side={1} skin={skin} />
        {/* Kurta: fitted to the waist, then falling straight to the knee. */}
        <path d="M106 121 Q120 130 134 121 C148 130 166 134 171 148 L160 196 C154 222 150 238 151 256 C158 292 164 330 164 360 C165 400 166 432 168 462 Q144 470 123 466 L120 450 L117 466 Q96 470 72 462 C74 432 75 400 76 360 C76 330 82 292 89 256 C90 238 86 222 80 196 L69 148 C74 134 92 130 106 121Z" fill="#33424f" />
        <path d="M150 140 C162 146 168 154 162 190 C154 222 150 238 151 256 C158 292 164 330 164 360 C165 400 166 432 168 462 L148 466 C150 400 146 320 140 260 C142 220 152 190 150 140Z" fill={SHADE} opacity="0.35" />
        <path d="M78 345 C77 380 76 420 74 460" fill="none" stroke={ROSE} strokeWidth="4" opacity="0.3" strokeLinecap="round" />
        <path d="M72 456 Q96 464 117 460 L120 444 L123 460 Q144 464 168 456" fill="none" stroke="#a8894f" strokeWidth="3.4" />
        <path d="M106 115 L106 123 Q120 134 134 123 L134 115 Q120 126 106 115Z" fill="#3c4d5b" />
        <path d="M106 115 Q120 127 134 115 M106 123 Q120 135 134 123 M120 129 L120 262" fill="none" stroke="#a8894f" strokeWidth="2.2" />
        <g fill="#d9b35a"><circle cx="124" cy="142" r="1.8" /><circle cx="124" cy="158" r="1.8" /><circle cx="124" cy="174" r="1.8" /></g>
        <path d="M92 250 q10 6 20 3 M148 250 q-10 6 -20 3 M96 330 q-6 40 -8 100 M144 330 q6 40 8 100" fill="none" stroke="#202d38" strokeWidth="2" strokeLinecap="round" />
        {/* Arms: three-quarter sleeves, old-gold cuffs, a thin bangle. */}
        <g>
          <path d="M70 252 L85 254 C82 284 79 308 76 330 L65 329 C66 304 68 278 70 252Z M170 252 L155 254 C158 284 161 308 164 330 L175 329 C174 304 172 278 170 252Z" fill={skin} />
          <path d="M88 136 C74 137 66 146 66 160 C62 196 64 232 68 264 L86 266 C87 232 90 200 94 172Z" fill="#3b4c5a" />
          <path d="M152 136 C166 137 174 146 174 160 C178 196 176 232 172 264 L154 266 C153 232 150 200 146 172Z" fill="#2c3945" />
          <path d="M68 260 L86 262 M172 260 L154 262" stroke="#a8894f" strokeWidth="4" />
          <path d="M88 140 C76 142 70 150 69 162 C66 192 67 224 70 250" fill="none" stroke={ROSE} strokeWidth="3" opacity="0.4" strokeLinecap="round" />
          <path d="M65 321 l11 1.5 M175 321 l-11 1.5" stroke="#e8c46a" strokeWidth="2.6" />
          <Hand x={70.5} y={329} side={-1} skin={skin} />
          <Hand x={169.5} y={329} side={1} skin={skin} />
        </g>
      </g>
    ),
  },
  // A full saree: pleats, border, pallu over her left shoulder.
  kusum: {
    crown: 58,
    body: (skin) => (
      <g transform="translate(-9.6 0) scale(1.08 1)">
        <Foot x={108} side={-1} skin={skin} />
        <Foot x={132} side={1} skin={skin} />
        <path d="M103 632 l5 0 M132 632 l5 0" stroke="#d9d3c4" strokeWidth="2.4" />
        {/* Blouse and shoulders. */}
        <path d="M105 144 Q120 156 135 144 C152 154 172 158 176 174 L162 214 L158 280 L82 280 L78 214 L64 174 C68 158 88 154 105 144Z" fill="#6e4a74" />
        {/* The saree from the waist down. */}
        <path d="M82 272 Q120 284 158 272 C172 310 174 350 172 380 C172 470 176 550 180 612 Q150 622 120 616 Q90 622 60 612 C64 550 68 470 68 380 C66 350 68 310 82 272Z" fill="#8e3b37" />
        <path d="M150 280 C172 312 174 350 172 380 C172 470 176 550 180 612 L152 618 C156 520 152 380 140 290Z" fill={SHADE} opacity="0.3" />
        <path d="M70 380 C70 460 68 540 63 606" fill="none" stroke={LAMP} strokeWidth="5" opacity="0.28" strokeLinecap="round" />
        <path d="M108 286 C104 390 98 500 94 614 L112 618 L116 300Z M126 290 C128 400 126 520 130 616 L146 618 C142 500 138 390 134 288Z" fill="#7a302e" />
        <path d="M108 286 C104 390 98 500 94 614 M117 290 C116 400 112 500 112 617 M126 290 C128 400 126 520 130 616 M134 288 C138 390 142 500 146 617" fill="none" stroke="#5e2423" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M61 596 Q90 606 120 600 Q150 606 179 596 L180 612 Q150 622 120 616 Q90 622 60 612Z" fill="#c98a2e" />
        <path d="M62 592 Q90 602 120 596 Q150 602 178 592 M80 608 l2 5 M100 611 l1 5 M140 611 l-1 5 M160 608 l-2 5" fill="none" stroke="#c98a2e" strokeWidth="2" />
        <path d="M82 272 Q120 284 158 272" fill="none" stroke="#c98a2e" strokeWidth="4" />
        {/* Left arm in front of the saree. */}
        <path d="M67 250 L84 252 C83 290 80 330 77 356 L66 355 C65 322 65 288 67 250Z" fill={skin} />
        <path d="M88 156 C72 158 63 166 62 182 C60 214 62 244 65 268 L86 270 C87 236 90 210 94 188Z" fill="#7a5480" />
        <path d="M65 263 L86 265" stroke="#c98a2e" strokeWidth="4" />
        <path d="M86 160 C72 162 66 172 66 184 C64 212 65 238 68 258" fill="none" stroke={LAMP} strokeWidth="3" opacity="0.4" strokeLinecap="round" />
        <path d="M66 343 l11 1 M66 348 l11 1" stroke="#e3b64f" strokeWidth="2.2" />
        <Hand x={71.5} y={355} side={-1} skin={skin} />
        {/* Right arm; the pallu falls over the top of it. */}
        <path d="M173 250 L156 252 C157 290 160 330 163 356 L174 355 C175 322 175 288 173 250Z" fill={skin} />
        <path d="M152 156 C168 158 177 166 178 182 C180 214 178 244 175 268 L154 270 C153 236 150 210 146 188Z" fill="#5f3f66" />
        <path d="M175 263 L154 265" stroke="#c98a2e" strokeWidth="4" />
        <path d="M174 343 l-11 1 M174 348 l-11 1" stroke="#e3b64f" strokeWidth="2.2" />
        <Hand x={168.5} y={355} side={1} skin={skin} />
        <path d="M137 148 C154 148 172 154 180 170 C182 190 178 214 172 232 C150 262 118 282 84 292 L80 270 C110 240 130 200 137 148Z" fill="#96403a" />
        <path d="M137 148 C130 200 110 240 80 270 L84 279 C118 250 140 204 148 150Z" fill="#c98a2e" />
        <path d="M143 151 C135 204 114 244 82 275" fill="none" stroke="#5e2423" strokeWidth="1.6" strokeDasharray="3 4" />
        <path d="M156 154 C150 206 130 248 92 282 M170 162 C168 206 148 248 108 282" fill="none" stroke="#c46a5c" strokeWidth="2" opacity="0.65" />
        <path d="M168 158 C180 170 182 190 178 212 C176 226 172 232 172 232 C172 206 172 180 160 156Z" fill={SHADE} opacity="0.3" />
        <path d="M105 146 Q116 188 130 176" fill="none" stroke="#1d1414" strokeWidth="2.4" strokeDasharray="0.5 4.4" strokeLinecap="round" />
      </g>
    ),
  },
  // A crumpled kurta and loose pyjama.
  anand: {
    crown: 18,
    body: (skin) => (
      <g>
        <path d="M84 400 L156 400 C156 470 150 540 140 606 L124 606 C124 550 123 490 120 456 C117 490 116 550 116 606 L100 606 C90 540 84 470 84 400Z" fill="#cfc6b2" />
        <path d="M120 456 C123 490 124 550 124 606 L140 606 C150 540 156 470 156 420 L140 420 C142 480 136 550 130 602 L129 500Z" fill={SHADE} opacity="0.2" />
        <path d="M94 470 q10 8 22 2 M92 520 q10 4 20 -4 M100 592 q8 5 16 0 M146 480 q-10 10 -20 4 M144 540 q-8 2 -16 -6 M140 592 q-8 5 -16 0" fill="none" stroke="#938a75" strokeWidth="1.6" strokeLinecap="round" />
        <Foot x={108} side={-1} skin={skin} />
        <Foot x={132} side={1} skin={skin} />
        <path d="M104 104 Q120 116 136 104 C156 110 180 114 184 134 L168 180 C166 250 170 350 176 436 Q150 448 124 440 L120 420 L116 442 Q90 450 66 434 C72 350 76 250 72 180 L56 134 C60 114 84 110 104 104Z" fill="#b9a98a" />
        <path d="M156 118 C172 126 178 134 168 180 C166 250 170 350 176 436 L152 444 C156 370 150 250 146 190Z" fill={SHADE} opacity="0.3" />
        <path d="M76 330 C74 370 72 400 69 430" fill="none" stroke={LAMP} strokeWidth="5" opacity="0.35" strokeLinecap="round" />
        {/* Open neck with one collar flap turned wrong. */}
        <path d="M107 106 L120 140 L133 106 Q120 116 107 106Z" fill="#9c6248" />
        <path d="M107 103 L101 116 L120 142 L114 116Z" fill="#cbbc9d" />
        <path d="M133 103 L145 110 L120 142 L126 118Z" fill="#a8987a" />
        <path d="M120 142 L121 250" stroke="#7d6e55" strokeWidth="2" />
        <circle cx="125" cy="168" r="2.2" fill="#6d5f48" /><circle cx="125" cy="210" r="2.2" fill="#6d5f48" />
        <path d="M86 212 q12 10 20 12 M92 262 q18 8 36 2 M150 246 q-10 16 -2 34 M100 300 q4 24 -8 44 M142 318 q-18 12 -6 28 M82 372 q18 12 34 8 M158 388 q-14 2 -24 16 M92 180 q8 8 6 20" fill="none" stroke="#7d6e55" strokeWidth="1.7" strokeLinecap="round" />
        {/* Arms: sleeves hanging loose, bunched at the elbow. */}
        <path d="M84 116 C66 118 54 128 52 144 C46 200 44 262 46 326 L68 327 C68 276 76 224 84 180 L90 140Z" fill="#c2b293" />
        <path d="M156 116 C174 118 186 128 188 144 C194 200 196 262 194 326 L172 327 C172 276 164 224 156 180 L150 140Z" fill="#a8987a" />
        <path d="M49 226 q10 10 19 8 M51 240 q8 2 14 -2 M48 318 L68 320 M191 226 q-10 10 -19 8 M189 240 q-8 2 -14 -2 M192 318 L172 320" fill="none" stroke="#7d6e55" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M78 122 C64 124 57 134 56 146 C50 200 48 260 49 316" fill="none" stroke={LAMP} strokeWidth="3.4" opacity="0.45" strokeLinecap="round" />
        <Hand x={57} y={327} side={-1} skin={skin} />
        <Hand x={183} y={327} side={1} skin={skin} />
      </g>
    ),
  },
  // Open shirt over a T-shirt, jeans, the camera hanging from its strap.
  rohit: {
    crown: 12,
    body: (skin) => (
      <g>
        <path d="M86 290 L154 290 C158 350 156 420 150 480 C148 530 144 570 142 606 L125 606 C125 560 124 520 124 480 C124 430 122 390 120 352 C118 390 116 430 116 480 C116 520 115 560 115 606 L98 606 C96 570 92 530 90 480 C84 420 82 350 86 290Z" fill="#3b5076" />
        <path d="M120 352 C122 390 124 430 124 480 L125 606 L142 606 C144 570 148 530 150 480 C156 420 158 350 154 300 L142 300 C144 380 140 480 134 600 L130 470Z" fill={SHADE} opacity="0.3" />
        <path d="M120 318 L120 352 M92 320 q10 16 24 14 M148 320 q-10 16 -24 14 M96 464 q10 6 18 0 M126 466 q10 6 18 0 M100 590 q8 4 14 0 M126 590 q8 4 14 0" fill="none" stroke="#24344f" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M89 330 C87 400 94 500 99 596" fill="none" stroke={LAMP} strokeWidth="4" opacity="0.25" strokeLinecap="round" />
        <Foot x={106} side={-1} skin={skin} />
        <Foot x={134} side={1} skin={skin} />
        {/* T-shirt, waistband, then the open shirt. */}
        <path d="M105 101 Q120 120 135 101 L170 116 L158 170 L155 296 L85 296 L82 170 L70 116Z" fill="#d8cdb8" />
        <path d="M105 101 Q120 120 135 101" fill="none" stroke="#9d917e" strokeWidth="3" />
        <path d="M85 290 L155 290 L155 302 L85 302Z" fill="#2c3d5c" />
        <rect x="114" y="291" width="12" height="10" rx="2" fill="#c9a04a" />
        <path d="M106 101 C88 106 64 110 60 126 L80 176 C86 220 82 276 78 316 Q92 322 108 316 C106 260 102 200 108 154 L112 110Z" fill="#8f3f36" />
        <path d="M134 101 C152 106 176 110 180 126 L160 176 C154 220 158 276 162 316 Q148 322 132 316 C134 260 138 200 132 154 L128 110Z" fill="#7a332e" />
        <path d="M106 101 L93 124 L108 124 L111 112Z M134 101 L147 124 L132 124 L129 112Z" fill="#a44c40" />
        <path d="M84 186 L104 188 M82 220 L103 222 M82 254 L104 256 M80 288 L106 290 M94 126 C92 180 92 250 92 318 M156 186 L136 188 M158 220 L137 222 M158 254 L136 256 M160 288 L134 290 M146 126 C148 180 148 250 148 318" fill="none" stroke="#e0a58a" strokeWidth="1" opacity="0.35" />
        {/* Arms: sleeves rolled to the elbow. */}
        <path d="M51 218 L72 220 C69 254 66 290 64 322 L51 321 C49 288 49 252 51 218Z" fill={skin} />
        <path d="M189 218 L168 220 C171 254 174 290 176 322 L189 321 C191 288 191 252 189 218Z" fill={skin} />
        <path d="M84 111 C68 113 58 122 56 138 C52 170 48 198 49 224 L73 228 C76 200 82 176 88 160 L92 130Z" fill="#9a463b" />
        <path d="M156 111 C172 113 182 122 184 138 C188 170 192 198 191 224 L167 228 C164 200 158 176 152 160 L148 130Z" fill="#6c2d29" />
        <path d="M49 214 L75 219 L73 230 L48 225Z M191 214 L165 219 L167 230 L192 225Z" fill="#a44c40" />
        <path d="M80 116 C68 119 61 128 60 140 C56 170 53 192 53 210" fill="none" stroke={LAMP} strokeWidth="3.4" opacity="0.4" strokeLinecap="round" />
        <Hand x={57.5} y={322} side={-1} skin={skin} />
        <Hand x={182.5} y={322} side={1} skin={skin} />
        {/* Strap from the left shoulder down to the camera at the right hip. */}
        <path d="M82 108 L96 103 L158 262 L146 268Z" fill="#20222b" />
        <path d="M89 108 L151 264" fill="none" stroke="#c98a2e" strokeWidth="1.3" strokeDasharray="4 4" />
        <g transform="rotate(8 154 282)">
          <rect x="137" y="266" width="36" height="27" rx="4" fill="#23252e" />
          <rect x="143" y="261" width="14" height="7" rx="2" fill="#3a3d49" />
          <circle cx="155" cy="280" r="10.5" fill="#4a4f5e" />
          <circle cx="155" cy="280" r="6.5" fill="#141a2e" />
          <circle cx="152.5" cy="277.5" r="2" fill="#9fb4d8" />
          <circle cx="142" cy="271" r="1.8" fill="#c94a36" />
        </g>
      </g>
    ),
  },
};

/** Neck, with the shadow the chin throws. */
function Neck({ f }: { f: Figure }) {
  return (
    <g>
      <path d="M99 170 L99 215 Q120 232 141 215 L141 170Z" fill={f.skin} />
      <path d="M99 172 Q120 214 141 172 L141 196 Q120 214 99 190Z" fill={f.skinDark} />
    </g>
  );
}

/** Ears, face and everything over it. */
function Head({ f, id, mood, mouth }: { f: Figure; id: string; mood: Mood; mouth: Mouth }) {
  return (
    <g>
      <clipPath id={`${id}head`}><path d={f.head} /></clipPath>
      <g fill={f.skin}>
        <ellipse cx="70" cy="132" rx="8" ry="14" />
        <ellipse cx="170" cy="132" rx="8" ry="14" fill={f.skinDark} />
      </g>
      <path d={f.head} fill={f.skin} />
      <g clipPath={`url(#${id}head)`}>
        <path d="M150 40 C138 92 166 112 152 148 C144 176 130 188 112 204 L200 210 L200 40Z" fill={SHADE} opacity="0.2" />
        <path d="M64 92 C74 130 72 160 100 196 L40 200 L40 90Z" fill={LAMP} opacity="0.28" />
        <ellipse cx="88" cy="148" rx="14" ry="9" fill="#d9603f" opacity="0.16" />
        <ellipse cx="150" cy="148" rx="13" ry="9" fill="#a03a30" opacity="0.14" />
      </g>
      {f.skinDetail}
      <Face mood={mood} look={f.look} mouth={mouth} />
      {f.front}
    </g>
  );
}

function figure(suspectId: string) {
  const known = Object.hasOwn(FIGURES, suspectId) ? suspectId : 'rohit';
  return { f: FIGURES[known]!, standing: STANDING[known]! };
}

/** The half figure, shared by the framed portrait and the large bust. */
function HalfFigure({ f, id, mood, mouth }: { f: Figure; id: string; mood: Mood; mouth: Mouth }) {
  return (
    <g className="ch-breathe ch-bust">
      <g className="ch-head">{f.back}</g>
      <Neck f={f} />
      {f.body}
      <g className="ch-head"><Head f={f} id={id} mood={mood} mouth={mouth} /></g>
    </g>
  );
}

const named = (label?: string) => (label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true });

export function Portrait({ suspectId, mood, label }: { suspectId: string; mood: Mood; label?: string }) {
  const id = useId();
  const { f } = figure(suspectId);
  return (
    <svg className="portrait" viewBox="0 0 240 300" data-suspect={suspectId} data-mood={mood} {...named(label)}>
      <defs>
        <radialGradient id={`${id}glow`} cx="0.08" cy="0.42" r="0.95">
          <stop offset="0" stopColor="#a8682a" />
          <stop offset="0.45" stopColor="#4a3147" />
          <stop offset="1" stopColor="#161c33" />
        </radialGradient>
        <clipPath id={`${id}frame`}><path d="M6 300 L6 108 C6 46 62 4 120 4 C178 4 234 46 234 108 L234 300Z" /></clipPath>
      </defs>
      <path d="M6 300 L6 108 C6 46 62 4 120 4 C178 4 234 46 234 108 L234 300Z" fill={`url(#${id}glow)`} />
      <g clipPath={`url(#${id}frame)`}>
        <HalfFigure f={f} id={id} mood={mood} mouth="rest" />
      </g>
      <path d="M6 300 L6 108 C6 46 62 4 120 4 C178 4 234 46 234 108 L234 300" fill="none" stroke="#7a4a26" strokeWidth="7" />
      <path d="M12 300 L12 108 C12 50 64 10 120 10 C176 10 228 50 228 108 L228 300" fill="none" stroke="#c8913c" strokeWidth="1.5" opacity="0.6" />
    </svg>
  );
}

export function Bust({ suspectId, mood, mouth = 'rest', speaking = false, label }: {
  suspectId: string; mood: Mood; mouth?: Mouth; speaking?: boolean; label?: string;
}) {
  const id = useId();
  const { f } = figure(suspectId);
  return (
    <svg className={speaking ? 'bust ch-speaking' : 'bust'} viewBox="0 -6 240 306" data-suspect={suspectId} data-mood={mood} data-mouth={mouth} {...named(label)}>
      <HalfFigure f={f} id={id} mood={mood} mouth={mouth} />
    </svg>
  );
}

/** Head to toe in a 240 x 640 box with the feet at (120, 636), for drawing inside a scene. */
export function FullBody({ suspectId, mood, mouth = 'rest', speaking = false }: {
  suspectId: string; mood: Mood; mouth?: Mouth; speaking?: boolean;
}) {
  const id = useId();
  const { f, standing } = figure(suspectId);
  // Puts the face of the 240 x 300 drawing (centre line x = 120, crown y = 56) onto the standing body.
  const head = `translate(${120 * (1 - HEAD_SCALE)} ${standing.crown - 56 * HEAD_SCALE}) scale(${HEAD_SCALE})`;
  return (
    <g className={speaking ? 'full-body ch-speaking' : 'full-body'} data-suspect={suspectId} data-mood={mood} data-mouth={mouth}>
      <ellipse cx="120" cy="635" rx="70" ry="9" fill="#0b0714" opacity="0.4" />
      <ellipse cx="120" cy="635" rx="42" ry="5" fill="#0b0714" opacity="0.4" />
      <g className="ch-breathe ch-standing">
        <g transform={head}>
          <g className="ch-head">{f.back}</g>
          <Neck f={f} />
        </g>
        {standing.body(f.skin)}
        <g transform={head}>
          <g className="ch-head"><Head f={f} id={id} mood={mood} mouth={mouth} /></g>
        </g>
      </g>
    </g>
  );
}
