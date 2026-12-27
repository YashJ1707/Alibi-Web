// Deshmukh Wada at night. Scenery only: nothing drawn here is evidence or depends on the case.

const WOOD = '#5b3520';
const WOOD_LIT = '#8a5530';
const WOOD_DARK = '#361f17';

const PILLARS = [78, 204, 330, 456, 582, 708, 824, 934];
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function Window({ x, id, lit = false }: { x: number; id: string; lit?: boolean }) {
  return (
    <g transform={`translate(${x} 176)`}>
      <path d="M-6 100 L-6 34 Q-6 -8 35 -12 Q76 -8 76 34 L76 100Z" fill={WOOD_DARK} />
      <path d="M2 96 L2 36 Q4 4 35 0 Q66 4 68 36 L68 96Z" fill={lit ? `url(#${id}-study)` : '#111730'} />
      {lit ? (
        <g stroke="#4a2a18" strokeWidth="3" fill="none">
          <path d="M19 6 V96 M35 1 V96 M51 6 V96 M2 38 H68 M2 68 H68" />
        </g>
      ) : (
        <g>
          <path d="M4 36 Q6 6 34 3 V96 H4Z" fill={WOOD} />
          <path d="M36 3 Q64 6 66 36 V96 H36Z" fill="#4a2b1c" />
          <path d="M10 40 H28 V62 H10Z M10 70 H28 V90 H10Z M42 40 H60 V62 H42Z M42 70 H60 V90 H42Z" fill="none" stroke={WOOD_DARK} strokeWidth="2.5" />
        </g>
      )}
      <path d="M-10 100 H80 V108 H-10Z" fill={WOOD_LIT} />
    </g>
  );
}

function Toran({ from, to, y, sag }: { from: number; to: number; y: number; sag: number }) {
  const at = (t: number) => ({ x: from + (to - from) * t, y: y + sag * 4 * t * (1 - t) });
  return (
    <g>
      {range(5).map((i) => {
        const p = at((i + 0.5) / 5);
        return <path key={`l${i}`} d={`M${p.x} ${p.y} q7 10 0 24 q-7 -14 0 -24Z`} fill="#3f6b3a" />;
      })}
      {range(19).map((i) => {
        const p = at(i / 18);
        return <circle key={i} cx={p.x} cy={p.y} r="4.6" fill={i % 3 === 0 ? '#f0b829' : '#e0701f'} />;
      })}
    </g>
  );
}

