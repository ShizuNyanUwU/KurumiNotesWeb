import { getString } from '../i18n';
import { getEquipmentIconUrl, getSkillIconUrl, getUnknownIconUrl } from '../db/constants';
import { SkillClass, type Skill } from './Skill';

export interface AttackPatternItem {
  rawPattern: number;
  skillText: string;
  loopMarker: 'start' | 'end' | '';
  loopText: string;
  iconType: 'phys' | 'mag' | 'skill' | 'unknown';
  skillIconId: number;
  skillClass: SkillClass;
}

export interface AttackPattern {
  patternId: number;
  unitId: number;
  loopStart: number;
  loopEnd: number;
  rawPatterns: number[];
  items: AttackPatternItem[];
}

function patternTypeToSkillClass(raw: number): SkillClass {
  switch (raw) {
    case 1001:
      return SkillClass.MAIN1;
    case 1002:
      return SkillClass.MAIN2;
    case 1003:
      return SkillClass.MAIN3;
    case 1004:
      return SkillClass.MAIN4;
    case 1005:
      return SkillClass.MAIN5;
    case 1006:
      return SkillClass.MAIN6;
    case 1007:
      return SkillClass.MAIN7;
    case 1008:
      return SkillClass.MAIN8;
    case 1009:
      return SkillClass.MAIN9;
    case 1010:
      return SkillClass.MAIN10;
    case 2001:
      return SkillClass.SP1;
    case 2002:
      return SkillClass.SP2;
    case 2003:
      return SkillClass.SP3;
    case 2004:
      return SkillClass.SP4;
    case 2005:
      return SkillClass.SP5;
    default:
      return SkillClass.UNKNOWN;
  }
}

function patternTypeLabel(raw: number): string {
  switch (raw) {
    case 1:
      return getString('hit');
    case 1001:
      return getString('main_skill_1');
    case 1002:
      return getString('main_skill_2');
    case 1003:
      return getString('main_skill_3');
    case 1004:
      return getString('main_skill_4');
    case 1005:
      return getString('main_skill_5');
    case 1006:
      return getString('main_skill_6');
    case 1007:
      return getString('main_skill_7');
    case 1008:
      return getString('main_skill_8');
    case 1009:
      return getString('main_skill_9');
    case 1010:
      return getString('main_skill_10');
    case 2001:
      return getString('sp_skill_1');
    case 2002:
      return getString('sp_skill_2');
    case 2003:
      return getString('sp_skill_3');
    case 2004:
      return getString('sp_skill_4');
    case 2005:
      return getString('sp_skill_5');
    default:
      return '';
  }
}

export function buildAttackPattern(
  patternId: number,
  unitId: number,
  loopStart: number,
  loopEnd: number,
  rawPatterns: number[],
  skills: Skill[],
  atkType: number,
): AttackPattern {
  const items: AttackPatternItem[] = [];
  const limit = loopEnd > 0 ? Math.min(rawPatterns.length, loopEnd) : rawPatterns.length;

  for (let i = 0; i < limit; i++) {
    const raw = rawPatterns[i];
    if (!raw) continue;
    const sc = patternTypeToSkillClass(raw);
    const loopMarker: 'start' | 'end' | '' =
      i + 1 === loopStart ? 'start' : i + 1 === loopEnd ? 'end' : '';
    const loopText =
      loopMarker === 'start'
        ? getString('loop_start')
        : loopMarker === 'end'
          ? getString('loop_end')
          : '';

    if (raw === 1) {
      items.push({
        rawPattern: raw,
        skillText: patternTypeLabel(raw),
        loopMarker,
        loopText,
        iconType: atkType === 2 ? 'mag' : 'phys',
        skillIconId: 0,
        skillClass: sc,
      });
    } else {
      const matched = skills.find((s) => s.skillClass === sc);
      items.push({
        rawPattern: raw,
        skillText: patternTypeLabel(raw),
        loopMarker,
        loopText,
        iconType: matched ? 'skill' : 'unknown',
        skillIconId: matched?.iconType ?? 0,
        skillClass: sc,
      });
    }
  }

  return {
    patternId,
    unitId,
    loopStart,
    loopEnd,
    rawPatterns,
    items,
  };
}

export function getAttackPatternIconUrl(item: AttackPatternItem, imageCdnBase: string): string {
  if (item.iconType === 'phys') return getEquipmentIconUrl(101011, imageCdnBase);
  if (item.iconType === 'mag') return getEquipmentIconUrl(101251, imageCdnBase);
  if (item.iconType === 'skill' && item.skillIconId > 0) {
    return getSkillIconUrl(item.skillIconId, imageCdnBase);
  }
  return getUnknownIconUrl(imageCdnBase);
}
