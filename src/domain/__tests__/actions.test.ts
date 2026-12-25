import { describe, expect, it } from 'vitest';
import { Property } from '../Property';
import { ActionType } from '../action/ActionType';
import { ActionParameter } from '../action/ActionParameter';
import { createActionParameter } from '../action/factory';
import { useSettingsStore } from '../../store/settingsStore';

function buildParam(
  rawType: number,
  overrides?: Partial<{
    d1: number;
    d2: number;
    d3: number;
    v1: number;
    v2: number;
    v3: number;
    v4: number;
    v5: number;
    v6: number;
    v7: number;
    tAssign: number;
    tArea: number;
    tRange: number;
    tType: number;
    tNum: number;
    tCount: number;
  }>,
) {
  const o = {
    d1: 1,
    d2: 1,
    d3: 1,
    v1: 10,
    v2: 2,
    v3: 1.5,
    v4: 0.5,
    v5: 12,
    v6: 0,
    v7: 0,
    tAssign: 1,
    tArea: 1,
    tRange: 0,
    tType: 3,
    tNum: 0,
    tCount: 1,
    ...overrides,
  };
  return createActionParameter(rawType).init(
    false,
    100101,
    0,
    1,
    rawType,
    o.d1,
    o.d2,
    o.d3,
    o.v1,
    o.v2,
    o.v3,
    o.v4,
    o.v5,
    o.v6,
    o.v7,
    o.tAssign,
    o.tArea,
    o.tRange,
    o.tType,
    o.tNum,
    o.tCount,
    null,
    null,
  );
}

