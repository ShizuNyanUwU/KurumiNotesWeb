import { describe, expect, it } from 'vitest';
import { Property } from '../Property';
import { createActionParameter } from '../action/factory';
import { TargetParameter } from '../action/TargetParameter';
import { useSettingsStore } from '../../store/settingsStore';

function initAction(
  actionType: number,
  d1 = 0,
  d2 = 0,
  d3 = 0,
  v1 = 0,
  v2 = 0,
  v3 = 0,
  v4 = 0,
  v5 = 0,
  v6 = 0,
  v7 = 0,
  ta = 2,
  tt = 7,
  tc = 1,
  tr = 2160,
) {
  const param = createActionParameter(actionType);
  param.init(false, 1, 100101, 1, actionType, d1, d2, d3, v1, v2, v3, v4, v5, v6, v7, ta, 0, tt, tr, 0, tc, null, null);
  return param;
}

describe('TargetParameter modern JP types', () => {
  it('resolves elemental and exclude-self target types without unknown text', () => {
    useSettingsStore.getState().setLanguage('en');
    expect(new TargetParameter(2, 0, 14001, 2160, 0, 99, null).buildTargetClause()).toContain('Fire');
    expect(new TargetParameter(2, 0, 14002, 2160, 0, 99, null).buildTargetClause()).toContain('Water');
    expect(new TargetParameter(2, 0, 15004, 2160, 0, 99, null).buildTargetClause()).toContain('Light (except self)');
    expect(new TargetParameter(1, 0, 45, 2160, 0, 1, null).buildTargetClause()).toContain('lowest P.DEF');
    expect(new TargetParameter(1, 0, 46, 2160, 0, 1, null).buildTargetClause()).toContain('lowest M.DEF');
    expect(new TargetParameter(2, 0, 50, 2160, 0, 1, null).buildTargetClause()).toContain('highest M.ATK (except self)');
    expect(new TargetParameter(2, 0, 51, 2160, 0, 1, null).buildTargetClause()).toContain('physical attacker (except self)');
    expect(new TargetParameter(2, 0, 13196, 2160, 0, 1, null).buildTargetClause()).toContain('mark [ID: 196]');
    expect(new TargetParameter(1, 0, 11078, 825, 0, 1, null).buildTargetClause()).toContain('marked [ID: 78]');
    expect(new TargetParameter(2, 0, 14005, 2160, 0, 99, null).buildTargetClause().toLowerCase()).not.toContain('unknown');
  });
});

describe('Dot C modern JP action handlers', () => {
  it('formats key Dot C playable & enemy actions cleanly in EN', () => {
    useSettingsStore.getState().setLanguage('en');
    const prop = new Property();

    expect(initAction(29, 0, 1, 0, 9999, 90).localizedDetail(100, prop)).toContain('Disables Union Burst');
    expect(initAction(81, 1, 0, 0).localizedDetail(100, prop)).toContain('untargetable');
    expect(initAction(82, 1, 100000001, 0, 180).localizedDetail(100, prop)).toContain('Confusion & Charm');
    expect(initAction(111, 2, 115501308, 0, 0, 0, 0).localizedDetail(100, prop)).toContain('critical damage');
    expect(initAction(114, 129700305, 129700306, 0, 161, 20, 10, 180).localizedDetail(100, prop)).toContain('161');
    expect(initAction(115, 11, 160, 0, 1, 4, 4, 180, 0, 0, 0, 1, 3, 1).localizedDetail(100, prop)).toContain('mark [ID: 160]');
    expect(initAction(116, 1, 0, 0, 4).localizedDetail(100, prop)).toContain('Obsession');
    expect(initAction(118, 1, 245, 0, 1, 0, 0, 0, 18).localizedDetail(100, prop)).toContain('endures lethal damage');
    expect(initAction(121, 1, 0, 99, 1, 0, 0, 0, 180, 1).localizedDetail(100, prop)).toContain('Zombie state');
    expect(initAction(122, 5999999, 0, 0, 90).localizedDetail(100, prop)).toContain('5999999');
    expect(initAction(123, 3, 176, 0, 50, 0, 180).localizedDetail(100, prop)).toContain('50%');
    expect(initAction(124, 193, 0, 0, 0, 0, 8).localizedDetail(100, prop)).toContain('in place of caster');
    expect(initAction(125, 3, 198).localizedDetail(100, prop)).toContain('cannot be targeted');
    expect(initAction(128, 0, 0, 0, 100, 180).localizedDetail(100, prop)).toContain('DoT ailment interval');
    expect(initAction(129, 273, 0, 0, 15, 18, 9).localizedDetail(100, prop)).toContain('converts [15%]');
    expect(initAction(130, 0, 0, 0, 12).localizedDetail(100, prop)).toContain('Harmony');
    expect(initAction(132, 1, 0, 0, 100, 0, 5000000, 3).localizedDetail(100, prop)).toContain('Damage Boost');
    expect(initAction(133, 136000105, 0, 0, 226, 1, 1, 180).localizedDetail(100, prop)).toContain('when target uses UB');
    expect(initAction(134, 1, 0, 0, 10, -1, 180).localizedDetail(100, prop)).toContain('Pursuit');
    expect(initAction(135, 10, 1, 0, 3, 0, 90).localizedDetail(100, prop)).toContain('UB / skill damage');
    expect(initAction(901).localizedDetail(100, prop)).toContain('EX Equipment');
    expect(initAction(902, 7, 0, 1, 100, 0, 45).localizedDetail(100, prop)).toContain('45');
  });
});
