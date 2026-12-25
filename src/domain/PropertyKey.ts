import { getString } from '../i18n';

export enum PropertyKey {
  atk = 'atk',
  def = 'def',
  dodge = 'dodge',
  energyRecoveryRate = 'energyRecoveryRate',
  energyReduceRate = 'energyReduceRate',
  hp = 'hp',
  hpRecoveryRate = 'hpRecoveryRate',
  lifeSteal = 'lifeSteal',
  magicCritical = 'magicCritical',
  magicDef = 'magicDef',
  magicPenetrate = 'magicPenetrate',
  magicStr = 'magicStr',
  physicalCritical = 'physicalCritical',
  physicalPenetrate = 'physicalPenetrate',
  waveEnergyRecovery = 'waveEnergyRecovery',
  waveHpRecovery = 'waveHpRecovery',
  accuracy = 'accuracy',
  unknown = 'unknown',
}

export const ALL_PROPERTY_KEYS: PropertyKey[] = [
  PropertyKey.hp,
  PropertyKey.atk,
  PropertyKey.magicStr,
  PropertyKey.def,
  PropertyKey.magicDef,
  PropertyKey.physicalCritical,
  PropertyKey.magicCritical,
  PropertyKey.waveHpRecovery,
  PropertyKey.waveEnergyRecovery,
  PropertyKey.dodge,
  PropertyKey.physicalPenetrate,
  PropertyKey.magicPenetrate,
  PropertyKey.lifeSteal,
  PropertyKey.hpRecoveryRate,
  PropertyKey.energyRecoveryRate,
  PropertyKey.energyReduceRate,
  PropertyKey.accuracy,
];

export function propertyKeyDescription(key: PropertyKey): string {
  switch (key) {
    case PropertyKey.atk:
      return getString('ATK');
    case PropertyKey.def:
      return getString('DEF');
    case PropertyKey.dodge:
      return getString('Dodge');
    case PropertyKey.energyRecoveryRate:
      return getString('Energy_Recovery_Rate');
    case PropertyKey.energyReduceRate:
      return getString('Energy_Reduce_Rate');
    case PropertyKey.hp:
      return getString('HP');
    case PropertyKey.hpRecoveryRate:
      return getString('HP_Recovery_Rate');
    case PropertyKey.lifeSteal:
      return getString('Life_Steal');
    case PropertyKey.magicCritical:
      return getString('Magic_Critical');
    case PropertyKey.magicDef:
      return getString('Magic_DEF');
    case PropertyKey.magicPenetrate:
      return getString('Magic_Penetrate');
    case PropertyKey.magicStr:
      return getString('Magic_STR');
    case PropertyKey.physicalCritical:
      return getString('Physical_Critical');
    case PropertyKey.physicalPenetrate:
      return getString('Physical_Penetrate');
    case PropertyKey.waveEnergyRecovery:
      return getString('Wave_Energy_Recovery');
    case PropertyKey.waveHpRecovery:
      return getString('Wave_HP_Recovery');
    case PropertyKey.accuracy:
      return getString('Accuracy');
    default:
      return getString('Unknown');
  }
}

/** Map story status_type (1..17) to PropertyKey (matching RawCharaStoryStatus.java). */
export function statusTypeToPropertyKey(statusType: number): PropertyKey {
  switch (statusType) {
    case 1:
      return PropertyKey.hp;
    case 2:
      return PropertyKey.atk;
    case 3:
      return PropertyKey.def;
    case 4:
      return PropertyKey.magicStr;
    case 5:
      return PropertyKey.magicDef;
    case 6:
      return PropertyKey.physicalCritical;
    case 7:
      return PropertyKey.magicCritical;
    case 8:
      return PropertyKey.dodge;
    case 9:
      return PropertyKey.lifeSteal;
    case 10:
      return PropertyKey.waveHpRecovery;
    case 11:
      return PropertyKey.waveEnergyRecovery;
    case 12:
      return PropertyKey.physicalPenetrate;
    case 13:
      return PropertyKey.magicPenetrate;
    case 14:
      return PropertyKey.energyRecoveryRate;
    case 15:
      return PropertyKey.hpRecoveryRate;
    case 16:
      return PropertyKey.energyReduceRate;
    case 17:
      return PropertyKey.accuracy;
    default:
      return PropertyKey.unknown;
  }
}
