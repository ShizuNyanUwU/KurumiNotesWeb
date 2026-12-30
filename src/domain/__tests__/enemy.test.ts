import { describe, expect, it } from 'vitest';
import {
  buildPartLabel,
  calcMinDefCutPct,
  cleanEnemyComment,
  formatCompactHp,
  formatLargeNumber,
  getEffectiveAtkSummary,
  getEffectiveDefSummary,
  getEnemyIconUrl,
  type Enemy,
} from '../Enemy';
import { Property } from '../Property';

function makeEnemy(overrides: Partial<Enemy> & { hp?: number; def?: number; magicDef?: number; atk?: number; magicStr?: number }): Enemy {
  const prop = new Property({
    hp: overrides.hp ?? 1000,
    def: overrides.def ?? 0,
    magicDef: overrides.magicDef ?? 0,
    atk: overrides.atk ?? 0,
    magicStr: overrides.magicStr ?? 0,
  });
  return {
    enemyId: overrides.enemyId ?? 401911401,
    unitId: overrides.unitId ?? 326401,
    name: overrides.name ?? 'Test Boss',
    comment: overrides.comment ?? '',
    level: overrides.level ?? 450,
    prefabId: overrides.prefabId ?? 326401,
    atkType: overrides.atkType ?? 1,
    searchAreaWidth: overrides.searchAreaWidth ?? 200,
    normalAtkCastTime: overrides.normalAtkCastTime ?? 1.5,
    resistStatusId: overrides.resistStatusId ?? 0,
    virtualHp: overrides.virtualHp ?? 0,
    property: prop,
    isMultiTarget: overrides.isMultiTarget ?? false,
    parts: overrides.parts ?? [],
    attackPatterns: [],
    skills: [],
    resistList: [],
    talentWeakness: null,
    unDebuffableDef: overrides.unDebuffableDef ?? 0,
    unDebuffableMagicDef: overrides.unDebuffableMagicDef ?? 0,
    summonEnemyIds: [],
  };
}

describe('Enemy domain (Android boss bug fixes)', () => {
  it('preserves >32-bit signed int boss HP without overflow', () => {
    expect(formatLargeNumber(2_240_000_000)).toBe('2,240,000,000');
    expect(formatLargeNumber(5_000_000_000)).toBe('5,000,000,000');
    expect(formatCompactHp(2_240_000_000)).toBe('2.24B');
    expect(formatCompactHp(130_000_000)).toBe('130M');
    expect(formatCompactHp(7_200_000)).toBe('7.2M');
    expect(formatCompactHp(500)).toBe('500');
  });

  it('computes accurate per-part DEF/MDEF for multi-target boss instead of parent 0/0', () => {
    const part1 = makeEnemy({
      enemyId: 401911403,
      name: 'Goblin Rider',
      hp: 7_200_000,
      atk: 80_000,
      magicStr: 0,
      def: 10_000,
      magicDef: 10_000,
    });
    const part2 = makeEnemy({
      enemyId: 401911404,
      name: 'Goblin Rider',
      hp: 10_800_000,
      atk: 0,
      magicStr: 0,
      def: 3_000,
      magicDef: 2_500,
    });
    const parent = makeEnemy({
      enemyId: 401911402,
      name: 'Goblin Rider',
      hp: 2_120_000_000,
      atk: 0,
      magicStr: 0,
      def: 0,
      magicDef: 0,
      isMultiTarget: true,
      parts: [
        { partIndex: 1, label: buildPartLabel('Goblin Rider', part1.name, 1), enemy: part1 },
        { partIndex: 2, label: buildPartLabel('Goblin Rider', part2.name, 2), enemy: part2 },
      ],
    });

    const def = getEffectiveDefSummary(parent);
    expect(def.isMultiTarget).toBe(true);
    expect(def.pDefValues).toEqual([10_000, 3_000]);
    expect(def.mDefValues).toEqual([10_000, 2_500]);
    expect(def.pDefText).toBe('10,000 / 3,000');
    expect(def.mDefText).toBe('10,000 / 2,500');
    expect(def.partBreakdown[0].label).toBe('Part #1');
    expect(def.partBreakdown[1].physCutPct).toBeCloseTo((3000 / 3100) * 100, 4);

    const atk = getEffectiveAtkSummary(parent);
    expect(atk.usesParts).toBe(true);
    expect(atk.atk).toBe(80_000);
    expect(atk.atkText).toBe('80,000 / 0');
  });

  it('returns single-target DEF/MDEF accurately', () => {
    const boss = makeEnemy({
      enemyId: 401911406,
      name: 'Mad Bear',
      hp: 2_200_000_000,
      def: 1_800,
      magicDef: 2_100,
    });
    const def = getEffectiveDefSummary(boss);
    expect(def.isMultiTarget).toBe(false);
    expect(def.pDefText).toBe('1,800');
    expect(def.mDefText).toBe('2,100');
    expect(def.partBreakdown).toHaveLength(0);
  });

  it('resolves shadow enemy vs normal enemy icon URLs', () => {
    expect(getEnemyIconUrl(100100, 'https://redive.estertion.win')).toBe(
      'https://redive.estertion.win/icon/unit_shadow/100130.webp',
    );
    expect(getEnemyIconUrl(301803, 'https://redive.estertion.win')).toBe(
      'https://redive.estertion.win/icon/unit/301803.webp',
    );
  });

  it('cleans JP enemy comment line breaks and bullet markers', () => {
    expect(cleanEnemyComment('Line1\\n　Line2・ItemA・ItemB')).toBe('Line1\nLine2\n・ItemA\n・ItemB');
  });

  it('computes minimum damage cut percentage from un-debuffable DEF', () => {
    expect(calcMinDefCutPct(0)).toBe(0);
    expect(calcMinDefCutPct(100)).toBeCloseTo(50, 5);
    expect(calcMinDefCutPct(350)).toBeCloseTo(77.7778, 3);
    expect(calcMinDefCutPct(1300)).toBeCloseTo(92.8571, 3);
  });
});
