import { describe, expect, it } from 'vitest';
import { Property } from '../Property';
import { createActionParameter } from '../action/factory';
import { useSettingsStore } from '../../store/settingsStore';

function initCond(
  actionType: 23 | 28,
  d1: number,
  d2 = 10010102,
  d3 = 10010103,
  v3 = 0,
  ta = 2,
  tt = 7,
) {
  const param = createActionParameter(actionType);
  param.init(
    false,
    1,
    10010101,
    1,
    actionType,
    d1,
    d2,
    d3,
    1,
    2,
    v3,
    0,
    0,
    0,
    0,
    ta,
    1,
    tt,
    2160,
    0,
    1,
    null,
    null,
  );
  return param.localizedDetail(100, new Property());
}

describe('Conditional actions (IfForChildren 23 & IfForAll 28)', () => {
  it('decodes d1=1700 dynamically from action_value_3 across both types', () => {
    useSettingsStore.getState().setLanguage('en');

    for (const type of [23, 28] as const) {
      const cases: Array<[number, string, string]> = [
        [10, 'Physical Attack', 'raised'],
        [11, 'Physical Attack', 'lowered'],
        [21, 'Physical Defense', 'lowered'],
        [30, 'Magic Attack', 'raised'],
        [31, 'Magic Attack', 'lowered'],
        [41, 'Magic Defense', 'lowered'],
        [60, 'Physical Critical', 'raised'],
        [70, 'Magic Critical', 'raised'],
        [81, 'TP Boost', 'lowered'],
        [110, 'Physical Critical Damage', 'raised'],
        [141, 'Critical Damage received', 'raised'],
        [180, 'Physical Damage Dealt', 'raised'],
        [190, 'Magic Damage Dealt', 'raised'],
        [200, 'Buff Enhancement', 'raised'],
        [210, 'Debuff Enhancement', 'raised'],
      ];

      for (const [v3, expectedStat, expectedDir] of cases) {
        const text = initCond(type, 1700, 10010102, 0, v3);
        expect(text, `type=${type} v3=${v3}`).toContain(expectedStat);
        expect(text, `type=${type} v3=${v3}`).toContain(expectedDir);
        if (v3 !== 41 && v3 !== 40) {
          expect(text, `type=${type} v3=${v3}`).not.toContain('Magic Defense');
        }
      }

      // v3=0 preserves legacy fallback
      expect(initCond(type, 1700, 10010102, 0, 0)).toContain('Magic Defense lowered');
      // Unknown aura stat falls back cleanly with stat ID
      const unk = initCond(type, 1700, 10010102, 0, 991);
      expect(unk).toContain('#991');
      expect(unk).toContain('lowered');
    }
  });

  it('handles newly added and fixed conditional codes for type 23 & 28', () => {
    useSettingsStore.getState().setLanguage('en');

    // d1=102 slowed
    expect(initCond(23, 102, 10010102, 10010103)).toContain('slowed');
    expect(initCond(28, 102, 10010102, 10010103)).toContain('slowed');

    // d1=400 decoying/taunting in IfForAllAction
    expect(initCond(28, 400, 0, 10010103)).toContain('Taunting');

    // d1=599 DoT in IfForChildrenAction
    expect(initCond(23, 599, 10010102, 10010103)).not.toContain('Unknown effect');
    expect(initCond(23, 599, 10010102, 10010103).toLowerCase()).toContain('damage over time');

    // d1=650 / 6252 stacks v3=0 vs v3=20 in type 23 & 28
    expect(initCond(23, 650, 10010102, 0, 0)).not.toContain('greater than or equal to');
    expect(initCond(28, 650, 10010102, 0, 0)).toContain('Mark [ID: 50]');
    expect(initCond(28, 650, 10010102, 0, 0)).not.toContain('stacks');
    expect(initCond(23, 6252, 10010102, 0, 20)).toContain('20');
    expect(initCond(28, 6252, 10010102, 0, 20)).toContain('20');

    // d1=705 non-stealth count in IfForChildrenAction
    expect(initCond(23, 705, 10010102, 0, 0)).toContain('equal to [5]');
    expect(initCond(23, 705, 10010102, 0, 0)).not.toContain('Unknown effect');

    // d1=900 HP check in IfForChildrenAction
    expect(initCond(23, 900, 10010102, 0, 0)).toContain('100%');
    expect(initCond(23, 900, 10010102, 0, 80)).toContain('80%');

    // d1=1504 Frozen & d1=1513 Crystallize
    expect(initCond(23, 1504, 10010102, 10010103)).toContain('Frozen');
    expect(initCond(28, 1513, 10010102, 0)).toContain('Crystallize');

    // d1=2000 / 2001 v3=1 vs v3=3
    expect(initCond(28, 2000, 10010102, 10010103, 1)).toContain('Physical attacker');
    expect(initCond(28, 2000, 0, 10010103, 3)).toContain('[3]');
    expect(initCond(28, 2001, 10010102, 0, 2)).toContain('[2]');

    // d1=4001..4005 element checks
    const elems: Array<[number, string]> = [
      [4001, 'Fire'],
      [4002, 'Water'],
      [4003, 'Wind'],
      [4004, 'Light'],
      [4005, 'Dark'],
    ];
    for (const [d1, label] of elems) {
      expect(initCond(23, d1, 10010102, 0)).toContain(`${label} element`);
      expect(initCond(28, d1, 10010102, 10010103)).toContain(`${label} element`);
    }
  });
});
