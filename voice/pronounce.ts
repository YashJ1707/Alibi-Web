// The text the voice is given. It differs from the text shown; nothing here changes what is shown.
import { LOANWORDS, NEIGHBOUR_WORDS, WORDS } from './words.ts';

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

/** A whole number in words, counted in lakh and crore. */
function count(n: number): string {
  if (n < 20) return ONES[n]!;
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ` ${ONES[n % 10]}` : '');
  for (const [size, name] of [[1e7, 'crore'], [1e5, 'lakh'], [1000, 'thousand'], [100, 'hundred']] as const) {
    if (n >= size) return `${count(Math.floor(n / size))} ${name}` + (n % size ? ` ${count(n % size)}` : '');
  }
  return String(n);
}

const digits = (text: string) => [...text].map((d) => ONES[Number(d)]).join(' ');

function clock(hour: string, minute: string): string {
  const m = Number(minute);
  return `${count(Number(hour))}${m === 0 ? '' : m < 10 ? ` oh ${count(m)}` : ` ${count(m)}`}`;
}

/** "am" after a time is two letters, not the verb. "a.m." may also have been the full stop. */
function meridiem(half: string | undefined, whole = '', after = ''): string {
  if (!half) return '';
  const stop = whole.endsWith('.') && /^\s*($|\p{Lu})/u.test(after) ? '.' : '';
  return ` ${half[0]!.toUpperCase()} M${stop}`;
}

function money(amount: string, unit: string | undefined): string {
  const n = Number(amount.replaceAll(',', ''));
  const words = Number.isSafeInteger(n) ? count(n) : amount;
  return `${words}${unit ? ` ${unit.toLowerCase()}` : ''} rupees`;
}

const HALF = String.raw`(?:\s?([ap])(?:\.m\.|m\b))`;
const TIME = String.raw`\b([01]?\d|2[0-3])[:.]([0-5]\d)`;

function symbols(text: string): string {
  return text
    // Square brackets and slashes mean phonemes to the English reader; asterisks are not speech.
    .replace(/[[\]*_~`^|\\<>{}#]/g, ' ')
    .replace(/\p{Extended_Pictographic}/gu, ' ')
    .replace(/[‘’ʼ]/g, "'")
    .replace(/(^|[\s(])'|'(?=$|[\s).,!?;:])/g, '$1')
    .replace(/["“”«»]/g, '')
    .replace(/\s*[()]\s*/g, ', ')
    .replace(/(\d)\s*[-–—]\s*(?=\d)/g, '$1 to ')
    .replace(/\s*[—–]\s*|\s+-+\s+|--+/g, ', ')
    .replace(/(?:₹\s*|\bRs\.?\s*|\bINR\s*)(\d[\d,]*\d|\d)(\s*(?:lakh|crore|thousand)s?\b)?/gi,
      (_, amount: string, unit?: string) => money(amount, unit?.trim()))
    .replace(/\brupees rupees\b/gi, 'rupees')
    // A time needs a colon, or a dot with am or pm, so that 3.50 stays a number.
    .replace(new RegExp(`${TIME}${HALF}?`, 'gi'), (all, h: string, m: string, half: string | undefined, at: number, text: string) =>
      (all.includes(':') || half ? clock(h, m) + meridiem(half, all, text.slice(at + all.length)) : all))
    .replace(new RegExp(String.raw`\b(\d{1,2})${HALF}`, 'gi'), (all, h: string, half: string, at: number, text: string) =>
      count(Number(h)) + meridiem(half, all, text.slice(at + all.length)))
    // Phone numbers and the like are read out digit by digit.
    .replace(/\b\d{7,}\b/g, (n) => digits(n))
    .replace(/\b\d{1,3}(?:,\d{2,3})+\b/g, (n) => count(Number(n.replaceAll(',', ''))))
    .replace(/&/g, ' and ')
    .replace(/%/g, ' percent');
}

const WORD = /[A-Za-z]+(?:'[A-Za-z]+)*/g;

/** "Baba's" -> ["baba", "'s"] */
function stem(word: string): [string, string] {
  const s = /'s$/i.test(word) ? word.slice(-2) : '';
  return [word.slice(0, word.length - s.length).toLowerCase(), s];
}

function devanagari(text: string): string {
  const found = [...text.matchAll(WORD)].map((m) => {
    const [base, suffix] = stem(m[0]);
    return {
      at: m.index, end: m.index + m[0].length, suffix,
      sentence: WORDS.get(base), loan: LOANWORDS.get(base), maybe: NEIGHBOUR_WORDS.get(base),
    };
  });
  // Spread out from the words of a Hindi or Marathi sentence, over the ambiguous words touching them.
  const inSentence: (string | undefined)[] = found.map((w) => w.sentence);
  const touching = (i: number) => /^\s*$/.test(text.slice(found[i]!.end, found[i + 1]!.at));
  for (let i = 1; i < found.length; i++) if (inSentence[i - 1] && touching(i - 1)) inSentence[i] ??= found[i]!.maybe;
  for (let i = found.length - 2; i >= 0; i--) if (inSentence[i + 1] && touching(i)) inSentence[i] ??= found[i]!.maybe;
  // "liye the." is Hindi; "the" anywhere else is English.
  for (const [i, w] of found.entries()) {
    if (/^the$/i.test(text.slice(w.at, w.end)) && inSentence[i - 1] && touching(i - 1)
      && /^\s*($|[,.!?;:])/.test(text.slice(w.end))) inSentence[i] = 'थे';
  }
  let out = '';
  let from = 0;
  for (const [i, w] of found.entries()) {
    const word = inSentence[i] ?? w.loan;
    if (!word) continue;
    out += text.slice(from, w.at) + word + w.suffix;
    from = w.end;
  }
  return out + text.slice(from);
}

export function spoken(shown: string): string {
  return devanagari(symbols(shown)).replace(/\s+/g, ' ').replace(/ ([,.!?;:])/g, '$1').replace(/(?:,\s*)+(?=[,.!?;:])/g, '').trim();
}