describe('ActionParameter factory & all ActionType subclasses', () => {
  it('maps every non-unknown ActionType enum value to a concrete subclass', () => {
    const values = Object.values(ActionType).filter(
      (v): v is number => typeof v === 'number' && v > 0,
    );
    expect(values.length).toBeGreaterThanOrEqual(85);
    for (const rawType of values) {
      const param = createActionParameter(rawType);
      expect(param.constructor).not.toBe(ActionParameter);
    }
  });

  it('renders key actions cleanly across Values (0), Formulas (1), and Original (2) modes without NaN or unresolved placeholders', () => {
    const prop = new Property({ atk: 10000, magicStr: 12000, hp: 50000, def: 500 });
    const cases: { name: string; type: number; opts?: Parameters<typeof buildParam>[1] }[] = [
      { name: 'DamageAction phys', type: 1, opts: { d1: 1, v1: 20, v2: 10, v3: 1.5, v4: 0, v5: 0 } },
      { name: 'DamageAction mag crit', type: 1, opts: { d1: 2, v1: 20, v2: 10, v3: 2.0, v4: 0, v5: 1, v6: 1.5 } },
      { name: 'HealAction', type: 4, opts: { d1: 2, v1: 1, v2: 100, v3: 10, v4: 0.5, v5: 0, tAssign: 2 } },
      { name: 'BarrierAction', type: 6, opts: { d1: 5, v1: 500, v2: 20, v3: 18, tAssign: 2 } },
      { name: 'AilmentAction poison', type: 9, opts: { d1: 1, v1: 100, v2: 5, v3: 12, v4: 0 } },
      { name: 'AuraAction ATK+', type: 10, opts: { d1: 10, v1: 1, v2: 50, v3: 5, v4: 12, v5: 0, tAssign: 2 } },
      { name: 'SummonAction', type: 15, opts: { d2: 400101, d3: 1, v7: 50, tAssign: 2 } },
      { name: 'ChangeEnergyAction', type: 16, opts: { d1: 1, v1: 100, v2: 1, tAssign: 2, tType: 7 } },
      { name: 'IfForChildrenAction', type: 23, opts: { d1: 502, d2: 100102, d3: 100103 } },
      { name: 'AdditiveAction', type: 26, opts: { d1: 100101, d2: 1, v1: 1, v2: 0.1, v3: 0 } },
      { name: 'MultipleAction', type: 27, opts: { d1: 100101, d2: 1, v1: 201, v2: 0.5, v3: 0 } },
      { name: 'SealAction', type: 35, opts: { v1: 5, v2: 1, v3: 30, v4: 1, tAssign: 2 } },
      { name: 'AttackFieldAction', type: 36, opts: { d1: 3, v1: 10, v2: 5, v3: 0.5, v4: 0, v5: 8, v6: 0, v7: 200 } },
      { name: 'ChangeSpeedOverlapAction', type: 83, opts: { d1: 2, v1: 0.25, v2: 0, v3: 12, v4: 0, tAssign: 2 } },
      { name: 'PassiveAction', type: 90, opts: { d1: 2, v2: 100, v3: 15 } },
      { name: 'PassiveDamageUpAction', type: 78, opts: { d1: 1, d2: 1, v1: 0.05, v2: 0.5, v3: 12, v4: 0 } },
      { name: 'EnvironmentAction', type: 105, opts: { d2: 137, v1: 20, v2: 0, tAssign: 3 } },
    ];

    useSettingsStore.getState().setLanguage('en');
    for (const style of [0, 1, 2] as const) {
      useSettingsStore.getState().setExpressionStyle(style);
      for (const c of cases) {
        const p = buildParam(c.type, c.opts);
        const out = p.localizedDetail(200, prop);
        expect(out, `${c.name} (style=${style})`).toBeTruthy();
        expect(out, `${c.name} (style=${style}) NaN`).not.toContain('NaN');
        expect(out, `${c.name} (style=${style}) undefined`).not.toContain('undefined');
        expect(out, `${c.name} (style=${style}) unresolved placeholder`).not.toMatch(/%\d+\$[sdf]/);
      }
    }
    useSettingsStore.getState().setExpressionStyle(0);
  });

  it('does not infinitely recurse in PassiveDamageUpAction unknown countType', () => {
    const p = buildParam(78, { d1: 99 });
    const out = p.localizedDetail(100, new Property());
    expect(out).toBeTruthy();
  });

  it('renders DamageCutAction (type 72) as % for d1=1,2,3 and flat for d1=4,5,6', () => {
    useSettingsStore.getState().setLanguage('en');
    useSettingsStore.getState().setExpressionStyle(0);
    const prop = new Property();

    // Ameth-style physical % cut (d1=1, v1=15)
    const pctPhys = buildParam(72, { d1: 1, v1: 15, v2: 0, v3: 18, v4: 0, tAssign: 2, tType: 3 });
    expect(pctPhys.localizedDetail(300, prop)).toContain('[15%]');

    // Yui (New Year) flat all-damage reduction (d1=6, v1=2500)
    const flatAll = buildParam(72, { d1: 6, v1: 2500, v2: 0, v3: 18, v4: 0, tAssign: 2, tType: 3 });
    const flatAllOut = flatAll.localizedDetail(300, prop);
    expect(flatAllOut).toContain('[2500]');
    expect(flatAllOut).not.toContain('2500%');

    // Satsuki flat physical & magical reduction (d1=4,5)
    const flatPhys = buildParam(72, { d1: 4, v1: 50000, v2: 0, v3: 12, v4: 0, tAssign: 2 });
    expect(flatPhys.localizedDetail(300, prop)).not.toContain('%');
    const flatMag = buildParam(72, { d1: 5, v1: 50000, v2: 0, v3: 12, v4: 0, tAssign: 2 });
    expect(flatMag.localizedDetail(300, prop)).not.toContain('%');
  });

  it('treats AuraAction (type 10) actionValue1=3 as percentage', () => {
    useSettingsStore.getState().setLanguage('en');
    useSettingsStore.getState().setExpressionStyle(0);
    // Yui NY 6* UB M.ATK -90% self-debuff (d1=31, v1=3, v2=90, v3=0, v4=12)
    const p = buildParam(10, { d1: 31, d2: 1, v1: 3, v2: 90, v3: 0, v4: 12, v5: 0, tAssign: 2 });
    expect(p.localizedDetail(300, new Property())).toContain('[90%]');
  });

  it('handles Đợt A & Đợt B action sub-cases without CJK leaks or Unknown effect', () => {
    useSettingsStore.getState().setLanguage('en');
    useSettingsStore.getState().setExpressionStyle(0);
    const prop = new Property({ atk: 20000, magicStr: 25000 });

    // AdditiveAction v1=2248 (mark 248), v1=16 (remaining TP), v1=17 (debuff types), flat cap v4=7500
    const addMark = buildParam(26, { d1: 100101, d2: 1, v1: 2248, v2: 3.6, v3: 0, v4: 7500, v5: 0 });
    const addMarkOut = addMark.localizedDetail(300, prop);
    expect(addMarkOut).toContain('Mark [ID: 248]');
    expect(addMarkOut).toContain('Caps at [7500]');

    expect(buildParam(26, { d1: 100101, d2: 1, v1: 16, v2: 0.5, v3: 0 }).localizedDetail(300, prop)).toContain('Remaining TP');
    expect(buildParam(26, { d1: 100101, d2: 1, v1: 17, v2: 0.2, v3: 0 }).localizedDetail(300, prop)).toContain('Debuff Types');

    // MultipleAction v1=2247 (mark 247), v1=5 (damaged count)
    expect(buildParam(27, { d1: 100101, d2: 3, v1: 2247, v2: 1, v3: 0 }).localizedDetail(300, prop)).toContain('Mark [ID: 247]');
    expect(buildParam(27, { d1: 100101, d2: 1, v1: 5, v2: 0.2, v3: 0 }).localizedDetail(300, prop)).toContain('Targets damaged');

    // IfForAllAction new d1 conditions + Magic Dust environment (3162)
    const ifCases: [number, number, string][] = [
      [101, 0, 'Hastened'],
      [730, 30, 'under [30]s'],
      [741, 0, 'higher Physical Attack'],
      [750, 2, 'active barrier'],
      [761, 0, 'Physical Nullify/Absorb barrier'],
      [762, 0, 'Magic Nullify/Absorb barrier'],
      [770, 7, 'debuff type'],
      [900, 0, 'full (100%)'],
      [1900, 0, 'has a barrier'],
      [2000, 1, 'Physical attacker'],
      [2001, 1, 'Magic attacker'],
      [2100, 0, 'specific field is active'],
      [3162, 0, 'Magic Dust'],
    ];
    for (const [d1, v3, expected] of ifCases) {
      const out = buildParam(28, { d1, d2: 100102, d3: 0, v3, tAssign: 2 }).localizedDetail(300, prop);
      expect(out, `d1=${d1}`).toContain(expected);
      expect(out, `d1=${d1} no CJK`).not.toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/);
    }

    // NoDamageAction case 8, TriggerAction 14/15, LoopTriggerAction 14, AilmentAction speed [200%]
    expect(buildParam(21, { d1: 8, v1: 5, v2: 0 }).localizedDetail(300, prop)).toContain('evade Physical and Magic');
    expect(buildParam(17, { d1: 14, v1: 100 }).localizedDetail(300, prop)).toContain('100%');
    expect(buildParam(17, { d1: 15, v1: 100 }).localizedDetail(300, prop)).toContain('enemy is defeated or acts');
    expect(buildParam(42, { d1: 14, d2: 100102, v1: 100, v2: 0, v4: 5 }).localizedDetail(300, prop)).toContain('knocked back');
    expect(buildParam(8, { d1: 2, v1: 2, v2: 0, v3: 18, v4: 0, tAssign: 2 }).localizedDetail(300, prop)).toContain('[200%]');
  });
});
