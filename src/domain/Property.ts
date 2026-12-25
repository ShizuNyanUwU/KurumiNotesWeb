import { PropertyKey } from './PropertyKey';

export class Property {
  hp = 0;
  atk = 0;
  magicStr = 0;
  def = 0;
  magicDef = 0;
  physicalCritical = 0;
  magicCritical = 0;
  waveHpRecovery = 0;
  waveEnergyRecovery = 0;
  dodge = 0;
  physicalPenetrate = 0;
  magicPenetrate = 0;
  lifeSteal = 0;
  hpRecoveryRate = 0;
  energyRecoveryRate = 0;
  energyReduceRate = 0;
  accuracy = 0;

  constructor(init?: Partial<Record<keyof Omit<Property, keyof typeof Property.prototype>, number>>) {
    if (init) {
      Object.assign(this, init);
    }
  }

  static fromRawRow(row: Record<string, unknown>, prefix = ''): Property {
    const p = new Property();
    const num = (col: string) => {
      const v = row[`${prefix}${col}`];
      const n = Number(v);
      return Number.isFinite(n) ? n : 0;
    };
    p.hp = num('hp');
    p.atk = num('atk');
    p.magicStr = num('magic_str');
    p.def = num('def');
    p.magicDef = num('magic_def');
    p.physicalCritical = num('physical_critical');
    p.magicCritical = num('magic_critical');
    p.waveHpRecovery = num('wave_hp_recovery');
    p.waveEnergyRecovery = num('wave_energy_recovery');
    p.dodge = num('dodge');
    p.physicalPenetrate = num('physical_penetrate');
    p.magicPenetrate = num('magic_penetrate');
    p.lifeSteal = num('life_steal');
    p.hpRecoveryRate = num('hp_recovery_rate');
    p.energyRecoveryRate = num('energy_recovery_rate');
    p.energyReduceRate = num('energy_reduce_rate');
    p.accuracy = num('accuracy');
    return p;
  }

  static withKeyAndValue(target: Property | null, key: PropertyKey, value: number): Property {
    const p = target ?? new Property();
    switch (key) {
      case PropertyKey.atk:
        p.atk += value;
        break;
      case PropertyKey.def:
        p.def += value;
        break;
      case PropertyKey.dodge:
        p.dodge += value;
        break;
      case PropertyKey.energyRecoveryRate:
        p.energyRecoveryRate += value;
        break;
      case PropertyKey.energyReduceRate:
        p.energyReduceRate += value;
        break;
      case PropertyKey.hp:
        p.hp += value;
        break;
      case PropertyKey.hpRecoveryRate:
        p.hpRecoveryRate += value;
        break;
      case PropertyKey.lifeSteal:
        p.lifeSteal += value;
        break;
      case PropertyKey.magicCritical:
        p.magicCritical += value;
        break;
      case PropertyKey.magicDef:
        p.magicDef += value;
        break;
      case PropertyKey.magicPenetrate:
        p.magicPenetrate += value;
        break;
      case PropertyKey.magicStr:
        p.magicStr += value;
        break;
      case PropertyKey.physicalCritical:
        p.physicalCritical += value;
        break;
      case PropertyKey.physicalPenetrate:
        p.physicalPenetrate += value;
        break;
      case PropertyKey.waveEnergyRecovery:
        p.waveEnergyRecovery += value;
        break;
      case PropertyKey.waveHpRecovery:
        p.waveHpRecovery += value;
        break;
      case PropertyKey.accuracy:
        p.accuracy += value;
        break;
      default:
        break;
    }
    return p;
  }

  clone(): Property {
    const p = new Property();
    p.hp = this.hp;
    p.atk = this.atk;
    p.magicStr = this.magicStr;
    p.def = this.def;
    p.magicDef = this.magicDef;
    p.physicalCritical = this.physicalCritical;
    p.magicCritical = this.magicCritical;
    p.waveHpRecovery = this.waveHpRecovery;
    p.waveEnergyRecovery = this.waveEnergyRecovery;
    p.dodge = this.dodge;
    p.physicalPenetrate = this.physicalPenetrate;
    p.magicPenetrate = this.magicPenetrate;
    p.lifeSteal = this.lifeSteal;
    p.hpRecoveryRate = this.hpRecoveryRate;
    p.energyRecoveryRate = this.energyRecoveryRate;
    p.energyReduceRate = this.energyReduceRate;
    p.accuracy = this.accuracy;
    return p;
  }

  reverse(): Property {
    return this.multiply(-1);
  }

