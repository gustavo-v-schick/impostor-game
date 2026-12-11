import { useState } from 'react'
import { categories, nextRound, score } from './rules'
type Phase = 'handoff' | 'secret' | 'guess' | 'result'
function point(value: number, radius: number): [number, number] {
  const angle = Math.PI * (1 - value / 100)
  return [160 + radius * Math.cos(angle), 150 - radius * Math.sin(angle)]
}
function arc(start: number, end: number): string {
  const a = point(start, 110), b = point(end, 110)
  return `M ${a.join(' ')} A 110 110 0 0 1 ${b.join(' ')}`
}
function Dial({ value, target }: { value: number; target?: number }) {
  const tip = point(value, 104)
  return <svg viewBox="0 0 320 170" role="img" aria-label={`Posição: ${value}%`}>
    <path d={arc(0, 100)} stroke="#475569" strokeWidth="30" fill="none"/>
    {target !== undefined && [15,10,5].map((width,i) => <path key={width} d={arc(Math.max(0,target-width),Math.min(100,target+width))} stroke={['#b78d42','#75a998','#38c98b'][i]} strokeWidth="30" fill="none"/>)}
    <line x1="160" y1="150" x2={tip[0]} y2={tip[1]} stroke="var(--text)" strokeWidth="5" strokeLinecap="round"/><circle cx="160" cy="150" r="8" fill="var(--text)"/>
    <text x="160" y="120" textAnchor="middle" fill="#f8fafc" fontSize="24">{value}%</text>
  </svg>
}
export function Spectrum() {
  const [round,setRound] = useState(nextRound)
  const [phase,setPhase] = useState<Phase>('handoff')
  const [guess,setGuess] = useState(50)
  const [number,setNumber] = useState(1)
  const [total,setTotal] = useState(0)
  const [left,right] = categories[round.category]
  return <section className="panel spectrum-game"><span className="eyebrow">RODADA {number} · {total} PONTOS</span><h1>Espectro</h1><div className="spectrum-ends"><strong>{left}</strong><strong>{right}</strong></div>
    {phase === 'handoff' && <><p>Entregue o celular a quem dará a pista. Os demais não devem olhar.</p><button type="button" className="primary full-width" onClick={() => setPhase('secret')}>Revelar posição secreta</button></>}
    {phase === 'secret' && <><Dial value={round.target} target={round.target}/><p>Pense em uma pista que corresponda à posição. Diga a pista em voz alta e esconda a resposta.</p><button type="button" className="primary full-width" onClick={() => setPhase('guess')}>Ocultar e passar o celular</button></>}
    {phase === 'guess' && <><Dial value={guess}/><label htmlFor="guess">Posição escolhida: {guess}%</label><input id="guess" type="range" min="0" max="100" value={guess} onChange={e => setGuess(Number(e.target.value))}/><p>Discutam a pista e ajustem o ponteiro.</p><button type="button" className="primary full-width" onClick={() => {setTotal(t => t+score(round.target,guess));setPhase('result')}}>Confirmar palpite</button></>}
    {phase === 'result' && <><Dial value={guess} target={round.target}/><p>Posição secreta: <strong>{round.target}%</strong> · Palpite: {guess}%</p><h2>+{score(round.target,guess)} pontos</h2><button type="button" className="primary full-width" onClick={() => {setRound(nextRound(round.category));setGuess(50);setNumber(n=>n+1);setPhase('handoff')}}>Próxima rodada</button></>}
  </section>
}
