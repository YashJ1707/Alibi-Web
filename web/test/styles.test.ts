// Every style sheet is loaded into the one page, so a class name means the same everywhere. A sheet
// that styles a class on its own (".intro { ... }") reaches every element that has that class.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import type { Notice } from '../src/state.ts';

const src = fileURLToPath(new URL('../src/', import.meta.url));

/** Sheets that add to a class another sheet owns, on purpose. */
const MEANT: Record<string, string[]> = {
  'ch-blink': ['finale.css'], 'ch-breathe': ['finale.css'], 'ch-head': ['finale.css'],
  'exhibit-art': ['board.css', 'styles.css'],
  intro: ['events.css'], 'intro-picture': ['events.css'], 'intro-text': ['events.css'], 'intro-words': ['events.css'],
  notebook: ['events.css'], notice: ['events.css'], pc: ['events.css'], plan: ['events.css'],
  thumb: ['board.css'], toasts: ['events.css'], who: ['events.css'],
};

/** The selectors of each sheet. The steps inside @keyframes have no classes, so they do no harm. */
const sheets = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.css')).map((f) => ({
  name: basename(f),
  selectors: [...readFileSync(src + f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{};]+)\{/g)]
    .flatMap((m) => m[1]!.split(',').map((s) => s.trim())),
}));

/** Classes a sheet styles on their own, with no more than a state such as :hover. */
const own = sheets.flatMap(({ name, selectors }) => selectors.flatMap((s) => {
  const found = /^\.([\w-]+)(?:::?[\w-]+(?:\([^)]*\))?)*$/.exec(s);
  return found ? [{ sheet: name, word: found[1]! }] : [];
}));

test('no two style sheets style the same class by accident', () => {
  assert.ok(sheets.length > 5 && own.some((o) => o.word === 'intro'), 'the sheets are being read');
  const clashes = own.flatMap(({ sheet, word }) => sheets
    .filter((other) => other.name !== sheet && !MEANT[word]?.includes(other.name)
      && other.selectors.some((s) => new RegExp(`\\.${word}(?![\\w-])`).test(s)))
    .map((other) => `.${word}: ${sheet} styles it on its own, and ${other.name} uses it too`));
  assert.deepEqual([...new Set(clashes)], []);
});

// Class names made up as the page is drawn, which a search of the source would not show.
test('no class added by the kind of a thing is one a sheet styles on its own', () => {
  const kinds: Record<Notice['kind'], true> = {
    broken: true, story: true, confession: true, seen: true, silent: true, verdict: true, event: true, warning: true, death: true, overheard: true,
  };
  const words = [...Object.keys(kinds), 'left', 'right', 'top', 'bottom', 'picked', 'joining', 'talking', 'behind', 'leaving'];
  assert.deepEqual(own.filter((o) => words.includes(o.word)), []);
});

// A screen's sheet stays loaded after the screen has gone, or is loaded from the start. So a component
// must not borrow one of its classes by chance: Talk once named a paragraph "intro", after the opening.
const sources = new Map(readdirSync(src, { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f))
  .map((f) => [f.replaceAll('\\', '/'), readFileSync(src + f, 'utf8')]));

/** Every word written into a className, whether a plain string or the strings within an expression. */
function classNames(code: string): Set<string> {
  const words = new Set<string>();
  for (const found of code.matchAll(/className=(["{])/g)) {
    let end = found.index + found[0].length;
    for (let depth = 1; end < code.length && depth; end++) {
      if (found[1] === '"') depth -= Number(code[end] === '"');
      else depth += Number(code[end] === '{') - Number(code[end] === '}');
    }
    const written = code.slice(found.index + found[0].length, end - 1).replace(/\$\{[^}]*\}/g, ' ');
    const texts = found[1] === '"' ? [written] : [...written.matchAll(/'([^']*)'|`([^`]*)`/g)].map((m) => m[1] ?? m[2]!);
    for (const word of texts.join(' ').split(/\s+/)) words.add(word);
  }
  return words;
}

/** The file and everything that draws it, by way of its imports. */
function above(file: string, seen = new Set<string>()): Set<string> {
  if (seen.has(file)) return seen;
  seen.add(file);
  for (const [other, code] of sources) {
    const imports = [...code.matchAll(/^(?:import|export)\s+(?!type\b)[^;]*?from\s+'(\.[^']+)'/gm)];
    if (imports.some((m) => posix.join(posix.dirname(other), m[1]!) === file)) above(other, seen);
  }
  return seen;
}

test('a component takes a screen\'s class only if it, or a screen around it, brings that sheet', () => {
  assert.ok(classNames('<p className={on ? \'a b\' : `c ${d}`} /><i className="e" />').size >= 4);
  const borrowed: string[] = [];
  for (const [file, code] of sources) {
    const words = classNames(code);
    // styles.css is the one sheet every screen shares.
    for (const { sheet, word } of own.filter((o) => o.sheet !== 'styles.css' && words.has(o.word))) {
      if (![...above(file)].some((f) => new RegExp(`import '[^']*/${sheet.replace('.', '\\.')}'`).test(sources.get(f)!))) {
        borrowed.push(`${file} uses .${word} of ${sheet}, which neither it nor anything around it imports`);
      }
    }
  }
  assert.deepEqual([...new Set(borrowed)], []);
});
