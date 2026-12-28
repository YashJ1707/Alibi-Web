import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fixtureCase } from '../testing/fixture.ts';
import { accuse, newGame } from './game.ts';
import { detectiveReport, howSolved } from './report.ts';
import { checkState } from './save.ts';
import type { CaseFile, GameState } from './types.ts';
import { toPlayerView } from './view.ts';

/** The fixture with this many pieces of key evidence, so that any share can be made. */
function caseWith(total: number): CaseFile {
  const c = fixtureCase();
  c.solution.proofIds = Array.from({ length: total }, (_, i) => `proof-${i}`);
  return c;
}

/** A finished game: how it ended, how much was found and how many accusations were wrong. */
function ended(c: CaseFile, end: 'confession' | 'accusation' | 'lost', found: number, wrong = 0): GameState {
  const state = newGame(c, 'g');
  state.status = end === 'lost' ? 'failed' : 'solved';
  state.accusationsLeft -= wrong + (end === 'accusation' ? 1 : 0);
  state.notebook.clueIds = c.solution.proofIds.slice(0, found);
  if (end === 'confession') {
    state.notebook.claimIds.push('a-confess');
    state.notices.push({ id: 1, kind: 'confession', text: 'Asha has confessed.' });
  }
  return state;
}

test('each rank starts exactly where it says', () => {
  const c = caseWith(100);
  const rank = (end: 'confession' | 'accusation', found: number, wrong = 0) => detectiveReport(c, ended(c, end, found, wrong)).rank;
  assert.equal(rank('confession', 80), 'Master detective');
  assert.equal(rank('confession', 79), 'Inspector');
  assert.equal(rank('accusation', 100), 'Inspector', 'only a confession makes a master');
  assert.equal(rank('accusation', 50), 'Inspector');
  assert.equal(rank('confession', 50), 'Inspector');
  assert.equal(rank('accusation', 49), 'Constable');
  assert.equal(rank('confession', 49), 'Constable');
  assert.equal(rank('confession', 100, 1), 'Sub-inspector');
  assert.equal(rank('accusation', 50, 1), 'Sub-inspector');
  assert.equal(rank('accusation', 49, 1), 'Constable');
});

test('a share is not rounded up, and no key evidence at all does not break it', () => {
  // 79.9% and 49.9%.
  const c = caseWith(1000);
  assert.equal(detectiveReport(c, ended(c, 'confession', 799)).rank, 'Inspector');
  assert.equal(detectiveReport(c, ended(c, 'accusation', 499)).rank, 'Constable');
  const none = detectiveReport(caseWith(0), ended(caseWith(0), 'accusation', 0));
  assert.deepEqual([none.keyFound, none.keyTotal, none.rank], [0, 0, 'Inspector']);
});

test('the report counts questions, wrong accusations and evidence, noted as clue or statement', () => {
  const c = caseWith(3);
  c.solution.proofIds[2] = 'a-confess';
  const state = ended(c, 'confession', 1, 1);
  state.questionsLeft = 7;
  assert.deepEqual(detectiveReport(c, state), {
    questionsLeft: 7, questionsTotal: 40, wrongAccusations: 1, keyFound: 2, keyTotal: 3, rank: 'Sub-inspector',
  });
  assert.equal(detectiveReport(c, ended(c, 'accusation', 0, 1)).wrongAccusations, 1, 'the one that solved it is not wrong');
  assert.equal(detectiveReport(c, ended(c, 'lost', 3, 2)).wrongAccusations, 2);
});

test('how a case was solved comes from whether it ended in a confession', () => {
  const c = caseWith(1);
  assert.equal(howSolved(ended(c, 'confession', 0)), 'confession');
  assert.equal(howSolved(ended(c, 'accusation', 0)), 'accusation');
  assert.equal(howSolved(ended(c, 'lost', 0)), null);
  assert.equal(howSolved(newGame(c, 'g')), null);
  assert.equal(detectiveReport(c, ended(c, 'lost', 1)).rank, null);
});

test('a save from before a confession ended the case, solved by accusation, counts as an accusation', () => {
  const c = fixtureCase();
  // As such a save was: the confession noted, no notice of its own, still playing.
  const old = newGame(c, 'g');
  old.notebook.clueIds = c.solution.proofIds.filter((id) => c.clues.some((x) => x.id === id));
  old.notebook.claimIds = ['a-bed', 'a-confess'];
  old.retired = ['a-bed'];
  const state = accuse(c, checkState(c, JSON.parse(JSON.stringify(old))), 'asha', 'm-forgery');
  const view = toPlayerView(c, state);
  assert.equal(view.ending!.how, 'accusation');
  assert.equal(view.ending!.report.wrongAccusations, 0);
  assert.equal(view.ending!.report.rank, 'Inspector');
  assert.equal(view.suspects.find((x) => x.id === 'asha')!.mood, 'sad', 'they did confess');
});
