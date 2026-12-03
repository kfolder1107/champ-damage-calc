import { describe, it, expect } from 'vitest'
import { calculateDamage } from '@/domain/calculators/DamageCalculator'
import type { DamageCalcInput } from '@/domain/calculators/DamageCalculator'
import type { ComputedStats, TypeName } from '@/domain/models/Pokemon'
import type { MoveData, SpecialMoveTag } from '@/domain/models/Move'
import type { TerrainField } from '@/domain/models/Pokemon'
import { createDefaultBattleField } from '@/domain/models/BattleField'
import pokemonData from '@/data/json/pokemon.json'

const stats = (hp: number, atk: number, def: number, spa: number, spd: number, spe: number): ComputedStats =>
  ({ hp, atk, def, spa, spd, spe })

function move(type: TypeName, power: number, special: SpecialMoveTag | null = null): MoveData {
  return {
    name: 'テスト技', nameEn: 'Test', type, category: '特殊', power, accuracy: 100, pp: 16, priority: 0,
    flags: { contact: false, sound: false, bullet: false, pulse: false, punch: false, bite: false, slice: false },
    special,
  }
}

// レジエレキ相当の攻撃側（でんき単: でんき技にタイプ一致が乗る点も含めて検証）
function input(m: MoveData, ability: string, terrain: TerrainField = null): DamageCalcInput {
  return {
    move: m,
    attackerStats: stats(155, 120, 70, 120, 70, 220),
    attackerTypes: ['でんき'],
    attackerAbility: ability,
    attackerItem: null,
    attackerStatus: null,
    attackerRankModifiers: {},
    defenderStats: stats(175, 100, 100, 100, 100, 100),
    defenderTypes: ['みず'],
    defenderAbility: '',
    defenderItem: null,
    defenderStatus: null,
    field: { ...createDefaultBattleField(), terrain },
  }
}

describe('トランジスタ（でんき技の威力1.3倍）', () => {
  it('でんき技は威力を1.3倍にした技と全乱数で一致する（80→104）', () => {
    const boosted = calculateDamage(input(move('でんき', 80), 'トランジスタ'))
    const scaled = calculateDamage(input(move('でんき', 104), ''))
    expect(boosted.rolls).toEqual(scaled.rolls)
  })

  it('端数は五捨五超入で丸める（90→117）', () => {
    const boosted = calculateDamage(input(move('でんき', 90), 'トランジスタ'))
    const scaled = calculateDamage(input(move('でんき', 117), ''))
    expect(boosted.rolls).toEqual(scaled.rolls)
  })

  it('でんき以外の技には効果がない', () => {
    const r = calculateDamage(input(move('こおり', 90), 'トランジスタ'))
    const plain = calculateDamage(input(move('こおり', 90), ''))
    expect(r.rolls).toEqual(plain.rolls)
  })

  it('だいちのはどう（エレキフィールドででんき化・威力100）も対象（100→130）', () => {
    const boosted = calculateDamage(input(move('ノーマル', 50, 'terrain-pulse'), 'トランジスタ', 'エレキ'))
    const scaled = calculateDamage(input(move('でんき', 130), '', 'エレキ'))
    expect(boosted.rolls).toEqual(scaled.rolls)
  })

  it('レジエレキの特性名がトランジスタになっている', () => {
    const regieleki = pokemonData.find(p => p.id === 894)
    expect(regieleki?.abilities).toEqual(['トランジスタ'])
  })
})
