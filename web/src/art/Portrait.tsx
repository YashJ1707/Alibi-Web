// Half portraits, lit from the left by one lamp. One base figure per suspect; only the face changes.
import { useId } from 'react';
import type { ReactNode } from 'react';
import type { Mood } from '../../../engine/view.ts';
import { Face } from './Face.tsx';
import type { FaceStyle } from './Face.tsx';

const SHADE = '#1c1233';
const LAMP = '#ffc46b';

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
      <path d="M44 300 C47 253 61 232 94 218 C70 240 62 266 62 300Z" fill={LAMP} opacity="0.3" />
      {/* Stand collar and placket with a thin green piping. */}
      <path d="M99 201 L101 216 Q120 230 139 216 L141 201 Q120 214 99 201Z" fill="#3c4d5b" />
      <path d="M99 201 Q120 215 141 201 M101 216 Q120 230 139 216" fill="none" stroke="#4f9a6a" strokeWidth="2.6" />
      <path d="M120 224 L120 300" stroke="#4f9a6a" strokeWidth="2.6" />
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

export function Portrait({ suspectId, mood, label }: { suspectId: string; mood: Mood; label?: string }) {
  const id = useId();
  const f = FIGURES[suspectId] ?? rohit;
  return (
    <svg className="portrait" viewBox="0 0 240 300" data-suspect={suspectId} data-mood={mood}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <defs>
        <radialGradient id={`${id}glow`} cx="0.08" cy="0.42" r="0.95">
          <stop offset="0" stopColor="#a8682a" />
          <stop offset="0.45" stopColor="#4a3147" />
          <stop offset="1" stopColor="#161c33" />
        </radialGradient>
        <clipPath id={`${id}head`}><path d={f.head} /></clipPath>
        <clipPath id={`${id}frame`}><path d="M6 300 L6 108 C6 46 62 4 120 4 C178 4 234 46 234 108 L234 300Z" /></clipPath>
      </defs>
      <path d="M6 300 L6 108 C6 46 62 4 120 4 C178 4 234 46 234 108 L234 300Z" fill={`url(#${id}glow)`} />
      <g clipPath={`url(#${id}frame)`}>
        {f.back}
        {/* Neck, with the shadow the chin throws. */}
        <path d="M99 170 L99 208 Q120 226 141 208 L141 170Z" fill={f.skin} />
        <path d="M99 172 Q120 214 141 172 L141 196 Q120 214 99 190Z" fill={f.skinDark} />
        {f.body}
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
        <Face mood={mood} look={f.look} />
        {f.front}
      </g>
      <path d="M6 300 L6 108 C6 46 62 4 120 4 C178 4 234 46 234 108 L234 300" fill="none" stroke="#7a4a26" strokeWidth="7" />
      <path d="M12 300 L12 108 C12 50 64 10 120 10 C176 10 228 50 228 108 L228 300" fill="none" stroke="#c8913c" strokeWidth="1.5" opacity="0.6" />
    </svg>
  );
}
