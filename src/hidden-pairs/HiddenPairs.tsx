import { useState } from 'react'
import { RevealButton, DiscussionTimer, FinalReveal, GameMark } from '../RoundControls'

const packs = [
  ['Astronomia', ['Sol', 'Lua', 'Planeta', 'Estrela', 'Cometa', 'Asteroide'], ['Órbita', 'Eclipse']],
  ['Música', ['Violão', 'Guitarra', 'Baixo', 'Violino', 'Piano', 'Harpa'], ['Cordas', 'Melodia']],
  ['Animais', ['Leão', 'Tigre', 'Onça', 'Leopardo', 'Pantera', 'Guepardo'], ['Caçador', 'Felino']],
  ['Gastronomia', ['Pizza', 'Lasanha', 'Ravióli', 'Espaguete', 'Nhoque', 'Canelone'], ['Massa', 'Molho']],
  ['Transporte', ['Trem', 'Metrô', 'Bonde', 'Monotrilho', 'VLT', 'Funicular'], ['Trilhos', 'Estação']],
  ['Praia', ['Onda', 'Maré', 'Concha', 'Areia', 'Coral', 'Recife'], ['Oceano', 'Litoral']],
  ['Esportes', ['Futebol', 'Basquete', 'Vôlei', 'Handebol', 'Tênis', 'Rúgbi'], ['Bola', 'Competição']],
  ['Clima', ['Chuva', 'Neve', 'Granizo', 'Neblina', 'Geada', 'Orvalho'], ['Temperatura', 'Umidade']],
  ['Cozinha', ['Garfo', 'Colher', 'Faca', 'Espátula', 'Concha', 'Pegador'], ['Utensílio', 'Metal']],
  ['Frutas', ['Laranja', 'Limão', 'Tangerina', 'Toranja', 'Lima', 'Cidra'], ['Casca', 'Suco']],
  ['Cinema', ['Ator', 'Diretor', 'Roteirista', 'Produtor', 'Editor', 'Figurante'], ['Filme', 'Gravação']],
  ['Escola', ['Lápis', 'Caneta', 'Giz', 'Marcador', 'Lapiseira', 'Pincel'], ['Escrita', 'Traço']],
] as const

export const MAX_PAIR_PLAYERS = 14
type Card = { role: 'pair' | 'impostor'; word: string }
type Round = { players: string[]; cards: Card[]; startingPlayer: string; packIndex: number }

function shuffle<T>(values: readonly T[]): T[] {
  const result = [...values]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function createHiddenPairsRound(players: readonly string[], previousPack = -1): Round {
  if (players.length < 3 || players.length > MAX_PAIR_PLAYERS) throw new RangeError('Quantidade inválida de jogadores')
  const impostors = players.length % 2 === 0 ? 2 : 1
  const packIndex = shuffle(packs.map((_, i) => i).filter(i => i !== previousPack))[0]
  const [, words, hints] = packs[packIndex]
  const cards: Card[] = []
  for (const word of shuffle(words).slice(0, (players.length - impostors) / 2)) {
    cards.push({ role: 'pair', word }, { role: 'pair', word })
  }
  for (const word of shuffle(hints).slice(0, impostors)) cards.push({ role: 'impostor', word })
  return { players: [...players], cards: shuffle(cards), startingPlayer: shuffle(players)[0], packIndex }
}

type Props = {
  players: string[]
  holdToReveal: boolean
  timerSeconds: number
  reduceMotion: boolean
  onExit: () => void
}

export default function HiddenPairs({ players, holdToReveal, timerSeconds, reduceMotion, onExit }: Props) {
  const [round, setRound] = useState(() => createHiddenPairsRound(players))
  const [phase, setPhase] = useState<'handoff' | 'card' | 'playing' | 'result'>('handoff')
  const [index, setIndex] = useState(0)
  const card = round.cards[index]
  const pairWords = [...new Set(round.cards.filter(c => c.role === 'pair').map(c => c.word))]
  function next() {
    if (index + 1 === round.players.length) setPhase('playing')
    else { setIndex(index + 1); setPhase('handoff') }
  }
  function restart() {
    setRound(createHiddenPairsRound(players, round.packIndex))
    setIndex(0)
    setPhase('handoff')
  }
  function exit() {
    if (phase === 'result' || window.confirm('Cancelar esta rodada?')) onExit()
  }
  return <main className="setup round-screen">
    <header className="round-topline"><span className="eyebrow">DUPLAS SECRETAS</span><span className="step-count">{phase === 'card' || phase === 'handoff' ? (index + 1) + ' / ' + players.length : ''}</span></header>
    {(phase === 'handoff' || phase === 'card') && <progress className="progress" value={index + (phase === 'card' ? 1 : 0)} max={players.length} aria-label="Progresso da distribuição" />}
    {phase === 'handoff' && <section className="panel round-panel handoff-panel">
      <GameMark kind="lock" /><p className="eyebrow">PASSE O CELULAR PARA</p><h1 className="player-name">{round.players[index]}</h1>
      <p className="muted">Só este jogador deve olhar a tela.</p>
      <RevealButton hold={holdToReveal} onReveal={() => setPhase('card')} />
    </section>}
    {phase === 'card' && <section className="panel round-panel private-panel">
      <h2 className="player-name">{round.players[index]}</h2>
      <div className={'secret role-card ' + (card.role === 'impostor' ? 'role-impostor' : 'role-civil')}>
        <p className="role-label">{card.role === 'impostor' ? 'Você é impostor' : 'Você tem uma dupla'}</p>
        <p className="muted">{card.role === 'impostor' ? 'Sua dica' : 'Sua palavra'}</p><p className="secret-value">{card.word}</p>
      </div>
      <button className="primary full-width" onClick={next}>{index + 1 === players.length ? 'Ocultar e começar' : 'Ocultar e passar'}</button>
    </section>}
    {phase === 'playing' && <section className="panel round-panel playing-panel">
      <GameMark kind="chat" /><h1>Encontre sua dupla!</h1>
      <div className="secret"><p className="muted">Quem começa a falar</p><p className="secret-value">{round.startingPlayer}</p></div>
      <p>Em cada turno, dê uma pista sem dizer sua palavra. Tentem formar duplas e identificar os impostores presencialmente. Impostores tentam se encaixar em uma dupla.</p>
      {timerSeconds > 0 && <DiscussionTimer seconds={timerSeconds} />}
      <FinalReveal reduceMotion={reduceMotion} onReveal={() => setPhase('result')} />
    </section>}
    {phase === 'result' && <section className="panel round-panel result-panel">
      <h1>Duplas verdadeiras</h1>
      <p className="muted">Tema: {packs[round.packIndex][0]}</p>
      {pairWords.map(word => <div className="secret" key={word}><p className="muted">{word}</p><p className="secret-value">{round.players.filter((_, i) => round.cards[i].role === 'pair' && round.cards[i].word === word).join(' + ')}</p></div>)}
      <h2>Impostores</h2>
      {round.players.map((player, i) => round.cards[i].role === 'impostor' ? <div className="secret" key={player}><p>{player}</p><p className="muted">Dica: {round.cards[i].word}</p></div> : null)}
      <button className="primary full-width" onClick={restart}>Nova rodada</button>
    </section>}
    <button className="secondary full-width" onClick={exit}>{phase === 'result' ? 'Voltar aos jogos' : 'Cancelar rodada'}</button>
  </main>
}
