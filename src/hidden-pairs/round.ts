import packs from './words.json'

export const MAX_PAIR_PLAYERS = 14
export const TIMER_OPTIONS = [0, 60, 120, 180, 300] as const
export const PAIR_THEMES = packs.map(p => p.theme).sort((a, b) => a.localeCompare(b, 'pt-BR'))
export type PairSettings = { themes: string[]; impostors: number; timerSeconds: number; holdToReveal: boolean; revealRole: boolean }
export const DEFAULT_PAIR_SETTINGS: PairSettings = { themes: [], impostors: 0, timerSeconds: 0, holdToReveal: true, revealRole: true }

export function validImpostorCounts(playerCount: number, themes: readonly string[] = []): number[] {
  if (!Number.isInteger(playerCount) || playerCount < 3 || playerCount > MAX_PAIR_PLAYERS) return []
  return [1, 2, 3, 4].filter(n => playerCount - n >= 2 && (playerCount - n) % 2 === 0 && packs.some(p => (!themes.length || themes.includes(p.theme)) && p.words.length >= (playerCount - n) / 2 && p.hints.length >= n))
}

export function effectiveImpostorCount(playerCount: number, preference: number, themes: readonly string[] = []): number {
  const valid = validImpostorCounts(playerCount, themes)
  return valid.includes(preference) ? preference : valid[0] ?? 0
}

type Card = { role: 'pair' | 'impostor'; word: string }
export type Round = { players: string[]; cards: Card[]; startingPlayer: string; packIndex: number; theme: string }

function shuffle<T>(values: readonly T[]): T[] {
  const result = [...values]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function createHiddenPairsRound(players: readonly string[], previousPack = -1, impostorPreference = 0, themes: readonly string[] = []): Round {
  const impostors = effectiveImpostorCount(players.length, impostorPreference, themes)
  if (!impostors) throw new RangeError('Não há temas compatíveis com a quantidade de jogadores')
  if (impostorPreference !== 0 && impostors !== impostorPreference) throw new RangeError('Quantidade inválida de impostores')
  const pairCount = (players.length - impostors) / 2
  const eligible = packs.map((_, i) => i).filter(i => (!themes.length || themes.includes(packs[i].theme)) && packs[i].words.length >= pairCount && packs[i].hints.length >= impostors)
  const fresh = eligible.filter(i => i !== previousPack)
  const packIndex = shuffle(fresh.length ? fresh : eligible)[0]
  const { words, hints, theme } = packs[packIndex]
  const cards: Card[] = []
  for (const word of shuffle(words).slice(0, pairCount)) cards.push({ role: 'pair', word }, { role: 'pair', word })
  for (const word of shuffle(hints).slice(0, impostors)) cards.push({ role: 'impostor', word })
  return { players: [...players], cards: shuffle(cards), startingPlayer: shuffle(players)[0], packIndex, theme }
}
