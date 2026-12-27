import assert from 'node:assert/strict';
import { test } from 'node:test';
import { haldi } from '../testing/support.ts';
import { FALLBACK_LINES, fallbackLine, lineProblem, RECENT_LINES, tidyLine } from './lineCheck.ts';

const c = haldi();
const text = (id: string) => c.claims.find((x) => x.id === id)!.text;
const check = (line: string, speaker: string, recent: string[] = [], claimTexts = c.claims.map((x) => x.text)) =>
  lineProblem(line, { speaker, claimTexts, recent });

test('talking about yourself by name is rejected', () => {
  for (const [line, who] of [
    ['Meera says she was tired.', 'Meera Kulkarni'], ['"Meera Kulkarni admits it."', 'Meera Kulkarni'],
    ['Anand admits he went out.', 'Anand Deshmukh'], ['rohit was on the terrace', 'Rohit Joshi'],
    ['Meera never saw him.', 'Meera Kulkarni'], ['As for Meera, she went to bed by half past eleven.', 'Meera Kulkarni'],
  ] as const) assert.match(check(line, who, [], [])!, /by name/, line);
});

test('a name used naturally is fine', () => {
  for (const [line, who] of [
    ['I am Meera Kulkarni, Inspector.', 'Meera Kulkarni'], ['Meera? Yes, that is me.', 'Meera Kulkarni'],
    ['Meera, was it? Call me that if you like.', 'Meera Kulkarni'], ['Rohit, sir. Rohit Joshi, photographer.', 'Rohit Joshi'],
    ['My Meera is a good girl.', 'Kusum Tai'], ['Meera is my name, Inspector.', 'Meera Kulkarni'],
    ['Kusum is here since thirty years, saheb', 'Kusum Tai'], ['Rohit saw nothing, I swear.', 'Rohit Joshi'], ['Anand says many things about me.', 'Meera Kulkarni'],
    ['Kusum maushi has served this family for thirty years and has nothing to do with this.', 'Meera Kulkarni'],
  ] as const) assert.equal(check(line, who), null, line);
});

test('a note read aloud is rejected, with or without its opening words', () => {
  assert.match(check(text('R-fight'), 'Meera Kulkarni')!, /note/);
  assert.match(check(`Well. ${text('A-will').toUpperCase()}`, 'Rohit Joshi')!, /note/);
  assert.match(check('Haan, she went to bed by 11:30, exhausted after the haldi.', 'Meera Kulkarni', [],
    ['Meera says she went to bed by 11:30, exhausted after the haldi.'])!, /note/);
  assert.equal(check('I went to bed by half past eleven, the haldi had exhausted me.', 'Meera Kulkarni'), null);
});

test('the same or nearly the same line is rejected, a different one is not', () => {
  const old = 'I was asleep by midnight, and Sunita can tell you that herself.';
  for (const line of [old, old.toUpperCase().replace(/[,.]/g, ''), `Arre, ${old}`, 'I was asleep by midnight, Sunita can tell you that.']) {
    assert.match(check(line, 'Anand Deshmukh', [old], [])!, /repeats/, line);
  }
  assert.equal(check('Puran poli, and nobody makes it like maushi does.', 'Anand Deshmukh', [old], []), null);
  assert.equal(check('Yes, sir.', 'Anand Deshmukh', ['Yes, sir.'], []), null);
  const long = [old, ...Array.from({ length: RECENT_LINES }, (_, i) => `Filler ${i}.`)];
  assert.equal(check(old, 'Anand Deshmukh', long, []), null, 'only recent lines count');
});

test('fallback lines are first person, pass the checks and do not repeat', () => {
  const recent: string[] = [];
  for (let i = 0; i < 30; i++) {
    const line = fallbackLine(recent);
    assert.ok(!recent.slice(-RECENT_LINES).includes(line));
    recent.push(line);
  }
  for (const [i, line] of FALLBACK_LINES.entries()) {
    assert.equal(check(line, 'Meera Kulkarni', FALLBACK_LINES.filter((_, j) => j !== i).slice(0, RECENT_LINES)), null, line);
  }
});