  plus(other?: Property | null): Property {
    if (!other) return this.clone();
    return this.clone().plusEqual(other);
  }

  plusEqual(other?: Property | null): this {
    if (!other) return this;
    this.hp += other.hp;
    this.atk += other.atk;
    this.magicStr += other.magicStr;
    this.def += other.def;
    this.magicDef += other.magicDef;
    this.physicalCritical += other.physicalCritical;
    this.magicCritical += other.magicCritical;
    this.waveHpRecovery += other.waveHpRecovery;
    this.waveEnergyRecovery += other.waveEnergyRecovery;
    this.dodge += other.dodge;
    this.physicalPenetrate += other.physicalPenetrate;
    this.magicPenetrate += other.magicPenetrate;
    this.lifeSteal += other.lifeSteal;
    this.hpRecoveryRate += other.hpRecoveryRate;
    this.energyRecoveryRate += other.energyRecoveryRate;
    this.energyReduceRate += other.energyReduceRate;
    this.accuracy += other.accuracy;
    return this;
  }

  multiply(multiplier: number): Property {
    return this.clone().multiplyEqual(multiplier);
  }

  multiplyEqual(multiplier: number): this {
    this.hp *= multiplier;
    this.atk *= multiplier;
    this.magicStr *= multiplier;
    this.def *= multiplier;
    this.magicDef *= multiplier;
    this.physicalCritical *= multiplier;
    this.magicCritical *= multiplier;
    this.waveHpRecovery *= multiplier;
    this.waveEnergyRecovery *= multiplier;
    this.dodge *= multiplier;
    this.physicalPenetrate *= multiplier;
    this.magicPenetrate *= multiplier;
    this.lifeSteal *= multiplier;
    this.hpRecoveryRate *= multiplier;
    this.energyRecoveryRate *= multiplier;
    this.energyReduceRate *= multiplier;
    this.accuracy *= multiplier;
    return this;
  }

  getCeiled(): Property {
    const p = new Property();
    p.hp = Math.ceil(this.hp);
    p.atk = Math.ceil(this.atk);
    p.magicStr = Math.ceil(this.magicStr);
    p.def = Math.ceil(this.def);
    p.magicDef = Math.ceil(this.magicDef);
    p.physicalCritical = Math.ceil(this.physicalCritical);
    p.magicCritical = Math.ceil(this.magicCritical);
    p.waveHpRecovery = Math.ceil(this.waveHpRecovery);
    p.waveEnergyRecovery = Math.ceil(this.waveEnergyRecovery);
    p.dodge = Math.ceil(this.dodge);
    p.physicalPenetrate = Math.ceil(this.physicalPenetrate);
    p.magicPenetrate = Math.ceil(this.magicPenetrate);
    p.lifeSteal = Math.ceil(this.lifeSteal);
    p.hpRecoveryRate = Math.ceil(this.hpRecoveryRate);
    p.energyRecoveryRate = Math.ceil(this.energyRecoveryRate);
    p.energyReduceRate = Math.ceil(this.energyReduceRate);
    p.accuracy = Math.ceil(this.accuracy);
    return p;
  }

  roundThenSubtract(other: Property): Property {
    const p = new Property();
    p.hp = this.getRounded(PropertyKey.hp) - other.getRounded(PropertyKey.hp);
    p.atk = this.getRounded(PropertyKey.atk) - other.getRounded(PropertyKey.atk);
    p.magicStr = this.getRounded(PropertyKey.magicStr) - other.getRounded(PropertyKey.magicStr);
    p.def = this.getRounded(PropertyKey.def) - other.getRounded(PropertyKey.def);
    p.magicDef = this.getRounded(PropertyKey.magicDef) - other.getRounded(PropertyKey.magicDef);
    p.physicalCritical =
      this.getRounded(PropertyKey.physicalCritical) - other.getRounded(PropertyKey.physicalCritical);
    p.magicCritical =
      this.getRounded(PropertyKey.magicCritical) - other.getRounded(PropertyKey.magicCritical);
    p.waveHpRecovery =
      this.getRounded(PropertyKey.waveHpRecovery) - other.getRounded(PropertyKey.waveHpRecovery);
    p.waveEnergyRecovery =
      this.getRounded(PropertyKey.waveEnergyRecovery) -
      other.getRounded(PropertyKey.waveEnergyRecovery);
    p.dodge = this.getRounded(PropertyKey.dodge) - other.getRounded(PropertyKey.dodge);
    p.physicalPenetrate =
      this.getRounded(PropertyKey.physicalPenetrate) - other.getRounded(PropertyKey.physicalPenetrate);
    p.magicPenetrate =
      this.getRounded(PropertyKey.magicPenetrate) - other.getRounded(PropertyKey.magicPenetrate);
    p.lifeSteal = this.getRounded(PropertyKey.lifeSteal) - other.getRounded(PropertyKey.lifeSteal);
    p.hpRecoveryRate =
      this.getRounded(PropertyKey.hpRecoveryRate) - other.getRounded(PropertyKey.hpRecoveryRate);
    p.energyRecoveryRate =
      this.getRounded(PropertyKey.energyRecoveryRate) -
      other.getRounded(PropertyKey.energyRecoveryRate);
    p.energyReduceRate =
      this.getRounded(PropertyKey.energyReduceRate) - other.getRounded(PropertyKey.energyReduceRate);
    p.accuracy = this.getRounded(PropertyKey.accuracy) - other.getRounded(PropertyKey.accuracy);
    return p;
  }

