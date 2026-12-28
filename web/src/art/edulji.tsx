// The master of the house: a grand white moustache and an old velvet jacket.
import { Hand, LAMP, SHADE } from './parts.tsx';
import type { Figure, Standing } from './parts.tsx';

const VELVET = { lit: '#a23d50', mid: '#74263b', deep: '#481528' };
const SATIN = '#26202c';

export const edulji: Figure = {
  skin: '#d9a57e',
  skinDark: '#ad7355',
  head: 'M120 54 C156 54 175 78 175 116 C175 146 173 166 160 182 C149 195 135 201 120 201 C105 201 91 195 80 182 C67 166 65 146 65 116 C65 78 84 54 120 54Z',
  look: { brow: '#e4dfe0', browWeight: 7, lip: '#a0544c', iris: '#4a3222' },
  back: <path d="M62 144 C48 120 52 88 70 78 L170 78 C188 88 192 120 178 144 L172 160 H68Z" fill="#cfcacd" />,
  body: (
    <g>
      <path d="M12 300 C14 252 38 230 92 215 L120 210 L148 215 C202 230 226 252 228 300Z" fill={VELVET.mid} />
      <path d="M12 300 C14 256 34 236 72 222 C46 246 34 270 34 300Z" fill={VELVET.lit} /><path d="M176 224 C214 238 226 258 228 300 H188 C194 270 190 244 176 224Z" fill={VELVET.deep} />
      <path d="M94 208 L120 300 L146 208Z" fill="#f6f1e8" /><path d="M100 212 Q120 230 140 212 L146 244 Q132 262 120 300 Q108 262 94 244Z" fill="#c49a45" /><path d="M104 222 Q118 240 116 280 M136 222 Q124 240 124 280" fill="none" stroke="#8a6424" strokeWidth="2.4" /><circle cx="120" cy="246" r="5" fill="#fbf4e8" stroke="#8a6424" />
      <path d="M98 194 Q120 210 142 194 L141 214 Q120 228 99 214Z" fill="#fff" />
      {/* A quilted shawl collar. */}
      <path d="M95 205 C70 222 74 260 108 300 H80 C50 262 52 230 86 210Z M145 205 C170 222 166 260 132 300 H160 C190 262 188 230 154 210Z" fill={SATIN} />
      <path d="M66 232 L90 262 M64 250 L96 288 M72 220 L82 238 M88 226 L62 256 M82 252 L68 274 M92 274 L80 294 M174 232 L150 262 M176 250 L144 288 M168 220 L158 238 M152 226 L178 256 M158 252 L172 274 M148 274 L160 294" stroke="#5b5168" strokeWidth="1.6" />
      <path d="M40 262 q8 14 4 38 M200 262 q-8 14 -4 38" fill="none" stroke={VELVET.deep} strokeWidth="2.6" />
    </g>
  ),
  skinDetail: (
    <g fill="none" stroke="#8a5038" strokeLinecap="round" opacity="0.6">
      <path d="M92 90 Q120 82 148 90 M98 79 Q120 73 142 79 M106 69 Q120 66 134 69" strokeWidth="1.7" />
      <path d="M83 136 Q98 148 111 136 M129 136 Q142 148 157 136 M80 120 l-6 -3 M80 127 l-6 3 M160 120 l6 -3 M160 127 l6 3" strokeWidth="1.6" />
      <path d="M100 190 Q120 198 140 190" strokeWidth="1.8" /><ellipse cx="86" cy="152" rx="10" ry="7" fill="#d2664e" stroke="none" opacity="0.4" /><ellipse cx="154" cy="152" rx="10" ry="7" fill="#d2664e" stroke="none" opacity="0.4" />
    </g>
  ),
  front: (
    <g>
      {/* Bald above, and generous at the sides. */}
      <path d="M66 82 C48 90 48 128 62 152 C72 158 78 148 76 134 C74 116 76 100 82 88Z M174 82 C192 90 192 128 178 152 C168 158 162 148 164 134 C166 116 164 100 158 88Z" fill="#ece8e8" /><path d="M66 96 Q58 116 66 142 M74 96 Q68 114 72 136 M174 96 Q182 116 174 142 M166 96 Q172 114 168 136" fill="none" stroke="#a8a0a6" strokeWidth="2" strokeLinecap="round" />
      <path d="M88 70 Q102 60 118 60" fill="none" stroke="#fff3da" strokeWidth="5" opacity="0.6" strokeLinecap="round" />
      <path d="M120 156 C108 150 92 156 82 166 C74 172 66 168 64 160 C60 174 72 184 88 180 C102 178 114 172 120 165 C126 172 138 178 152 180 C168 184 180 174 176 160 C174 168 166 172 158 166 C148 156 132 150 120 156Z" fill="#f3efee" stroke="#a8a0a6" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M112 162 Q98 164 86 172 M106 158 Q94 160 82 170 M128 162 Q142 164 154 172 M134 158 Q146 160 158 170" fill="none" stroke="#b9b1b6" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  ),
};

export const eduljiStanding: Standing = {
  crown: 30,
  sleeves: { y: 126, out: 46, lit: VELVET.lit, dark: VELVET.deep, trim: SATIN, to: 'wrist' },
  body: (skin, cuffed) => (
    <g>
      <path d="M80 400 H160 L152 616 H126 L120 450 L114 616 H88Z" fill="#4b4656" /><path d="M120 450 L126 616 H152 L160 400 H142 L138 610Z" fill={SHADE} opacity="0.4" />
      <path d="M86 612 h28 v20 q-22 8 -36 0 q0 -12 8 -20Z M126 612 h28 q8 8 8 20 q-14 8 -36 0Z" fill={VELVET.deep} /><path d="M88 622 q8 -7 16 0 M136 622 q8 -7 16 0" fill="none" stroke="#c49a45" strokeWidth="2.4" />
      <path d="M102 116 Q120 128 138 116 C162 122 188 128 192 148 L180 220 C188 290 186 360 184 424 Q120 440 56 424 C54 360 52 290 60 220 L48 148 C52 128 78 122 102 116Z" fill={VELVET.mid} />
      <path d="M160 122 C182 128 190 136 180 220 C188 290 186 360 184 424 L154 430 C164 330 164 220 150 130Z" fill={VELVET.deep} opacity="0.75" /><path d="M64 230 C58 300 58 360 60 416" fill="none" stroke={VELVET.lit} strokeWidth="6" strokeLinecap="round" />
      <path d="M103 114 L120 262 L137 114 Q120 126 103 114Z" fill="#f6f1e8" /><path d="M105 124 Q120 136 135 124 L136 146 L120 200 L104 146Z" fill="#c49a45" /><circle cx="120" cy="146" r="3" fill="#fbf4e8" /><path d="M105 108 Q120 120 135 108 L136 122 Q120 134 104 122Z" fill="#fff" />
      <path d="M103 116 C84 134 88 200 118 274 L106 278 C70 216 68 146 92 120Z M137 116 C156 134 152 200 122 274 L134 278 C170 216 172 146 148 120Z" fill={SATIN} /><path d="M84 140 L96 162 M80 162 L100 192 M84 190 L106 224 M98 138 L80 168 M94 170 L84 196 M102 204 L92 226 M156 140 L144 162 M160 162 L140 192 M156 190 L134 224 M142 138 L160 168 M146 170 L156 196 M138 204 L148 226" stroke="#5b5168" strokeWidth="1.4" />
      <path d="M100 292 h40 M100 330 h40" stroke={SATIN} strokeWidth="5" /><g fill="none" stroke={SATIN} strokeWidth="3"><circle cx="97" cy="292" r="5" /><circle cx="143" cy="292" r="5" /><circle cx="97" cy="330" r="5" /><circle cx="143" cy="330" r="5" /></g><path d="M120 276 V430" stroke={VELVET.deep} strokeWidth="2.4" />
      <path d="M66 346 h30 v8 h-30Z M144 346 h30 v8 h-30Z" fill={SATIN} />
      {!cuffed && (
        <g>
          <path d="M82 126 C62 128 48 140 46 158 C40 214 40 272 42 330 H68 C68 280 76 226 88 184Z" fill={VELVET.lit} /><path d="M158 126 C178 128 192 140 194 158 C200 214 200 272 198 330 H172 C172 280 164 226 152 184Z" fill={VELVET.deep} /><path d="M41 316 h28 v14 h-28Z M171 316 h28 v14 h-28Z" fill={SATIN} />
          <path d="M46 248 l14 -3 l1 18 l-14 2Z" fill={VELVET.mid} stroke="#d9b98a" strokeWidth="1.4" strokeDasharray="3 2.4" /><path d="M58 170 C52 210 51 234 52 244" fill="none" stroke={LAMP} strokeWidth="3" opacity="0.35" strokeLinecap="round" />
          <Hand x={55} y={332} side={-1} skin={skin} /><Hand x={185} y={332} side={1} skin={skin} />
        </g>
      )}
    </g>
  ),
};
