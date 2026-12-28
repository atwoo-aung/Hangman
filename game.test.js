import test from 'node:test'
import assert from 'node:assert/strict'
import {words, start, guess, score} from './src/game.js'

test('word selection', () => {
  for (const word of words) {
    assert.match(word, /^[a-z]{5,8}$/)
    assert.notEqual(start(word).word, word)
  }
})

const initial = {...start(), word:'observe'}
test('reject invalid guesses and duplicates', () => {
  const round = guess(initial,'E',true)
  for (const input of ['e',' ', '23', 'ab', '!']) assert.equal(guess(round,input,true),round)
  assert.equal(guess(round,'short',false),round)
  assert.deepEqual(round.used,['e'])
  assert.equal(round.attempts,1)
})

test('both wins and example score', () => {
  let round = initial
  for (const c of 'aeo') round = guess(round,c,true)
  const win = guess(round,'ObSeRvE',false)
  assert.equal(win.result,'You Win')
  assert.equal(score(win),21)
  assert.equal(guess(win,'z',true),win)
  for (const c of 'bsrv') round = guess(round,c,true)
  assert.equal(round.result,'You Win')
})

test('six misses end the round and replay clears guesses', () => {
  let round = guess(initial,'another',false)
  for (const c of 'ayqzx') round = guess(round,c,true)
  assert.equal(round.result,'You Lose')
  assert.equal(round.wrong,6)
  assert.equal(guess(round,'observe',false),round)
  const fresh = start(round.word)
  assert.deepEqual([fresh.used,fresh.attempts,fresh.wrong,fresh.result],[[],0,0,''])
})
