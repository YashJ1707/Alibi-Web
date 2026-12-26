// Plain checks on the words a model wrote, on top of the engine's check of its move:
// no notebook wording read aloud, no talking about oneself by name, no repeats.
// The words are never read for game state.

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
}

const words = (text: string) => text.toLowerCase().replace(/['’]/g, '').match(/[\p{L}\p{N}]+/gu) ?? [];
const joined = (text: string) => ` ${words(text).join(' ')} `;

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

/** Why this line cannot be said, worded for the model, or null when it can. */
export function lineProblem(line: string, { speaker, claimTexts, recent }: LineContext): string | null {
  if (namesSelf(line, speaker)) return 'line talks about you by name; speak as yourself, using "I", "me" and "my"';
  if (claimTexts.some((text) => readsNote(line, text))) {
    return 'line reads a notebook note aloud; say it in your own spoken words, as "I"';
  }
  if (recent.slice(-RECENT_LINES).some((old) => similar(line, old))) {
    return 'line repeats something you already said; answer the inspector\'s current question in new words';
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