test('near-identical denials and a changed detail are not repeats', () => {
  for (const [old, line] of [
    ['I did not see him before that.', 'I did not see him after that.'],
    ['No, sir, I did not.', 'No, sir, I did not.'],
    ['Nahi saheb, never.', 'Nahi saheb, never.'],
  ] as const) assert.equal(check(line, 'Rohit Joshi', [old], []), null, line);
});

test('the fallback skips the line whose turn it is if it was said lately', () => {
  // With one earlier line the turn would pick the second; here the second is that line.
  assert.equal(fallbackLine([FALLBACK_LINES[1]!]), FALLBACK_LINES[2]);
});

test('an echo of the question is cut from the front, an answer is not', () => {
  const body = 'My mind has been elsewhere all day.';
  for (const [question, echo] of [
    ['Did you watch the cricket?', 'Cricket?'], ['Do you have any children?', 'Arre, children?'],
    ['What is your favourite food?', 'Favourite food?'], ['Who saw you?', 'Who saw me?'],
  ] as const) assert.equal(tidyLine(`${echo} ${body}`, question, []), body);
  assert.equal(tidyLine(`Which one? ${body}`, 'Who was that?', []), `Which one? ${body}`);
  assert.equal(tidyLine('Cricket? Never, sir.', 'Cricket?', []), 'Cricket? Never, sir.', 'too little would be left');
});

test('nothing is cut when the rest leans on the echo, or the echo is a name', () => {
  for (const [line, question] of [
    ['The diary? He wrote in it every night.', 'What about the diary?'],
    ['The lamp? That has stood there for years.', 'Where is the lamp?'],
    ['Siddharth? Lovely boy, very quiet and polite.', 'Do you know Siddharth?'],
    ['Meera? Always the clever one in class.', 'what about meera?'],
  ] as const) assert.equal(tidyLine(line, question, ['Meera Kulkarni']), line);
});

test('a closing sentence is never cut, so an admission survives', () => {
  const line = 'I have told you all I know about it. Ask me and I will admit it, I struck Baba.';
  assert.equal(tidyLine(line, 'Did you do it?', []), line);
});

const PAPER = 'Meera says she has never seen the Hadapsar sale paper. Old Paranjape vakil looked after the family\'s land, and the inspector should ask him.';
const PAID = 'Rohit admits Bhaskar called him up to the study at a quarter to eleven, said sorry, and paid him in full from the envelope.';
const BED = 'Meera says she was asleep in her room from 11:30, and never left it.';

const spoken = (line: string, carried: string[], speaker = 'Meera Kulkarni') =>
  lineProblem(line, { speaker, claimTexts: carried, recent: [], carried });

test('a claim that was not spoken of is sent back', () => {
  for (const [line, claim] of [
    ['I do not remember my number, Inspector, check with the Bar Council.', PAPER],
    ['Yes, I am enrolled. I have practised law in Mumbai for years.', PAPER],
    ['Sir, it depends a lot on the brand. I do not want to give you a wrong number.', PAID],
    ['I am Meera, and that is all I will say this morning.', BED],
    ['No.', BED],
  ] as const) assert.match(spoken(line, [claim])!, /claimIds/, line);
});

test('a claim said in other words passes, however loosely', () => {
  for (const [line, claim] of [
    ['I have not set eyes on that sale deed. Ask old Paranjape.', PAPER],
    ['Who looked after our land? Not me.', PAPER],
    ['Fine. He gave me my money that night, every rupee.', PAID],
    ['I was in bed by half past eleven.', BED],
    ['I went to sleep and stayed there.', BED],
  ] as const) assert.equal(spoken(line, [claim]), null, line);
});

test('every claim carried has to be spoken of', () => {
  assert.match(spoken('I was in bed by half past eleven.', [BED, PAPER])!, /claimIds/);
  assert.equal(spoken('I was in bed by half past eleven, and that paper I have never seen.', [BED, PAPER]), null);
  assert.equal(spoken('Something else entirely.', []), null);
});
