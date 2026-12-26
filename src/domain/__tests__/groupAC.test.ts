import { describe, expect, it } from 'vitest';
import { matchesCharaSearch } from '../charaSearch';
import { SkillClass, resolveSkillForLevel, type Skill } from '../Skill';

function makeSkill(id: number, name: string, rfVariants?: Skill['rfVariants']): Skill {
  return {
    skillId: id,
    skillClass: SkillClass.MAIN1,
    skillName: name,
    skillType: 0,
    skillAreaWidth: 0,
    skillCastTime: 1,
    bossUbCoolTime: 0,
    description: '',
    iconType: 1,
    enemySkillLevel: 0,
    actions: [],
    summonMinionIds: [],
    rfVariants,
  };
}

describe('resolveSkillForLevel (RF skill upgrades)', () => {
  const base = makeSkill(1008003, 'Base Skill', [
    { minLv: 261, maxLv: 300, skill: makeSkill(1008203, 'RF 261 Skill') },
    { minLv: 301, maxLv: -1, skill: makeSkill(1008303, 'RF 301 Skill') },
  ]);

  it('returns base skill below minLv', () => {
    const res = resolveSkillForLevel(base, 260);
    expect(res.activeSkill.skillId).toBe(1008003);
    expect(res.rfMinLv).toBeNull();
  });

  it('swaps to RF 261 variant at Lv 261..300', () => {
    const res = resolveSkillForLevel(base, 261);
    expect(res.activeSkill.skillId).toBe(1008203);
    expect(res.rfMinLv).toBe(261);
    expect(resolveSkillForLevel(base, 300).activeSkill.skillId).toBe(1008203);
  });

  it('swaps to RF 301 variant at Lv 301+', () => {
    const res = resolveSkillForLevel(base, 301);
    expect(res.activeSkill.skillId).toBe(1008303);
    expect(res.rfMinLv).toBe(301);
    expect(resolveSkillForLevel(base, 350).activeSkill.skillId).toBe(1008303);
  });

  it('returns base skill when no rfVariants exist', () => {
    const plain = makeSkill(1001001, 'Plain');
    const res = resolveSkillForLevel(plain, 350);
    expect(res.activeSkill).toBe(plain);
    expect(res.rfMinLv).toBeNull();
  });
});

describe('matchesCharaSearch with unitNameJp', () => {
  const chara = {
    unitId: 100801,
    unitName: 'Kyaru (New Year)',
    unitNameJp: 'キャル（ニューイヤー）',
    actualName: '百地 希留耶',
    kana: 'きゃる',
  };

  it('matches JP unit name in full search and unitNameOnly mode', () => {
    expect(matchesCharaSearch(chara, 'キャル', { unitNameOnly: false, excludeAltName: false })).toBe(true);
    expect(matchesCharaSearch(chara, 'キャル', { unitNameOnly: true, excludeAltName: false })).toBe(true);
  });

  it('excludes JP alt suffix when excludeAltName is enabled', () => {
    expect(matchesCharaSearch(chara, 'ニューイヤー', { unitNameOnly: true, excludeAltName: false })).toBe(true);
    expect(matchesCharaSearch(chara, 'ニューイヤー', { unitNameOnly: true, excludeAltName: true })).toBe(false);
    expect(matchesCharaSearch(chara, 'new year', { unitNameOnly: true, excludeAltName: true })).toBe(false);
  });
});
