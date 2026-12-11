function GameIcon({ kind }: { kind: 'impostor' | 'espectro' | 'pairs' }) {
  return <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {kind === 'impostor' ? <>
      <path d="M12 30a20 20 0 0 1 40 0M8 38v-8a24 24 0 0 1 48 0v8M16 47c3-5 4-10 4-17a12 12 0 0 1 24 0c0 10-2 18-7 26M23 54c5-8 5-15 5-24a4 4 0 0 1 8 0c0 12-2 21-7 28M12 42c1-3 1-7 1-10M48 43c1-5 1-9 1-13M44 53l2-5"/>
    </> : kind === 'espectro' ? <>
      <path d="M8 44a24 24 0 0 1 48 0H8Z"/><path d="M15 32l5 3M24 23l3 6M40 23l-3 6M49 32l-5 3M32 20v7M32 44l11-13"/><circle cx="32" cy="44" r="3" fill="currentColor"/>
    </> : <><circle cx="21" cy="20" r="8"/><circle cx="43" cy="20" r="8"/><path d="M7 48v-5a14 14 0 0 1 28 0v5M29 48v-5a14 14 0 0 1 28 0v5M7 48h28M29 48h28"/></>}
  </svg>
}

function CardContent({ kind, title, category, players }: { kind: 'impostor' | 'espectro' | 'pairs'; title: string; category: string; players: string }) {
  return <>
    <span className="tile-art"><GameIcon kind={kind}/></span>
    <span className="tile-name">{title}</span>
    <span className="tile-category">{category}</span>
    <span className="tile-players">{players}</span>
    <span className="tile-arrow" aria-hidden="true">↗</span>
  </>
}

export type GameMode = 'classic' | 'pairs' | 'espectro'
export function GameCatalog({ onSelect }: { onSelect: (mode: GameMode) => void }) {
  return <section className="hub-catalog" aria-label="Catálogo de jogos">
    <button type="button" className="game-tile tile-impostor" onClick={() => onSelect('classic')}><CardContent kind="impostor" title="Impostor Clássico" category="Dedução social" players="3+ jogadores"/></button>
    <button type="button" className="game-tile tile-pairs" onClick={() => onSelect('pairs')}><CardContent kind="pairs" title="Duplas Secretas" category="Dedução social" players="3–14 jogadores"/></button>
    <button type="button" className="game-tile tile-spectrum" onClick={() => onSelect('espectro')}><CardContent kind="espectro" title="Espectro" category="Intuição e discussão" players="2+ jogadores"/></button>
  </section>
}
