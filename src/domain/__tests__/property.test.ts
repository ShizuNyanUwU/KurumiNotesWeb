import { describe, expect, it } from 'vitest';
import {
  Property,
  calcAccuracyRate,
  calcCriticalRate,
  calcDodgeRate,
  calcHpAbsorbRate,
  calcTpPerAction,
} from '../Property';
import { Equipment } from '../Equipment';
import { PropertyKey } from '../PropertyKey';

describe('Property & combat formulas', () => {
  it('performs arithmetic, rounding, and EHP/damage-cut calculations accurately', () => {
    const a = new Property({ hp: 10000, atk: 500, def: 100, magicDef: 300, energyRecoveryRate: 25, energyReduceRate: 12.4 });
    const b = new Property({ hp: 2000, atk: 150 });
    const sum = a.plus(b);
    expect(sum.hp).toBe(12000);
    expect(sum.atk).toBe(650);
    expect(sum.getEffectivePhysicalHP()).toBe(24000);
    expect(sum.getEffectiveMagicalHP()).toBe(48000);
    expect(sum.getPhysicalDamageCut()).toBeCloseTo(0.5, 6);
    expect(sum.getMagicalDamageCut()).toBeCloseTo(0.75, 6);
    expect(sum.getTpUpRate()).toBeCloseTo(1.25, 6);
    expect(sum.getTpRemain()).toBe(124);
    expect(calcTpPerAction(sum.getTpUpRate())).toBe(113);
  });

  it('computes crit rate, HP absorb rate, accuracy and dodge rates accurately', () => {
    expect(calcCriticalRate(1000, 100, 100)).toBeCloseTo(0.5, 6);
    expect(calcCriticalRate(5000, 100, 100)).toBe(1.0);
    expect(calcHpAbsorbRate(50, 100)).toBeCloseTo(50 / 250, 6);
    expect(calcAccuracyRate(50, 150)).toBeCloseTo(0.5, 6);
    expect(calcDodgeRate(50, 150)).toBeCloseTo(0.5, 6);
    expect(calcAccuracyRate(100, 50)).toBe(1.0);
  });

  it('calculates UE1 two-tier enhancement scaling properly (<=260 and >260)', () => {
    const base = new Property({ atk: 100 });
    const rate1 = new Property({ atk: 2 });
    const rate2 = new Property({ atk: 3 });
    const ue1 = new Equipment(130011, 'Test UE1', '', 0, 0, 0, 0, 1, 300, base, [rate1, rate2], '', 0);
    expect(ue1.getEnhancedProperty(1).atk).toBe(100);
    expect(ue1.getEnhancedProperty(260).atk).toBe(100 + 2 * 259);
    expect(ue1.getEnhancedProperty(270).atk).toBe(100 + 2 * 259 + 3 * 10);
    expect(ue1.getEnhancedProperty(0).getItem(PropertyKey.atk)).toBe(0);
  });
});