export function Wada({ id }: { id: string }) {
  return (
    <svg className="wada-art" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" role="img"
      aria-label="Deshmukh Wada at night: a two-storey house around a courtyard, with a half-built wedding mandap and marigold strings.">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1022" />
          <stop offset="1" stopColor="#27305a" />
        </linearGradient>
        <linearGradient id={`${id}-study`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd98a" />
          <stop offset="1" stopColor="#d08a2e" />
        </linearGradient>
        <radialGradient id={`${id}-lamp`}>
          <stop offset="0" stopColor="#ffbe55" stopOpacity="0.55" />
          <stop offset="0.35" stopColor="#f09a35" stopOpacity="0.22" />
          <stop offset="1" stopColor="#f09a35" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-dusk`} cx="0.5" cy="0.62" r="0.75">
          <stop offset="0.45" stopColor="#0b1022" stopOpacity="0" />
          <stop offset="1" stopColor="#0b1022" stopOpacity="0.72" />
        </radialGradient>
      </defs>

      <rect width="1000" height="600" fill={`url(#${id}-sky)`} />
      <g fill="#cdd6f4">
        {range(46).map((i) => <circle key={i} cx={(i * 211) % 997} cy={(i * 67) % 120 + 6} r={i % 7 === 0 ? 1.8 : 0.9} opacity={0.35 + (i % 4) * 0.15} />)}
      </g>
      {/* Parvati hill and the old city roofs. */}
      <path d="M0 190 Q60 120 130 92 L150 92 Q230 130 300 190Z" fill="#171e3b" />
      <path d="M128 92 h26 v-14 h-6 l-7 -22 l-7 22 h-6Z" fill="#171e3b" />
      <path d="M680 180 l40 -34 l34 30 h30 v-24 h50 v20 l40 -30 l50 38 h40 v-16 h36 v60 H680Z" fill="#171e3b" />

      {/* House walls. */}
      <path d="M56 140 H712 V506 H56Z" fill="#3a2b3c" />
      <path d="M712 214 H956 V506 H712Z" fill="#332739" />
      <path d="M56 140 H712 V172 H56Z" fill="#241a2c" />

      {/* Tiled roof. */}
      <path d="M30 150 L92 74 H678 L738 150Z" fill="#6a2f27" />
      <g stroke="#43201d" strokeWidth="3" fill="none">
        <path d="M77 93 H693 M62 111 H708 M47 130 H723" />
        {range(32).map((i) => <path key={i} d={`M${96 + i * 18.8} 74 L${34 + i * 22.6} 150`} />)}
      </g>
      <path d="M88 74 H682" stroke="#94493a" strokeWidth="7" strokeLinecap="round" />
      <path d="M30 150 H738 V160 H30Z" fill={WOOD_DARK} />
      {range(36).map((i) => <path key={i} d={`M${34 + i * 19.6} 160 h10 l-5 11Z`} fill={WOOD} />)}

      {/* Terrace: parapet, water tank, the stair head. */}
      <path d="M806 178 v20 M866 178 v20" stroke="#20253f" strokeWidth="7" />
      <path d="M794 118 h84 v62 q-42 12 -84 0Z" fill="#333a60" />
      <ellipse cx="836" cy="118" rx="42" ry="9" fill="#4a5280" />
      <ellipse cx="836" cy="114" rx="13" ry="4" fill="#5d6696" />
      <path d="M794 138 q42 12 84 0 M794 158 q42 12 84 0" stroke="#242a4a" strokeWidth="2" fill="none" />
      <path d="M800 120 v60" stroke="#8a6f5a" strokeWidth="3" opacity="0.6" />
      <path d="M712 196 H956 V214 H712Z" fill="#6b5560" />
      {range(12).map((i) => <path key={i} d={`M${718 + i * 20} 214 h12 v22 h-12Z`} fill="#4c3b4a" />)}
      <path d="M712 236 H956 V248 H712Z" fill="#6b5560" />

      {/* First floor windows. The wide lit one is the study. */}
      <Window id={id} x={104} />
      <Window id={id} x={230} />
      <Window id={id} x={382} lit />
      <Window id={id} x={520} />
      <Window id={id} x={614} />
      <path d="M760 262 h44 v48 h-44Z M864 262 h44 v48 h-44Z" fill="#141a33" stroke={WOOD_DARK} strokeWidth="6" />

      {/* Gallery railing. */}
      <path d="M50 290 H962 V298 H50Z" fill={WOOD_LIT} />
      {range(61).map((i) => <path key={i} d={`M${60 + i * 15} 298 q6 9 0 14 q-6 5 0 14 h4 q6 -9 0 -14 q-6 -5 0 -14Z`} fill={WOOD} />)}
      <path d="M46 326 H966 V346 H46Z" fill={WOOD_DARK} />
      <path d="M46 326 H966 V330 H46Z" fill={WOOD_LIT} />

      {/* Ground floor bays. */}
      {PILLARS.slice(0, -1).map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M0 346 H126 V500 H0Z" fill="#1b1426" />
          <path d="M8 500 V398 Q10 382 24 382 Q22 366 40 368 Q46 354 63 354 Q80 354 86 368 Q104 366 102 382 Q116 382 118 398 V500Z" fill="#2b1d30" />
          <path d="M8 398 Q10 382 24 382 Q22 366 40 368 Q46 354 63 354 Q80 354 86 368 Q104 366 102 382 Q116 382 118 398" fill="none" stroke={WOOD_LIT} strokeWidth="3" />
        </g>
      ))}

      {/* Kitchen: an open door with the stove glow behind it. */}
      <path d="M112 500 V388 h62 v112Z" fill="#8a4b22" />
      <path d="M120 500 V396 h46 v104Z" fill="#c97b2c" />
      <path d="M120 396 h16 v104 h-16Z" fill={WOOD} />
      <path d="M142 500 q-2 -22 16 -22 q18 0 16 22Z" fill="#3b2016" />
      <path d="M150 478 q8 -14 0 -26 q14 10 8 26Z" fill="#ffcf70" opacity="0.8" />
      <path d="M106 380 h74 v10 h-74Z" fill={WOOD_LIT} />

      {/* Stairs up to the study. */}
      {range(8).map((i) => <path key={i} d={`M${222 + i * 12} ${486 - i * 17} h${92 - i * 12} v17 h-${92 - i * 12}Z`} fill={i % 2 ? '#3c2a36' : '#48323c'} />)}
      <path d="M222 470 L314 342" stroke={WOOD_LIT} strokeWidth="5" />

      {/* Inner doors. */}
      {[364, 616].map((x) => (
        <g key={x}>
          <path d={`M${x} 500 V386 h58 v114Z`} fill={WOOD_DARK} />
          <path d={`M${x + 6} 500 V392 h22 v108Z M${x + 30} 500 V392 h22 v108Z`} fill={WOOD} />
          <circle cx={x + 25} cy="448" r="3" fill="#c8913c" />
          <circle cx={x + 33} cy="448" r="3" fill="#c8913c" />
        </g>
      ))}

      {/* Washing corner: line of haldi-yellow clothes and a basket. */}
      <path d="M720 378 Q766 392 812 376" stroke="#a9967c" strokeWidth="2" fill="none" />
      <path d="M728 381 h24 l-3 46 q-9 6 -18 0Z" fill="#d9a62f" />
      <path d="M758 386 h20 l2 34 q-12 6 -22 0Z" fill="#e8c35a" />
      <path d="M784 383 h18 l-1 52 q-8 5 -16 0Z" fill="#c78f27" />
      <path d="M738 462 h54 l-8 38 h-38Z" fill="#8a6532" />
      <path d="M742 472 h46 M744 484 h42" stroke="#5f431f" strokeWidth="2.5" />
      <path d="M740 462 q10 -16 24 -6 q16 -12 30 6Z" fill="#dcaa35" />

      {/* Back door to the lane, narrow. */}
      <path d="M854 500 V398 q0 -12 26 -14 q26 2 26 14 V500Z" fill={WOOD_DARK} />
      <path d="M861 500 V402 h38 v98Z" fill="#4a2b1c" />
      <path d="M874 402 V500 M887 402 V500" stroke={WOOD_DARK} strokeWidth="2" />
      <path d="M866 436 h26 v6 h-26Z" fill="#9a8a72" />

      {/* Carved pillars with brackets and stone bases. */}
      {PILLARS.map((x) => (
        <g key={x}>
          <path d={`M${x - 36} 346 q28 2 28 30 h16 q0 -28 28 -30Z`} fill={WOOD} />
          <path d={`M${x - 8} 372 h16 v118 h-16Z`} fill={WOOD} />
          <path d={`M${x - 8} 372 h5 v118 h-5Z`} fill={x < 500 ? '#4a2a1a' : WOOD_LIT} />
          <path d={`M${x + 3} 372 h5 v118 h-5Z`} fill={x < 500 ? WOOD_LIT : '#4a2a1a'} />
          <path d={`M${x - 13} 372 h26 v9 h-26Z M${x - 12} 474 h24 v7 h-24Z`} fill={WOOD_LIT} />
          <path d={`M${x - 14} 490 h28 l4 14 h-36Z`} fill="#77707c" />
        </g>
      ))}

      {PILLARS.slice(0, -1).map((x, i) => <Toran key={x} from={x} to={PILLARS[i + 1]!} y={350} sag={17} />)}

      {/* Courtyard floor in stone flags. */}
      <path d="M0 504 H1000 V600 H0Z" fill="#453a4c" />
      <g stroke="#2f2739" strokeWidth="2.5" fill="none">
        <path d="M0 522 H1000 M0 548 H1000 M0 582 H1000" />
        {range(15).map((i) => <path key={i} d={`M${40 + i * 66} 504 L${-200 + i * 100} 600`} />)}
      </g>
      <path d="M0 504 H1000" stroke="#8b7f88" strokeWidth="4" />

      {/* Tulsi vrindavan. */}
      <path d="M246 566 h62 l-6 -14 h-4 v-40 h6 v-10 h-54 v10 h6 v40 h-4Z" fill="#b0906c" />
      <path d="M262 516 h30 v30 h-30Z" fill="#8c6b4e" />
      <path d="M277 522 q9 8 0 20 q-9 -12 0 -20Z" fill="#e3a72f" />
      <g fill="#4d7a3f"><ellipse cx="266" cy="492" rx="12" ry="8" /><ellipse cx="288" cy="490" rx="13" ry="9" /><ellipse cx="277" cy="478" rx="11" ry="10" /><ellipse cx="277" cy="496" rx="14" ry="7" /></g>

      {/* Half-built mandap: bamboo, one side draped, a ladder still against it. */}
      <g stroke="#b98d45" strokeWidth="9" strokeLinecap="round" fill="none">
        <path d="M398 572 V382 M620 572 V382 M448 520 V400 M570 520 V436" />
        <path d="M392 390 H626 M398 386 L450 404 M620 386 L590 396" strokeWidth="7" />
      </g>
      <g stroke="#6e5127" strokeWidth="3">
        <path d="M393 430 h10 M393 486 h10 M393 538 h10 M615 430 h10 M615 486 h10 M615 538 h10 M443 462 h10" />
      </g>
      <path d="M398 390 Q452 424 508 392 L500 404 Q452 448 410 408 L408 488 Q396 470 392 490Z" fill="#c2541f" />
      <path d="M398 390 Q450 414 508 392 Q452 434 398 396Z" fill="#e3a72f" />
      <Toran from={506} to={620} y={392} sag={12} />
      <g stroke="#8a6532" strokeWidth="5" fill="none">
        <path d="M662 574 L620 424 M696 570 L642 424" />
        <path d="M655 548 L689 545 M647 520 L679 517 M639 492 L667 490 M632 464 L657 462 M625 440 L647 440" strokeWidth="4" />
      </g>
      <path d="M384 574 Q380 510 390 462" stroke="#6f8f48" strokeWidth="11" fill="none" strokeLinecap="round" />
      <path d="M390 466 Q352 440 334 470 Q358 466 390 472Z M390 464 Q372 410 340 404 Q346 444 386 470Z" fill="#4f7f42" />
      <path d="M390 464 Q386 408 412 386 Q424 424 394 468Z M390 468 Q420 440 444 462 Q416 462 392 476Z" fill="#5f9150" />
      <path d="M390 466 Q368 428 346 412 M391 462 Q396 420 409 394 M389 468 Q362 458 340 468" stroke="#8fb56a" strokeWidth="1.5" fill="none" />
      <path d="M380 522 h22 M381 532 h20" stroke="#c4a46a" strokeWidth="3" />
      <path d="M520 566 q24 -10 46 0 q-24 12 -46 0Z M526 564 q18 -6 34 0" fill="none" stroke="#c4a46a" strokeWidth="3.5" />
      <g fill="#e0701f"><circle cx="366" cy="568" r="6" /><circle cx="380" cy="574" r="5" /><circle cx="354" cy="577" r="5" fill="#f0b829" /><circle cx="371" cy="582" r="6" fill="#f0b829" /></g>

      {/* The lamp that lights the night. */}
      <path d="M520 346 V362" stroke="#c8913c" strokeWidth="2" />
      <circle cx="520" cy="392" r="330" fill={`url(#${id}-lamp)`} />
      <path d="M506 368 h28 l-5 -8 h-18Z M506 368 q-6 24 14 30 q20 -6 14 -30Z" fill="#ffce6b" />
      <path d="M506 368 h28 M509 388 h22 M520 368 v30" stroke="#8a5a20" strokeWidth="2.5" fill="none" />
      <circle cx="520" cy="402" r="3" fill="#c8913c" />

      <rect width="1000" height="600" fill={`url(#${id}-dusk)`} pointerEvents="none" />
    </svg>
  );
}
