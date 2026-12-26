import { getString } from '../i18n';
import { Property } from './Property';
import type { SkillActionNode } from './action/ActionParameter';
import { PassiveAction, SummonAction, createActionParameter } from './action/factory';

export enum SkillClass {
  UB = 'UB',
  UB_EVO = 'UB+',
  MAIN1 = 'M1',
  MAIN1_EVO = 'M1+',
  MAIN1_REVO = 'M1++',
  MAIN1_EVO_PRO = 'M1++_PRO',
  MAIN2 = 'M2',
  MAIN2_EVO = 'M2+',
  MAIN2_REVO = 'M2++',
  MAIN3 = 'M3',
  MAIN4 = 'M4',
  MAIN5 = 'M5',
  MAIN6 = 'M6',
  MAIN7 = 'M7',
  MAIN8 = 'M8',
  MAIN9 = 'M9',
  MAIN10 = 'M10',
  SP_UB = 'SPUB',
  SP1 = 'S1',
  SP1_EVO = 'S1+',
  SP1_REVO = 'SP1++',
  SP1_EVO_PRO = 'SP1++_PRO',
  SP2 = 'S2',
  SP2_EVO = 'S2+',
  SP2_REVO = 'SP2++',
  SP3 = 'S3',
  SP4 = 'S4',
  SP5 = 'S5',
  EX1 = 'E1',
  EX1_EVO = 'E1+',
  EX2 = 'E2',
  EX2_EVO = 'E2+',
  EX3 = 'E3',
  EX3_EVO = 'E3+',
  EX4 = 'E4',
  EX4_EVO = 'E4+',
  EX5 = 'E5',
  EX5_EVO = 'E5+',
  UNKNOWN = '',
}

export function skillClassShortBadge(sc: SkillClass): string {
  if (sc === SkillClass.MAIN1_EVO_PRO) return 'M1++';
  if (sc === SkillClass.SP1_EVO_PRO) return 'SP1++';
  return sc;
}

export function skillClassDescription(sc: SkillClass): string {
  switch (sc) {
    case SkillClass.UB:
      return getString('union_burst');
    case SkillClass.UB_EVO:
      return getString('union_burst_evo');
    case SkillClass.MAIN1:
      return getString('main_skill_1');
    case SkillClass.MAIN1_EVO:
      return getString('main_skill_1_evo');
    case SkillClass.MAIN1_REVO:
      return getString('main_skill_1_revo');
    case SkillClass.MAIN1_EVO_PRO:
      return getString('main_skill_1_evo_pro');
    case SkillClass.MAIN2:
      return getString('main_skill_2');
    case SkillClass.MAIN2_EVO:
      return getString('main_skill_2_evo');
    case SkillClass.MAIN2_REVO:
      return getString('main_skill_2_revo');
    case SkillClass.MAIN3:
      return getString('main_skill_3');
    case SkillClass.MAIN4:
      return getString('main_skill_4');
    case SkillClass.MAIN5:
      return getString('main_skill_5');
    case SkillClass.MAIN6:
      return getString('main_skill_6');
    case SkillClass.MAIN7:
      return getString('main_skill_7');
    case SkillClass.MAIN8:
      return getString('main_skill_8');
    case SkillClass.MAIN9:
      return getString('main_skill_9');
    case SkillClass.MAIN10:
      return getString('main_skill_10');
    case SkillClass.SP_UB:
      return getString('sp_union_burst');
    case SkillClass.SP1:
      return getString('sp_skill_1');
    case SkillClass.SP1_EVO:
      return getString('sp_skill_1_evo');
    case SkillClass.SP1_REVO:
      return getString('sp_skill_1_revo');
    case SkillClass.SP1_EVO_PRO:
      return getString('sp_skill_1_evo_pro');
    case SkillClass.SP2:
      return getString('sp_skill_2');
    case SkillClass.SP2_EVO:
      return getString('sp_skill_2_evo');
    case SkillClass.SP2_REVO:
      return getString('sp_skill_2_revo');
    case SkillClass.SP3:
      return getString('sp_skill_3');
    case SkillClass.SP4:
      return getString('sp_skill_4');
    case SkillClass.SP5:
      return getString('sp_skill_5');
    case SkillClass.EX1:
      return getString('ex_skill_1');
    case SkillClass.EX1_EVO:
      return getString('ex_skill_1_evo');
    case SkillClass.EX2:
      return getString('ex_skill_2');
    case SkillClass.EX2_EVO:
      return getString('ex_skill_2_evo');
    case SkillClass.EX3:
      return getString('ex_skill_3');
    case SkillClass.EX3_EVO:
      return getString('ex_skill_3_evo');
    case SkillClass.EX4:
      return getString('ex_skill_4');
    case SkillClass.EX4_EVO:
      return getString('ex_skill_4_evo');
    case SkillClass.EX5:
      return getString('ex_skill_5');
    case SkillClass.EX5_EVO:
      return getString('ex_skill_5_evo');
    default:
      return getString('unknown');
  }
}

export interface RawSkillRow {
  skill_id: number;
  name: string;
  skill_type: number;
  skill_area_width: number;
  skill_cast_time: number;
  boss_ub_cool_time: number;
  description: string;
  icon_type: number;
  actionIds: { actionId: number; dependActionId: number }[];
}

export interface RawSkillActionRow {
  action_id: number;
  class_id: number;
  action_type: number;
  action_detail_1: number;
  action_detail_2: number;
  action_detail_3: number;
  action_value_1: number;
  action_value_2: number;
  action_value_3: number;
  action_value_4: number;
  action_value_5: number;
  action_value_6: number;
  action_value_7: number;
  target_assignment: number;
  target_area: number;
  target_range: number;
  target_type: number;
  target_number: number;
  target_count: number;
}

