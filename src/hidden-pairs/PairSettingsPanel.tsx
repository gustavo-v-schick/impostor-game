import { DEFAULT_PAIR_SETTINGS, effectiveImpostorCount, TIMER_OPTIONS, validImpostorCounts } from './round'
import type { PairSettings } from './round'

const KEY = 'impostor-game:hidden-pairs-settings'
export function loadPairSettings(): PairSettings {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return {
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
  const counts = validImpostorCounts(playerCount)
  const effective = effectiveImpostorCount(playerCount, settings.impostors)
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
