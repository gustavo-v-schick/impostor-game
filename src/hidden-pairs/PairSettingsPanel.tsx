import { useState } from 'react'
import { DEFAULT_PAIR_SETTINGS, PAIR_THEMES, effectiveImpostorCount, TIMER_OPTIONS, validImpostorCounts } from './round'
import type { PairSettings } from './round'

const KEY = 'impostor-game:hidden-pairs-settings'
export function loadPairSettings(): PairSettings {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return {
      themes: Array.isArray(s.themes) ? [...new Set<string>(s.themes.filter((theme: unknown): theme is string => typeof theme === 'string' && PAIR_THEMES.includes(theme)))] : [],
      impostors: [0, 1, 2, 3, 4].includes(s.impostors) ? s.impostors : 0,
      timerSeconds: TIMER_OPTIONS.some(n => n === s.timerSeconds) ? s.timerSeconds : 0,
      holdToReveal: typeof s.holdToReveal === 'boolean' ? s.holdToReveal : true,
      revealRole: typeof s.revealRole === 'boolean' ? s.revealRole : true,
    }
  } catch { return { ...DEFAULT_PAIR_SETTINGS } }
}

export function savePairSettings(settings: PairSettings): void {
  try { localStorage.setItem(KEY, JSON.stringify(settings)) } catch { /* Storage is optional. */ }
}

export default function PairSettingsPanel({ playerCount, settings, onChange }: { playerCount: number; settings: PairSettings; onChange: (settings: PairSettings) => void }) {
  const counts = validImpostorCounts(playerCount, settings.themes)
  const effective = effectiveImpostorCount(playerCount, settings.impostors, settings.themes)
  const selected = counts.includes(settings.impostors) ? settings.impostors : 0
  return <details className="panel settings-panel">
    <summary>Opções da rodada{effective > 0 && <span className="muted"> · {effective} impostor(es)</span>}</summary>
    <label htmlFor="pairs-impostors">Quantidade de impostores</label>
    <select id="pairs-impostors" value={selected} disabled={!counts.length} onChange={event => onChange({ ...settings, impostors: Number(event.target.value) })}>
      <option value={0}>Automático</option>
      {counts.map(n => <option key={n} value={n}>{n} impostor(es) · {(playerCount - n) / 2} dupla(s)</option>)}
    </select>
    <p className="muted">Sempre deve sobrar pelo menos uma dupla completa. A opção automática usa a menor quantidade válida.</p>
    {settings.impostors !== 0 && selected === 0 && <p className="muted">A quantidade anterior não é válida para este grupo; será usado o modo automático.</p>}
    <label htmlFor="pairs-timer">Tempo de discussão</label>
    <select id="pairs-timer" value={settings.timerSeconds} onChange={event => onChange({ ...settings, timerSeconds: Number(event.target.value) })}>
      {TIMER_OPTIONS.map(n => <option key={n} value={n}>{n ? n / 60 + ' min' : 'Sem cronômetro'}</option>)}
    </select>
    <label className="check-option"><input type="checkbox" checked={settings.revealRole} onChange={event => onChange({ ...settings, revealRole: event.target.checked })} />Impostores sabem que são impostores</label>
    <label className="check-option"><input type="checkbox" checked={settings.holdToReveal} onChange={event => onChange({ ...settings, holdToReveal: event.target.checked })} />Segurar para revelar a carta</label>
  </details>
}

function searchKey(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR')
}

export function PairThemesPanel({ settings, onChange }: { settings: PairSettings; onChange: (settings: PairSettings) => void }) {
  const [search, setSearch] = useState('')
  const filtered = PAIR_THEMES.filter(theme => searchKey(theme).includes(searchKey(search.trim())))
  return <section className="panel settings-panel categories-panel" aria-labelledby="pair-themes-heading">
    <div className="section-heading">
      <h2 id="pair-themes-heading">Temas</h2>
      <span className="count">{settings.themes.length || PAIR_THEMES.length}</span>
    </div>
    <p className="muted">{settings.themes.length ? 'O sorteio usará somente os temas selecionados.' : 'Todos os temas participam do sorteio.'}</p>
    <button type="button" className="secondary full-width" onClick={() => onChange({ ...settings, themes: [] })}>Usar todos os temas</button>
    {settings.themes.length > 0 && <div className="category-options" aria-label="Temas selecionados">
      {settings.themes.map(theme => <label className="check-option" key={theme}><input type="checkbox" checked onChange={() => onChange({ ...settings, themes: settings.themes.filter(item => item !== theme) })} />{theme}</label>)}
    </div>}
    <details className="custom-panel">
      <summary>Escolher temas · {PAIR_THEMES.length} disponíveis</summary>
      <label htmlFor="pair-theme-search">Buscar tema</label>
      <input id="pair-theme-search" type="search" value={search} placeholder="Ex.: futebol, animais, música" onChange={event => setSearch(event.target.value)} />
      <p className="muted" aria-live="polite">{filtered.length} tema(s) encontrado(s)</p>
      <div className="category-options" style={{ maxHeight: '320px', overflowY: 'auto' }}>
        {filtered.map(theme => <label className="check-option" key={theme}><input type="checkbox" checked={settings.themes.includes(theme)} onChange={event => onChange({ ...settings, themes: event.target.checked ? [...settings.themes, theme] : settings.themes.filter(item => item !== theme) })} />{theme}</label>)}
      </div>
    </details>
  </section>
}
