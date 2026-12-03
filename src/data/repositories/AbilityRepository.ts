import abilitiesData from '@/data/json/abilities.json'
import type { AbilityRecord } from '@/data/schemas/types'
import { LEGACY_ENGLISH_ABILITY_NAMES } from './legacyAbilityNames'

const abilities = abilitiesData as AbilityRecord[]

export const AbilityRepository = {
  getAll(): AbilityRecord[] {
    return abilities
  },

  findByName(name: string): AbilityRecord | undefined {
    return abilities.find(a => a.name === name)
  },

  /**
   * 保存済みデータ・共有URL由来の特性名を現在の名称へ正規化する。
   * 旧バージョンで英語のままだった特性名（例: "Filter"）を日本語名へ変換し、それ以外はそのまま返す。
   */
  normalizeName(name: string): string {
    return LEGACY_ENGLISH_ABILITY_NAMES[name] ?? name
  },

  search(query: string, limit = 20): AbilityRecord[] {
    if (!query.trim()) return abilities.slice(0, limit)
    const q = query.trim()
    const ql = q.toLowerCase()
    return abilities
      .filter(a => a.name.includes(q) || a.nameEn.toLowerCase().includes(ql))
      .slice(0, limit)
  },
}
