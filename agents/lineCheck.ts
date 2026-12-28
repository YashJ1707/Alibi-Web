// Plain checks on the words a model wrote, on top of the engine's check of its move:
// no notebook wording read aloud, no talking about oneself by name, no repeats, and a
// claim carried must be spoken of. The words are never read for game state: they can
// only get a line sent back, never add or change anything.

/** How many of the suspect's own recent lines a new line is compared with. */
export const RECENT_LINES = 6;
const SAME_ENOUGH = 0.8;

export interface LineContext {
  /** The speaker's full name. */
  speaker: string;
  /** Notebook wording of every claim in this prompt. */
  claimTexts: string[];
  /** The speaker's earlier lines, oldest first. */
  recent: string[];
  /** Notebook wording of the claims this reply says it makes. */
  carried?: string[];
}

const words = (text: string) => text.toLowerCase().replace(/['’]/g, '').match(/[\p{L}\p{N}]+/gu) ?? [];
const joined = (text: string) => ` ${words(text).join(' ')} `;

const list = (text: string) => new Set(text.split(' '));

/** Words too common to show what a line is about. */
const COMMON = list('a an the and or but so to of in on at by for from with about into up down out off over under is am are '
  + 'was were be been being he she it they them his her hers their him i me my we our us you your this that these those there '
  + 'here what which who whom when where why how not no never nor nothing anything something everything all any some only just '
  + 'also still even very too much more most as if than then because while after before since until says say said admits admit '
  + 'points point asks ask tell tells told know knows knew think thinks see saw seen went go goes going gone came come comes '
  + 'back did do does done had has have having get got take takes took taken put left leave one two can could would will shall '
  + 'should may might must own same other another again now ever let dont didnt cant wont isnt wasnt im ive id ill its thats '
  + 'hes shes youre yes oh well please sir saheb inspector arre haan am pm last night morning yesterday today house family thing '
  + 'things time number new old way people somebody someone anyone everyone nobody');

/** Words that may stand for one another in speech, one group to a line. */
const ALIKE = [
  'bed sleep sleeping slept asleep', 'pay paid payment money rupee rupees rs advance', 'father baba papa dad appa',
  'mother aai amma mum mummy', 'quarrel argue argued argument fight fought row shout shouted shouting voices',
  'photo photos photograph photographs picture pictures camera shot shots', 'sign signed signing signature forge forged forgery',
  'wake woke awake', 'hurt harm', 'drink drank drinking beer', 'clothes laundry washing', 'wife bhabhi', 'lawyer advocate vakil',
];
const groups = new Map(ALIKE.flatMap((line) => line.split(' ').map((w) => [w, line.split(' ')[0]!] as const)));
const NUMBERS = 'two three four five six seven eight nine ten eleven twelve'.split(' ');
const EXTRA_NUMBERS: Record<string, string> = { half: '30', quarter: '15', twenty: '20' };

function stem(word: string): string {
  const n = NUMBERS.indexOf(word);
  if (n >= 0) return String(n + 2);
  const group = groups.get(word) ?? EXTRA_NUMBERS[word];
  if (group) return group;
  if (/^\d+$/.test(word)) return word;
  const bare = word.replace(/(?<=..[^s])(?:ing|ed|es|s)$/, '').replace(/(?<=...)e$/, '');
  return groups.get(bare) ?? bare.slice(0, 5);
}

/** The words of a text that say what it is about: names, times, places, things, deeds. */
export const topicWords = (text: string): string[] =>
  words(text).filter((w) => (!COMMON.has(w) || NUMBERS.includes(w)) && w !== '00');

/**
 * Whether the line touches on the claim at all. Deliberately lenient, since a false
 * rejection costs the player a turn: one shared word, or a form or fellow of it, will do.
 */
function speaksOf(line: string, claimText: string, speaker: string): boolean {
  const own = new Set(words(speaker));
  const about = topicWords(claimText).filter((w) => !own.has(w)).map(stem);
  const said = new Set(topicWords(line).map(stem));
  return !about.length || about.some((w) => said.has(w));
}

const shortAnswer = (said: string[]) => said.length <= 7 && said.some((w) => /^(no|not|never|nahi|yes|haan)$/.test(w));

function similar(a: string, b: string): boolean {
  const x = words(a);
  const y = words(b);
  // "No." or "Yes, sir." may well be said twice, and so may a short flat denial.
  if (Math.min(x.length, y.length) < 3 || shortAnswer(x) || shortAnswer(y)) return false;
  if (x.join(' ') === y.join(' ')) return true;
  if (Math.min(x.length, y.length) < 6) return false;
  const first = new Set(x);
  const second = new Set(y);
  const shared = [...first].filter((w) => second.has(w)).length;
  return shared / (first.size + second.size - shared) >= SAME_ENOUGH;
}

/**
 * "Meera says ...": the speaker reporting on themselves. Indian English allows "Kusum is
 * here since thirty years", so only reporting verbs and plain narration count.
 */
function namesSelf(line: string, speaker: string): boolean {
  const [first = '', ...rest] = speaker.split(' ');
  const name = rest.length ? `${first}(?:\\s+(?:${rest.join('|')}))?` : first;
  const reports = 'says|said|admits|points|claims|insists|states|explains|denies|confirms|mentions|adds|replies|answers|shrugs';
  if (new RegExp(`^\\W*${name}\\s+(?:${reports})\\b`, 'i').test(line)) return true;
  if (new RegExp(`^\\W*as for\\s+${name}\\W+(?:she|he)\\b`, 'i').test(line)) return true;
  const told = new RegExp(`^\\W*${name}\\s+(?:(?:never|also|only|just)\\s+)?(?:was|had|went|heard|saw|did)\\b`, 'i');
  return told.test(line) && !words(line).some((w) => ['i', 'im', 'ive', 'me', 'my', 'we', 'our'].includes(w));
}

/** Filler a line may open with, ignored when spotting an echo of the question. */
const FILLER = new Set(['arre', 'saheb', 'sir', 'inspector', 'haan', 'bhai', 'the', 'a', 'my', 'me', 'i', 'you', 'her', 'him', 'them']);
/** A line starting with one of these leans on what came before it. */
const LEANS_BACK = /^(?:he|she|it|its|they|them|him|her|his|their|that|this|those|these)\b/i;

/**
 * Cuts one tic off a line without another call: opening by saying the question back
 * ("Rain? ..."). Only when the rest stands alone, so never when it starts with a pronoun
 * or the echo is a name. Not for lines that carry claims.
 */
export function tidyLine(line: string, question: string, names: string[]): string {
  const out = line.trim();
  const opening = /^([^.?!]{1,40})\?\s+/.exec(out);
  if (!opening) return out;
  const asked = new Set(words(question));
  // A capital inside the question marks a name, as do the names of the household.
  const proper = new Set([...names, ...(question.match(/(?<=[a-z,] )[A-Z][a-z]+/g) ?? [])].flatMap(words));
  const echoed = words(opening[1]!).filter((w) => !FILLER.has(w));
  const rest = out.slice(opening[0].length);
  const cut = echoed.length > 0 && echoed.length <= 4 && echoed.every((w) => asked.has(w) && !proper.has(w))
    && words(rest).length >= 4 && !LEANS_BACK.test(rest);
  return cut ? rest.charAt(0).toUpperCase() + rest.slice(1) : out;
}

function readsNote(line: string, claimText: string): boolean {
  const said = joined(line);
  if (said.includes(joined(claimText))) return true;
  // The note with its "Meera says" cut off is still third person: "she went to bed by 11:30".
  const rest = /\b(?:says|admits)\s+(?:that\s+)?((?:she|he)\b.*)$/i.exec(claimText)?.[1];
  return !!rest && words(rest).length >= 5 && said.includes(joined(rest));
}

/** Words that may not be said until one of allow says so. */
export interface SecretWords { words: string[]; allow: string[] }

const plain = (text: string) => text.replace(/[‘’ʼ]/g, "'");

/**
 * Why the line says too much, or null. Whole words, any case. The reason names the word and
 * nothing about why. open: whether an id in allow is noted, carried or has happened.
 */
export function secretProblem(line: string, secrets: readonly SecretWords[], open: (id: string) => boolean): string | null {
  for (const { words: secret, allow } of secrets) {
    if (allow.some(open)) continue;
    // A phrase may be spaced any way, and an apostrophe typed either way.
    const pattern = (word: string) => plain(word).trim().split(/\s+/).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+');
    const said = secret.find((word) => new RegExp(`(?<![\\p{L}\\p{N}])${pattern(word)}(?![\\p{L}\\p{N}])`, 'iu').test(plain(line)));
    if (said !== undefined) return `do not say "${said}"`;
  }
  return null;
}

/** Why this line cannot be said, worded for the model, or null when it can. */
export function lineProblem(line: string, { speaker, claimTexts, recent, carried = [] }: LineContext): string | null {
  if (namesSelf(line, speaker)) return 'line talks about you by name; speak as yourself, using "I", "me" and "my"';
  if (claimTexts.some((text) => readsNote(line, text))) {
    return 'line reads a notebook note aloud; say it in your own spoken words, as "I"';
  }
  if (recent.slice(-RECENT_LINES).some((old) => similar(line, old))) {
    return 'line repeats something you already said; answer the inspector\'s current question in new words';
  }
  if (!carried.every((text) => speaksOf(line, text, speaker))) {
    return 'line does not say what your claimIds say. Say the main point of each of those notes aloud, in your own words, '
      + 'or leave its id out';
  }
  return null;
}

/** Said when both attempts failed. Commits to nothing, so it fits any suspect. */
export const FALLBACK_LINES = [
  'Sorry, what? My head is not working this morning. Ask me once more.',
  'Give me a moment, Inspector. I cannot think straight just now.',
  'I... no. Please, put that to me some other way.',
  'Haan, I heard you. I just do not know how to answer that one.',
  'Inspector, this whole morning has shaken me. Try me again in a minute.',
  'I do not want to blurt out something foolish. Ask me differently.',
  'Where do I even begin? Let me collect myself first.',
  'One second, please. You lost me there.',
];

/** A different one each turn, skipping any said lately. */
export function fallbackLine(recent: string[]): string {
  const lately = recent.slice(-RECENT_LINES);
  for (let i = 0; i < FALLBACK_LINES.length; i++) {
    const line = FALLBACK_LINES[(recent.length + i) % FALLBACK_LINES.length]!;
    if (!lately.includes(line)) return line;
  }
  return FALLBACK_LINES[0]!;
}