  getItem(key: PropertyKey): number {
    switch (key) {
      case PropertyKey.atk:
        return this.atk;
      case PropertyKey.def:
        return this.def;
      case PropertyKey.dodge:
        return this.dodge;
      case PropertyKey.energyRecoveryRate:
        return this.energyRecoveryRate;
      case PropertyKey.energyReduceRate:
        return this.energyReduceRate;
      case PropertyKey.hp:
        return this.hp;
      case PropertyKey.hpRecoveryRate:
        return this.hpRecoveryRate;
      case PropertyKey.lifeSteal:
        return this.lifeSteal;
      case PropertyKey.magicCritical:
        return this.magicCritical;
      case PropertyKey.magicDef:
        return this.magicDef;
      case PropertyKey.magicPenetrate:
        return this.magicPenetrate;
      case PropertyKey.magicStr:
        return this.magicStr;
      case PropertyKey.physicalCritical:
        return this.physicalCritical;
      case PropertyKey.physicalPenetrate:
        return this.physicalPenetrate;
      case PropertyKey.waveEnergyRecovery:
        return this.waveEnergyRecovery;
      case PropertyKey.waveHpRecovery:
        return this.waveHpRecovery;
      case PropertyKey.accuracy:
        return this.accuracy;
      default:
        return 0;
    }
  }

  getRounded(key: PropertyKey): number {
    return Math.round(this.getItem(key));
  }

  getEffectivePhysicalHP(): number {
    return Math.round(this.hp * (1 + this.def / 100));
  }

  getEffectiveMagicalHP(): number {
    return Math.round(this.hp * (1 + this.magicDef / 100));
  }

  getEffectiveHP(physical: number, magical: number): number {
    return Math.round(this.hp * (1 + (this.def * physical + this.magicDef * magical) / 10000));
  }

  getPhysicalDamageCut(): number {
    return this.def / (100.0 + this.def);
  }

  getMagicalDamageCut(): number {
    return this.magicDef / (100.0 + this.magicDef);
  }

  getHpRecovery(): number {
    return 1.0 + this.hpRecoveryRate / 100;
  }

  getTpUpRate(): number {
    return 1.0 + this.energyRecoveryRate / 100;
  }

  getTpRemain(): number {
    return Math.round(this.energyReduceRate * 10.0);
  }
}

// Derived combat formulas matching UnitUtils.kt
export function calcCriticalRate(critical: number, charaLevel: number, targetLevel: number): number {
  if (targetLevel <= 0) return 0;
  const rate = (critical * 0.05 * charaLevel) / targetLevel * 0.01;
  return rate > 1.0 ? 1.0 : Math.max(0, rate);
}

export function calcHpAbsorbRate(lifeSteal: number, targetLevel: number): number {
  const denom = 100.0 + targetLevel + lifeSteal;
  if (denom <= 0) return 0;
  return Math.max(0, lifeSteal / denom);
}

export function calcAccuracyRate(accuracy: number, targetDodge: number): number {
  const denom = targetDodge - accuracy + 100.0;
  if (denom <= 0) return 1.0;
  const rate = 100.0 / denom;
  return rate > 1.0 ? 1.0 : Math.max(0, rate);
}

export function calcDodgeRate(enemyAccuracy: number, dodge: number): number {
  return 1.0 - calcAccuracyRate(enemyAccuracy, dodge);
}

export function calcTpPerAction(tpUpRate: number): number {
  return Math.round(90.0 * tpUpRate);
}

export function calcTpPerKill(tpUpRate: number): number {
  return Math.round(200.0 * tpUpRate);
}
