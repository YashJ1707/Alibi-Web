// Colours and shapes shared by every drawing of the same thing in the 1936 house: exhibits, rooms and close-ups.

/** The painted garden door, and the bare teak under the paint. */
export const PAINT = { lit: '#7da27c', mid: '#48745a', deep: '#28493a', bare: '#d9a566' };
export const STEEL = { lit: '#f0f2f6', mid: '#a9adb9', deep: '#565a69' };
export const SILVER = { lit: '#fbfaf6', mid: '#c3c1c9', deep: '#6f6c7c' };
export const GOLD = { lit: '#ffe9a0', mid: '#dca63a', deep: '#8d5c18' };
/** Office tape. */
export const TAPE = { lit: '#f8b4c0', mid: '#e07f93', deep: '#a94a62' };
export const IRON = { lit: '#6d6f7e', mid: '#3d3f4c', deep: '#1f202a' };

/** One leaf of the tear-off calendar, 360 x 440: cream paper, a red band 92 deep across the top, black print. */
export const LEAF = { w: 360, h: 440, band: 92, paper: '#f7efdb', red: '#b5342b', ink: '#231d20' };

/** Where a leaf gives way at its top left corner, from the left edge up to the top. The same line everywhere. */
export const TEAR = 'L0 118 L14 104 L22 110 L31 88 L46 92 L50 70 L66 74 L72 52 L90 55 L97 30 L112 33 L122 0';
export const CORNER = `M0 0 ${TEAR}Z`;
export const REST = `M0 440 ${TEAR} L360 0 V440Z`;

/** The working end of a flat blade, 34 across, pointing up from (0, 0), and slightly bent to the right. */
export const BLADE = 34;
export const TIP = 'M-17 60 V20 Q-17 6 -6 0 L10 -6 Q19 -4 18 10 L17 60Z';
