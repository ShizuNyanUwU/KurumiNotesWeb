import type { AttackPattern } from './AttackPattern';
import type { Equipment } from './Equipment';
import { Property } from './Property';
import { SkillClass, getPassiveSkillBonus, type Skill } from './Skill';

export interface StoryStatusEntry {
  storyId: number;
  storyName: string;
  charaId: number;
  property: Property;
}

export interface Minion {
  unitId: number;
  unitName: string;
  prefabId: number;
  moveSpeed: number;
  searchAreaWidth: number;
  atkType: number;
  normalAttackCastTime: number;
  skills: Skill[];
  attackPatterns: AttackPattern[];
  rarityProperty: Record<number, Property>;
  rarityPropertyGrowth: Record<number, Property>;
  promotionStatus: Record<number, Property>;
}

export function computeMinionProperty(
  minion: Minion,
  level: number,
  rank: number,
  rarity: number,
): Property {
  const prop = new Property();
  prop.plusEqual(minion.rarityProperty[rarity] ?? minion.rarityProperty[1]);
  const growth = minion.rarityPropertyGrowth[rarity] ?? minion.rarityPropertyGrowth[1];
  if (growth) {
    prop.plusEqual(growth.multiply(level + rank));
  }
  prop.plusEqual(minion.promotionStatus[rank]);

  for (const skill of minion.skills) {
    if (rarity >= 5 && skill.skillClass === SkillClass.EX1_EVO) {
      prop.plusEqual(getPassiveSkillBonus(skill, level));
    } else if (rarity < 5 && skill.skillClass === SkillClass.EX1) {
      prop.plusEqual(getPassiveSkillBonus(skill, level));
    }
  }
  return prop;
}

export interface Chara {
  unitId: number;
  unitConversionId: number;
  charaId: number;
  prefabId: number;
  unitName: string;
  unitNameJp: string;
  actualName: string;
  kana: string;
  searchAreaWidth: number;
  position: 1 | 2 | 3; // 1=Front (<300), 2=Mid (<600), 3=Back (>=600)
  atkType: 1 | 2; // 1=Phys, 2=Mag
  element: number; // 0=unknown, 1=Fire, 2=Water, 3=Wind, 4=Light, 5=Dark
  role: number; // 0=none, 1=Attacker..8=Jammer
  isLimited: boolean;
  moveSpeed: number;
  guildId: number;
  normalAtkCastTime: number;
  age: string;
  guild: string;
  race: string;
  height: string;
  weight: string;
  birthMonth: string;
  birthDay: string;
  bloodType: string;
  favorite: string;
  voice: string;
  catchCopy: string;
  selfText: string;
  comment: string;
  startTime: string;
  startTimeMs: number;

  maxCharaLevel: number;
  maxCharaRank: number;
  maxUniqueEquipmentLevel: number;
  maxRarity: number; // 5 or 6
  defaultRarity: number;

  rarityProperty: Record<number, Property>;
  rarityPropertyGrowth: Record<number, Property>;
  storyStatusList: StoryStatusEntry[];
  storyProperty: Property;
  promotionStatus: Record<number, Property>;
  promotionBonus: Record<number, Property>;
  rankEquipments: Record<number, Equipment[]>;
  uniqueEquipment1: Equipment | null;
  uniqueEquipment2: Equipment | null;
  skills: Skill[];
  attackPatterns: AttackPattern[];
  minionIds: number[];

  // Default computed max property (rarity=maxRarity, rank=maxCharaRank, all max equip & UE & EX)
  charaProperty: Property;
}

export interface CharaStatOptions {
  level?: number;
  rarity?: number;
  rank?: number;
  /** Length up to 6. Each entry is enhance level (0..maxEnhanceLevel) or null if slot unequipped. */
  equipEnhanceLevels?: (number | null)[];
  /** 0 = not equipped, >0 = UE1 enhance level */
  ue1Level?: number;
  /** 0 = not equipped, >0 = UE2 enhance level (1..5) */
  ue2Level?: number;
  /** 0..1 fraction or count of story bonuses applied (true = all stories). Default: true. */
  includeStory?: boolean;
  /** Include EX1 / EX1+ passive skill stat bonus. Default: true. */
  includeExSkill?: boolean;
}

export function getCharaIconId(chara: Pick<Chara, 'prefabId' | 'maxRarity'>, rarity?: number): number {
  const r = rarity ?? chara.maxRarity;
  return chara.prefabId + (r >= 6 ? 60 : 30);
}

export function computeCharaProperty(chara: Chara, opts?: CharaStatOptions): Property {
  const level = opts?.level ?? chara.maxCharaLevel;
  const rarity = opts?.rarity ?? chara.maxRarity;
  const rank = opts?.rank ?? chara.maxCharaRank;
  const includeStory = opts?.includeStory ?? true;
  const includeExSkill = opts?.includeExSkill ?? true;

  const prop = new Property();

  // Rarity base & growth
  prop.plusEqual(chara.rarityProperty[rarity]);
  const growth = chara.rarityPropertyGrowth[rarity];
  if (growth) {
    prop.plusEqual(growth.multiply(level + rank));
  }

  // Story bonus
  if (includeStory) {
    prop.plusEqual(chara.storyProperty);
  }

  // Promotion status & bonus
  prop.plusEqual(chara.promotionStatus[rank]);
  prop.plusEqual(chara.promotionBonus[rank]);

  // Rank equipments
  const equips = chara.rankEquipments[rank] ?? [];
  for (let i = 0; i < equips.length; i++) {
    const eq = equips[i];
    if (!eq || eq.equipmentId === 999999) continue;
    const customEnh = opts?.equipEnhanceLevels?.[i];
    if (customEnh === null) continue;
    const enhLv = customEnh !== undefined ? customEnh : eq.maxEnhanceLevel;
    prop.plusEqual(eq.getEnhancedProperty(enhLv));
  }

  // Passive EX skill
  if (includeExSkill) {
    for (const skill of chara.skills) {
      if (rarity >= 5 && skill.skillClass === SkillClass.EX1_EVO) {
        prop.plusEqual(getPassiveSkillBonus(skill, level));
      } else if (rarity < 5 && skill.skillClass === SkillClass.EX1) {
        prop.plusEqual(getPassiveSkillBonus(skill, level));
      }
    }
  }

  // Unique Equipment 1
  if (chara.uniqueEquipment1) {
    const ue1Lv = opts?.ue1Level !== undefined ? opts.ue1Level : chara.uniqueEquipment1.maxEnhanceLevel;
    if (ue1Lv > 0) {
      prop.plusEqual(chara.uniqueEquipment1.getEnhancedProperty(ue1Lv));
    }
  }

  // Unique Equipment 2
  if (chara.uniqueEquipment2) {
    const ue2Lv = opts?.ue2Level !== undefined ? opts.ue2Level : chara.uniqueEquipment2.maxEnhanceLevel;
    if (ue2Lv > 0) {
      prop.plusEqual(chara.uniqueEquipment2.getEnhancedProperty(ue2Lv));
    }
  }

  return prop;
}
