// Rules for writing Haldi Night that no code can infer from the case's shape. These read its story,
// so a rewrite of the case may need them rewritten. Engine tests must not go here.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildMessageInput, buildReplyInput, buildSystemPrompt } from '../agents/prompts.ts';
import { newGame } from '../engine/game.ts';
import { legalMoves, messageOptions } from '../engine/rules.ts';
import { haldi } from './support.ts';

const claim = (id: string) => haldi().claims.find((x) => x.id === id)!;
const clue = (id: string) => haldi().clues.find((x) => x.id === id)!;

test('each lie is contradicted by what breaks it', () => {
  assert.match(claim('M-visit').text, /switched off the study light/);
  assert.match(clue('E4').text, /study window is lit/);
  assert.match(clue('E6').text, /Anand's chappals/);
  assert.deepEqual(claim('A-slept').brokenBy, ['E6']);
});

test('the public brief says the wife has died and that it is the morning after', () => {
  const { text } = haldi().brief;
  assert.match(text, /His wife.*died/);
  assert.match(text, /still early that same morning/);
});

test('no grounding sends a suspect to deny or recolour the shawl', () => {
  const c = haldi();
  for (const s of c.suspects) assert.doesNotMatch(buildSystemPrompt(c, s.id), /never name a colour|shawl/i, s.id);
});

// What one suspect keeps to themselves must not sit in another's prompt before anyone says it, not
// even reworded in the shared facts.
const PRIVATE: Record<string, RegExp[]> = {
  meera: [/hadapsar/i, /forg(ed|ery)/i, /signature/i, /client's money/i],
  anand: [/pawar/i, /moneylender(?! called)/i, /6 lakh/i, /tilak road/i, /\bupi\b/i],
  rohit: [/\bbeer\b/i, /camera lens/i, /promised his mother/i, /rohit[^.\n"]*\bterrace\b|\bterrace\b[^.\n"]*rohit/i],
  kusum: [/green (silk )?shawl/i, /1:05/, /1:40/],
};

// That Siddharth is the groom is public. That he was back that night, on the terrace, drinking with
// Rohit, is not: a sentence naming him may speak of the wedding and nothing of what he did.
const saysMore = (sentence: string) => /siddharth/i.test(sentence) && (!/\bgroom\b|\bmarr(y|ies|ied|ying)\b/i.test(sentence)
  || /terrace|rohit|beer|drink|drank|chakli|\bcans?\b|slipped|came back|stayed|still (up|awake)|midnight|\b(12|1)[:.]\d\d/i.test(sentence));

test('the check on Siddharth lets the wedding through and nothing about his night', () => {
  assert.ok(!saysMore('Pallavi is marrying Siddharth, whom you like.'));
  assert.ok(!saysMore('Siddharth, the groom, and his family had left by eleven, and the house settled for the night.'));
  for (const leak of [
    'Siddharth was still up.', 'Siddharth, the groom, slipped back.', 'The groom Siddharth was on the terrace.',
    'Pallavi is marrying Siddharth, who was drinking.', 'Siddharth, the groom, was seen at 12:30.', 'Rohit and the groom Siddharth sat together.',
  ]) assert.ok(saysMore(leak), leak);
});

test('at the start no prompt holds another suspect\'s private names or facts', () => {
  const c = haldi();
  const state = newGame(c, 'g');
  for (const s of c.suspects) {
    const prompt = [
      buildSystemPrompt(c, s.id),
      JSON.stringify(buildReplyInput(c, state, s.id, { question: 'q', shownIds: [], options: legalMoves(c, state, s.id) })),
      JSON.stringify(buildMessageInput(c, state, s.id, 'rohit', messageOptions(c, state, s.id))),
    ].join('\n');
    // Their own statements are theirs to know, whatever words are in them.
    const rest = c.claims.filter((x) => x.speakerId === s.id).reduce((text, x) => text.split(JSON.stringify(x.text)).join(''), prompt);
    for (const [owner, words] of Object.entries(PRIVATE)) {
      if (owner !== s.id) for (const word of words) assert.doesNotMatch(rest, word, `${s.id} has ${owner}'s ${word}`);
    }
    if (s.id !== 'rohit') assert.deepEqual(rest.split(/(?<=[.!?])\s+|\\n|\n|"/).filter(saysMore), [], s.id);
  }
});

test('a thing inside another is named for it and a number, so the page gives nothing away', () => {
  for (const prop of haldi().places.flatMap((p) => p.props)) {
    for (const [n, inner] of (prop.inside ?? []).entries()) assert.equal(inner.id, `${prop.id}-${n + 1}`);
  }
});
