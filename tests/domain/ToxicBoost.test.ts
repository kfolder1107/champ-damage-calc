import { describe, it, expect } from 'vitest'
import { calculateDamage } from '@/domain/calculators/DamageCalculator'
import type { DamageCalcInput } from '@/domain/calculators/DamageCalculator'
import type { ComputedStats, MoveCategory, StatusCondition } from '@/domain/models/Pokemon'
import type { MoveData } from '@/domain/models/Move'
import { createDefaultBattleField } from '@/domain/models/BattleField'

const stats = (hp: number, atk: number, def: number, spa: number, spd: number, spe: number): ComputedStats =>
  ({ hp, atk, def, spa, spd, spe })

function move(category: MoveCategory, power: number): MoveData {
  return {
    name: 'テスト技', nameEn: 'Test', type: 'ノーマル', category, power, accuracy: 100, pp: 16, priority: 0,
    flags: { contact: category === '物理', sound: false, bullet: false, pulse: false, punch: false, bite: false, slice: false },
    special: null,
  }
}

// ザングース相当の攻撃側（ノーマル単: ノーマル技にタイプ一致が乗る点も含めて検証）
function input(m: MoveData, ability: string, status: StatusCondition): DamageCalcInput {
  return {
    move: m,
    attackerStats: stats(148, 167, 80, 80, 80, 110),
    attackerTypes: ['ノーマル'],
    attackerAbility: ability,
    attackerItem: null,
    attackerStatus: status,
    attackerRankModifiers: {},
    defenderStats: stats(175, 100, 100, 100, 100, 100),
    defenderTypes: ['みず'],
    defenderAbility: '',
    defenderItem: null,
    defenderStatus: null,
    field: createDefaultBattleField(),
  }
}

describe('どくぼうそう（Champions仕様: どく/もうどく時に物理技の威力2倍）', () => {
  it('どく状態なら、威力を2倍にした技と全乱数で一致する', () => {
    const boosted = calculateDamage(input(move('物理', 70), 'どくぼうそう', 'どく'))
    const doubled = calculateDamage(input(move('物理', 140), '', 'どく'))
    expect(boosted.rolls).toEqual(doubled.rolls)
  })

  it('もうどく状態でも発動する', () => {
    const boosted = calculateDamage(input(move('物理', 70), 'どくぼうそう', 'もうどく'))
    const doubled = calculateDamage(input(move('物理', 140), '', 'もうどく'))
    expect(boosted.rolls).toEqual(doubled.rolls)
  })

  it('状態異常なしでは発動しない', () => {
    const r = calculateDamage(input(move('物理', 70), 'どくぼうそう', null))
    const plain = calculateDamage(input(move('物理', 70), '', null))
    expect(r.rolls).toEqual(plain.rolls)
  })

  it('どく以外の状態異常（まひ）では発動しない', () => {
    const r = calculateDamage(input(move('物理', 70), 'どくぼうそう', 'まひ'))
    const plain = calculateDamage(input(move('物理', 70), '', 'まひ'))
    expect(r.rolls).toEqual(plain.rolls)
  })

  it('特殊技には効果がない', () => {
    const r = calculateDamage(input(move('特殊', 70), 'どくぼうそう', 'どく'))
    const plain = calculateDamage(input(move('特殊', 70), '', 'どく'))
    expect(r.rolls).toEqual(plain.rolls)
  })
})
