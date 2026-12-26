import assert from 'node:assert/strict';
import test from 'node:test';
import { spoken } from './pronounce.ts';
import { LOANWORDS, NEIGHBOUR_WORDS, WORDS } from './words.ts';

test('names and borrowed words are written in Devanagari inside English', () => {
  assert.equal(spoken('Kusum maushi, Anand went to the wada.'), 'कुसुम मावशी, आनंद went to the वाडा.');
  assert.equal(spoken("Baba's diary, saheb."), "बाबा's diary, साहेब.");
});

test('Hindi and Marathi sentences are converted, ambiguous words with them', () => {
  assert.equal(spoken('Devacha shapath, kay re!'), 'देवाचा शपथ, काय रे!');
  assert.equal(spoken('Main kuch nahi kiya, bhai.'), 'मैं कुछ नहीं किया, भाई.');
  assert.equal(spoken('Mala kahi mahit nahi.'), 'मला काही माहीत नहीं.');
  assert.equal(spoken('Camera se photos liye the.'), 'Camera se photos लिए थे.');
});

test('English words that look alike are left alone', () => {
  for (const line of [
    'I left by the main door.', 'The band played on a mat by the pan.', 'Give it to me, to use in the bar.',
    'He saved the tar, ha ha.', 'Hi, I do not know.',
  ]) assert.equal(spoken(line), line);
  assert.equal(spoken('They left the wada to a trust.'), 'They left the वाडा to a trust.');
  assert.equal(spoken('Meera, to me she is family.'), 'मीरा, to me she is family.');
});

test('times, money, numbers', () => {
  assert.equal(spoken('At 1:05 am, then 12:30 and 11.15 p.m. today.'), 'At one oh five A M, then twelve thirty and eleven fifteen P M today.');
  assert.equal(spoken('It was 1 a.m. Then I left at 10 pm.'), 'It was one A M. Then I left at ten P M.');
  assert.equal(spoken('From 12:30-1:30 am.'), 'From twelve thirty to one thirty A M.');
  assert.equal(spoken('Rs 25,000, then ₹6 lakh.'), 'twenty five thousand rupees, then six लाख rupees.');
  assert.equal(spoken('Call 9876543210.'), 'Call nine eight seven six five four three two one zero.');
  assert.equal(spoken('1,50,000 people in 2019, 3.50 each.'), 'one लाख fifty thousand people in 2019, 3.50 each.');
});

test('dashes, quotes and markup are not read out', () => {
  assert.equal(spoken('He said “go” — and I — went (slowly).'), 'He said go, and I, went, slowly.');
  assert.equal(spoken("I didn’t say 'never'."), "I didn't say never.");
  assert.equal(spoken('*sighs* [no](/nˈO/) <b>'), 'sighs no, /nˈO/, b');
});

test('the word lists do not overlap', () => {
  const all = [...LOANWORDS.keys(), ...WORDS.keys(), ...NEIGHBOUR_WORDS.keys()];
  assert.equal(new Set(all).size, all.length);
});
