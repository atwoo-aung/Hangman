export const words = `apple beach cloud dance eagle flame grape honey lemon ocean piano river
smile tiger whale zebra banana bridge castle desert forest garden island jungle monkey
orange pencil planet pocket rabbit rocket sunset turtle window balloon blanket diamond
dolphin journey lantern observe picture rainbow science village elephant mountain
sandwich notebook umbrella treasure sunshine football`.split(/\s+/)

export function start(previous) {
  const pool = words.filter(w => w !== previous)
  const word = pool[Math.floor(Math.random() * pool.length)]
  return {word, used: [], attempts: 0, wrong: 0, result: ''}
}

export function guess(round, input, single) {
  const {word, used, attempts, wrong, result} = round
  const value = input.trim().toLowerCase()
  if (result || !/^[a-z]+$/.test(value)) return round
  if (single ? value.length !== 1 || used.includes(value) : value.length !== word.length) return round

  const letters = single ? [...used, value] : used
  const correct = single ? word.includes(value) : word === value
  const misses = wrong + (correct ? 0 : 1)
  const won = value === word || [...word].every(c => letters.includes(c))
  return {word, used: letters, attempts: attempts + 1, wrong: misses,
    result: won ? 'You Win' : misses === 6 ? 'You Lose' : ''}
}

export function score({attempts, wrong}) {
  return Math.max(0, 26 - attempts - wrong)
}