export interface RfSkillVariant {
  minLv: number;
  maxLv: number;
  skill: Skill;
}

export interface Skill {
  skillId: number;
  skillClass: SkillClass;
  skillName: string;
  skillType: number;
  skillAreaWidth: number;
  skillCastTime: number;
  bossUbCoolTime: number;
  description: string;
  iconType: number;
  enemySkillLevel: number;
  actions: SkillActionNode[];
  summonMinionIds: number[];
  rfVariants?: RfSkillVariant[];
}

export function resolveSkillForLevel(
  skill: Skill,
  level: number,
): { activeSkill: Skill; rfMinLv: number | null } {
  const variants = skill.rfVariants;
  if (!variants || variants.length === 0) {
    return { activeSkill: skill, rfMinLv: null };
  }
  let best: RfSkillVariant | null = null;
  for (const v of variants) {
    if (level >= v.minLv && (v.maxLv === -1 || level <= v.maxLv)) {
      if (!best || v.minLv > best.minLv) {
        best = v;
      }
    }
  }
  if (best) {
    return { activeSkill: best.skill, rfMinLv: best.minLv };
  }
  return { activeSkill: skill, rfMinLv: null };
}

export function buildSkill(
  skillId: number,
  skillClass: SkillClass,
  rawSkillMap: Map<number, RawSkillRow>,
  rawActionMap: Map<number, RawSkillActionRow>,
  enemySkillLevel = 0,
): Skill | null {
  const raw = rawSkillMap.get(skillId);
  if (!raw) return null;

  const isEnemySkill = enemySkillLevel !== 0;
  const actions: SkillActionNode[] = [];

  for (const ref of raw.actionIds) {
    if (!ref.actionId) continue;
    const actRaw = rawActionMap.get(ref.actionId);
    if (!actRaw) continue;
    const node: SkillActionNode = {
      actionId: actRaw.action_id,
      dependActionId: ref.dependActionId,
      classId: actRaw.class_id,
      actionType: actRaw.action_type,
      actionDetail1: actRaw.action_detail_1,
      actionDetail2: actRaw.action_detail_2,
      actionDetail3: actRaw.action_detail_3,
      actionValue1: actRaw.action_value_1,
      actionValue2: actRaw.action_value_2,
      actionValue3: actRaw.action_value_3,
      actionValue4: actRaw.action_value_4,
      actionValue5: actRaw.action_value_5,
      actionValue6: actRaw.action_value_6,
      actionValue7: actRaw.action_value_7,
      targetAssignment: actRaw.target_assignment,
      targetArea: actRaw.target_area,
      targetRange: actRaw.target_range,
      targetType: actRaw.target_type,
      targetNumber: actRaw.target_number,
      targetCount: actRaw.target_count,
      dependAction: null,
      childrenAction: null,
      parameter: createActionParameter(0),
    };
    actions.push(node);
  }

  // Link dependAction & childrenAction
  for (const action of actions) {
    if (action.dependActionId !== 0) {
      const parent = actions.find((a) => a.actionId === action.dependActionId);
      if (parent) {
        action.dependAction = parent;
        if (!parent.childrenAction) parent.childrenAction = [];
        parent.childrenAction.push(action);
      }
    }
  }

  // Build parameters (two passes if a child depends on a parent's actionType)
  for (const action of actions) {
    action.parameter = createActionParameter(action.actionType).init(
      isEnemySkill,
      action.actionId,
      action.dependActionId,
      action.classId,
      action.actionType,
      action.actionDetail1,
      action.actionDetail2,
      action.actionDetail3,
      action.actionValue1,
      action.actionValue2,
      action.actionValue3,
      action.actionValue4,
      action.actionValue5,
      action.actionValue6,
      action.actionValue7,
      action.targetAssignment,
      action.targetArea,
      action.targetRange,
      action.targetType,
      action.targetNumber,
      action.targetCount,
      action.dependAction,
      action.childrenAction,
    );
  }

  const summonMinionIds: number[] = [];
  for (const action of actions) {
    if (action.parameter instanceof SummonAction && action.parameter.summonUnitId > 0) {
      if (!summonMinionIds.includes(action.parameter.summonUnitId)) {
        summonMinionIds.push(action.parameter.summonUnitId);
      }
    }
  }

  return {
    skillId,
    skillClass,
    skillName: raw.name || '',
    skillType: raw.skill_type,
    skillAreaWidth: raw.skill_area_width,
    skillCastTime: raw.skill_cast_time,
    bossUbCoolTime: raw.boss_ub_cool_time,
    description: (raw.description || '').replace(/\\n/g, '\n'),
    iconType: raw.icon_type,
    enemySkillLevel,
    actions,
    summonMinionIds,
  };
}

export function getSkillActionDescriptions(
  skill: Skill,
  level: number,
  property: Property,
): { index: number; text: string; actionType: number; actionId: number }[] {
  return skill.actions.map((action, idx) => ({
    index: idx + 1,
    actionType: action.actionType,
    actionId: action.actionId,
    text: action.parameter.localizedDetail(level, property),
  }));
}

export function getPassiveSkillBonus(skill: Skill, level: number): Property {
  const bonus = new Property();
  for (const a of skill.actions) {
    if (a.parameter instanceof PassiveAction) {
      bonus.plusEqual(a.parameter.propertyItem(level));
    }
  }
  return bonus;
}
