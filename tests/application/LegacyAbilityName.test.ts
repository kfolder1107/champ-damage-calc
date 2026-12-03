/**
 * 旧バージョンで英語のままだった特性名（例: "Filter"）を
 * 保存済みチーム・共有URLから読み込んだ際に日本語名へ変換する互換処理のテスト
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { AbilityRepository } from '@/data/repositories/AbilityRepository'
import { decodeFromUrl } from '@/application/usecases/ShareStateUseCase'
import type { Team } from '@/data/schemas/teamTypes'
import { createSpDistribution } from '@/domain/models/StatPoints'

// __APP_VERSION__ は Vite のビルド時注入でテスト環境では未定義のため差し替える
vi.mock('@/infrastructure/version', () => ({ APP_VERSION: 'test' }))

describe('AbilityRepository.normalizeName', () => {
  it('converts legacy English names to Japanese names', () => {
    expect(AbilityRepository.normalizeName('Filter')).toBe('フィルター')
    expect(AbilityRepository.normalizeName('Tinted Lens')).toBe('いろめがね')
    expect(AbilityRepository.normalizeName('Mega Launcher')).toBe('メガランチャー')
    expect(AbilityRepository.normalizeName('Transistor')).toBe('トランジスタ')
  })

  it('leaves current names untouched', () => {
    expect(AbilityRepository.normalizeName('いかく')).toBe('いかく')
    expect(AbilityRepository.normalizeName('なし')).toBe('なし')
  })
})

describe('decodeFromUrl', () => {
  it('converts legacy English ability names in shared URLs', () => {
    const state = decodeFromUrl('?aab=Mega+Launcher&dab=Filter')
    expect(state.attacker?.abilityName).toBe('メガランチャー')
    expect(state.defender?.abilityName).toBe('フィルター')
  })
})

describe('teamStore legacy migration', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
  })

  it('converts English ability names saved in localStorage on load', async () => {
    const teams: Team[] = [{
      id: 't1',
      name: 'old team',
      members: [
        {
          id: 'm1', pokemonId: 1, pokemonName: 'ブロロローム', sp: createSpDistribution(),
          natureName: 'いじっぱり', abilityName: 'Filter', itemName: null,
          isMega: false, megaKey: null, moves: [null, null, null, null],
        },
        {
          id: 'm2', pokemonId: 2, pokemonName: 'ウインディ', sp: createSpDistribution(),
          natureName: 'いじっぱり', abilityName: 'いかく', itemName: null,
          isMega: false, megaKey: null, moves: [null, null, null, null],
        },
      ],
    }]
    localStorage.setItem('pokemon-champions-teams-v1', JSON.stringify(teams))

    const { useTeamStore } = await import('@/presentation/store/teamStore')
    const members = useTeamStore.getState().teams[0].members
    expect(members[0].abilityName).toBe('フィルター')
    expect(members[1].abilityName).toBe('いかく')
  })
})
