// A case nobody was charged with: the file goes into the cabinet, the drawer shuts, the lamp goes out.
import { BRASS, BRASS_LIT, WOOD, WOOD_DARK, WOOD_LIT, range } from '../scene/bits.tsx';
import { COLD, play } from './timing.ts';
import { Seal } from './Seal.tsx';

function DrawerFront({ y }: { y: number }) {
  return (
    <g>
      <path d={`M578 ${y} H1022 V${y + 204} H578Z`} fill="#5d6a6b" /><path d={`M578 ${y} H1022 V${y + 8} H578Z`} fill="#8b9a99" /><path d={`M596 ${y + 20} H1004 V${y + 186} H596Z`} fill="none" stroke="#465253" strokeWidth="4" />
      <path d={`M730 ${y + 48} h140 v48 h-140Z`} fill={BRASS} /><path d={`M738 ${y + 56} h124 v32 h-124Z`} fill="#efe3c6" /><path d={`M756 ${y + 72} h88`} stroke="#594a37" strokeWidth="6" opacity="0.6" />
      <path d={`M742 ${y + 128} q58 40 116 0 v14 q-58 40 -116 0Z`} fill={BRASS_LIT} stroke="#7a5220" strokeWidth="3" />
    </g>
  );
}

export function ColdCase({ id }: { id: string }) {
  return (
    <g>
      <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b3a56" /><stop offset="1" stopColor="#2a2840" /></linearGradient>
      <rect x="-80" y="-60" width="1760" height="1020" fill={`url(#${id}-wall)`} /><path d="M-80 770 H1680 V960 H-80Z" fill={WOOD_DARK} /><path d="M-80 752 H1680 V772 H-80Z" fill="#1c1a2c" />
      {/* A window on the night, and shelves of other files. */}
      <path d="M130 100 H430 V500 H130Z" fill={WOOD_DARK} /><path d="M148 118 H412 V482 H148Z" fill="#1d2747" /><circle cx="342" cy="196" r="34" fill="#e8e2cc" opacity="0.85" /><path d="M148 440 l50 -40 l40 24 h60 v-44 h50 v40 h64 V482 H148Z" fill="#121830" /><path d="M280 118 V482 M148 300 H412" stroke={WOOD_DARK} strokeWidth="12" /><path d="M116 496 H444 V516 H116Z" fill={WOOD} />
      <path d="M1160 120 H1540 V752 H1160Z" fill={WOOD_DARK} /><path d="M1180 140 H1520 V322 H1180Z M1180 344 H1520 V526 H1180Z M1180 548 H1520 V736 H1180Z" fill="#171325" />
      {range(3).map((r) => range(8).map((i) => <path key={`${r}${i}`} d={`M${1192 + i * 40} ${322 + r * 204 + (r === 2 ? 10 : 0)} v${-120 - ((i * 7 + r * 5) % 5) * 9} h32 V${322 + r * 204 + (r === 2 ? 10 : 0)}Z`} fill={['#8a6a45', '#6f4038', '#a88b5c', '#4c5571'][(i + r) % 4]} />))}
      {/* The cabinet. */}
      <path d="M560 280 H1052 V900 H560Z" fill="#0b0714" opacity="0.35" transform="translate(18 10)" /><path d="M556 268 H1044 V920 H556Z" fill="#465253" /><path d="M546 256 H1054 V280 H546Z" fill="#7a8988" />
      <DrawerFront y={510} /><DrawerFront y={728} />
      <path d="M578 292 H1022 V496 H578Z" fill="#14121d" />
      {/* The file goes in behind the front of the open drawer. */}
      <g className="finale-gone" style={{ transformOrigin: '800px 292px', ...play('inside', COLD.drawer, COLD.shut - COLD.drawer, 'ease-in') }}>
        <path d="M590 292 H1010 L1040 420 V560 H560 V420Z" fill="#201d2b" />{range(5).map((i) => <path key={i} d={`M${596 - i * 6} ${326 + i * 18} H${1004 + i * 6} V520 H${596 - i * 6}Z`} fill={['#7d5f3c', '#8f7048', '#6f5434', '#987a50', '#836440'][i]} stroke="#4a3622" strokeWidth="2" />)}
        <g style={play('file', COLD.file, COLD.away - COLD.file, 'ease-in-out')}>
          <path d="M632 398 h110 l12 -22 h120 l12 22 h82 V640 H632Z" fill="#cfa869" stroke="#8a6535" strokeWidth="3" /><path d="M650 392 H950 V600 H650Z" fill="#f1e6cc" /><path d="M632 412 H968 V640 H632Z" fill="#c1985a" stroke="#8a6535" strokeWidth="3" /><path d="M632 452 H968" stroke="#8e2a20" strokeWidth="7" /><path d="M800 452 l-26 -16 v32Z M800 452 l26 -16 v32Z" fill="#8e2a20" />
        </g>
      </g>
      <g className="finale-drawer" style={{ transformOrigin: '800px 394px', ...play('drawer', COLD.drawer, COLD.shut - COLD.drawer, 'cubic-bezier(0.5, 0, 0.8, 0.8)') }}><DrawerFront y={292} /></g>
      {/* The lamp on top. */}
      <path d="M936 256 q4 -20 44 -20 q40 0 44 20Z" fill={BRASS} /><path d="M980 236 Q1000 170 950 130" fill="none" stroke={BRASS} strokeWidth="9" /><path d="M880 172 Q890 104 952 104 Q990 112 986 146Z" fill={WOOD_LIT} /><path d="M898 150 Q912 116 948 114" stroke="#d9a878" strokeWidth="5" fill="none" strokeLinecap="round" />
      <rect x="-80" y="-60" width="1760" height="1020" fill="#0b0d1c" fillOpacity="0.62" style={play('in', COLD.lamp, 260, 'ease-out')} />
      <g className="finale-gone" style={play('out', COLD.lamp, 260, 'ease-out')}>
        <radialGradient id={`${id}-lit`}><stop offset="0" stopColor="#ffd590" stopOpacity="0.75" /><stop offset="0.35" stopColor="#f4b45c" stopOpacity="0.28" /><stop offset="1" stopColor="#f4b45c" stopOpacity="0" /></radialGradient>
        <circle cx="930" cy="190" r="560" fill={`url(#${id}-lit)`} /><path d="M880 172 L986 146 Q960 186 906 192 Q886 190 880 172Z" fill="#fff0c0" />
      </g>
      <g transform="translate(800 612) rotate(-5)"><g className="finale-mid" style={play('seal', COLD.seal - 230, 330, 'ease-in')}><Seal over={['CASE']} word="UNSOLVED" wax="grey" /></g></g>
    </g>
  );
}
