import React, {useContext, useEffect, useRef, useState} from 'react'
import {Session} from './main'
import {start, guess, score} from './game'

function Drawing({wrong}) {
  const canvas = useRef(null)
  useEffect(() => {
    const ctx = canvas.current.getContext('2d')
    ctx.setTransform(2,0,0,2,0,0)
    ctx.clearRect(0,0,220,210)
    ctx.strokeStyle = '#193743'
    ctx.lineWidth = 5
    ctx.lineCap = ctx.lineJoin = 'round'
    function line(x,y,a,b) {
      ctx.beginPath()
      ctx.moveTo(x,y)
      ctx.lineTo(a,b)
      ctx.stroke()
    }
    line(15,196,193,196)
    line(42,196,42,14)
    line(42,14,145,14)
    line(42,48,76,14)
    line(145,14,145,42)
    ctx.strokeStyle = '#bd482d'
    if (wrong >= 1) {
      ctx.beginPath()
      ctx.arc(145,62,20,0,2*Math.PI)
      ctx.stroke()
    }
    if (wrong >= 2) line(145,82,145,135)
    if (wrong >= 3) line(145,94,116,113)
    if (wrong >= 4) line(145,94,174,113)
    if (wrong >= 5) line(145,135,122,172)
    if (wrong >= 6) line(145,135,168,172)
  }, [wrong])
  return <canvas ref={canvas} width="440" height="420" aria-label={wrong+' of 6 parts drawn'}/>
}

function Hint({word, next}) {
  const [hint, setHint] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    let active = true
    const timer = setTimeout(() => controller.abort(), 8000)
    async function lookup() {
      try {
        const res = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+word,
          {signal:controller.signal})
        if (!res.ok) throw Error()
        const entries = await res.json()
        const definitions = entries.flatMap(e => e.meanings.flatMap(m =>
          m.definitions.map(d => d.definition))).filter(Boolean)
        const clue = definitions.find(d => !d.toLowerCase().includes(word)) || definitions[0]
        if (active) setHint(clue?.replace(new RegExp(word,'gi'),'_____') || '')
      } catch {
        if (active) setHint('')
      } finally {
        clearTimeout(timer)
      }
    }
    lookup()
    return () => {
      active = false
      clearTimeout(timer)
      controller.abort()
    }
  }, [word])
  return <div aria-live="polite">
    <div className="tag">Dictionary hint</div>
    <p>{hint === null ? 'Loading hint…' : hint || 'No definition found. You can keep playing without a hint.'}</p>
    {hint === '' && <button className="link" onClick={next}>Try another word</button>}
  </div>
}

function readScores() {
  return JSON.parse(localStorage.getItem('hangman.scores') || '[]')
}

export default function Hangman() {
  const {username, logout} = useContext(Session)
  const [round, setRound] = useState(() => start())
  const [scores, setScores] = useState(readScores)
  const [message, setMessage] = useState('')
  const {word, used, wrong, attempts, result} = round

  function next() {
    setRound(start(word))
    setMessage('')
  }

  function submit(event, single) {
    event.preventDefault()
    const input = event.currentTarget.elements.guess
    const updated = guess(round, input.value, single)
    input.select()
    if (updated === round) {
      setMessage(single ? 'Enter one unused letter from A to Z.' : 'Enter exactly '+word.length+' letters from A to Z.')
      return
    }
    input.value = ''
    setRound(updated)
    setMessage(updated.wrong > wrong ? 'Incorrect guess.' : 'Correct guess!')
    if (updated.result) {
      const record = {username, word, score:score(updated), attempts:updated.attempts, wrong:updated.wrong}
      const history = [...readScores(), record]
      localStorage.setItem('hangman.scores', JSON.stringify(history))
      setScores(history)
    }
  }

  return <main className="game paper">
    <header><h1>Hangman</h1><span>{username}</span><button className="link" onClick={logout}>Logout</button></header>
    <section className="board">
      <Drawing wrong={wrong}/>
      <div>
        {result ? <div role="status">
          <h2 className={wrong===6?'loss':''}>{result}</h2>
          <p>The word was “{word}”. You scored {score(round)} points.</p>
          <button onClick={next}>Play Again</button>
        </div> : <Hint key={word} word={word} next={next}/>}
        <div className="stats">Attempts {attempts}　·　Wrong {wrong} / 6</div>
      </div>
    </section>
    <section className="controls" key={word}>
      <div className="row"><label>Word</label><div className="tiles" aria-live="polite">
        {[...word].map((c,i) => <span key={i}>{result || used.includes(c) ? c : ''}</span>)}
      </div></div>
      {[true,false].map(single => {
        const id = single ? 'letter' : 'word'
        return <form className="row" key={id} onSubmit={e => submit(e,single)}>
          <label htmlFor={id}>{single ? 'Guess Character' : 'Guess Word'}</label>
          <input name="guess" id={id} autoComplete="off" spellCheck="false" autoFocus={single && !result}
            disabled={!!result} placeholder={single?'A':word.length+' letters'}/>
          <button disabled={!!result} aria-label={'Guess '+id}>Guess</button>
        </form>
      })}
      <div className="row"><label>Used letters</label><div className="used">
        {used.length ? used.map(c => <span key={c} className={word.includes(c)?'':'loss'}>{c}</span>) : '—'}
      </div></div>
      {!result && <small role="status">{message}</small>}
    </section>
    {scores.length>0 && <details key={result} open={!!result}>
      <summary>Score history ({scores.length})</summary>
      <div className="scroll"><table>
        <thead><tr><th>User</th><th>Word</th><th>Score</th><th>Attempts</th><th>Wrong guesses</th></tr></thead>
        <tbody>{scores.map((s,i) => <tr key={i}>
          <td>{s.username}</td><td>{s.word}</td><td>{s.score}</td><td>{s.attempts}</td><td>{s.wrong}</td>
        </tr>)}</tbody>
      </table></div>
    </details>}
  </main>
}
