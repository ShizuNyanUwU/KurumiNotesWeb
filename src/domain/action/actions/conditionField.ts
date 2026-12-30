import { getString, getWebString } from '../../../i18n';
import { Property } from '../../Property';
import { PropertyKey, propertyKeyDescription } from '../../PropertyKey';
import {
  ActionParameter,
  type ActionValue,
  ClassModifier,
  PercentModifier,
  applyRounding,
  classModifierDesc,
  makeActionValue,
  parsePercentModifier,
  percentModifierDesc,
  roundIfNeed,
} from '../ActionParameter';
import { TargetType } from '../TargetParameter';
import { actionDetailDescription } from '../Ailment';
import { auraTypeDescription } from './coreCombat';

const roundDown = (v: number) => applyRounding(v, 'DOWN');

export function environmentTypeDescription(value: number): string {
  switch (value) {
    case 137:
      return getString('thundering');
    case 162:
      return getWebString('envMagicDust');
    case 175:
      return getWebString('envAbsoluteIce');
    case 207:
      return getWebString('envCursedFlame');
    default:
      return `Environment #${value}`;
  }
}

export function auraConditionDescription(v3: number): string {
  if (v3 === 0) return getString('magic_defence_decreased');
  const auraType =
    v3 === 1 ? 100 : v3 >= 1000 ? Math.trunc((v3 % 1000) / 10) : Math.trunc(v3 / 10);
  let isReduce = v3 % 10 === 1;
  if (auraType >= 14 && auraType <= 17) {
    isReduce = !isReduce;
  }
  const stat = auraTypeDescription(auraType);
  if (stat) {
    return isReduce ? getWebString('ifAuraLowered', stat) : getWebString('ifAuraRaised', stat);
  }
  return isReduce
    ? getWebString('ifAuraUnknownLowered', v3)
    : getWebString('ifAuraUnknownRaised', v3);
}

export function elementConditionDescription(d1: number): string | null {
  switch (d1) {
    case 4001:
      return getWebString('talentFire');
    case 4002:
      return getWebString('talentWater');
    case 4003:
      return getWebString('talentWind');
    case 4004:
      return getWebString('talentLight');
    case 4005:
      return getWebString('talentDark');
    default:
      return null;
  }
}

export function ifTypeDescription(code: number, v3 = 0): string | null {
  switch (code) {
    case 100:
      return getString('controlled');
    case 101:
      return getString('hastened');
    case 102:
      return getWebString('ifSlowed');
    case 200:
      return getString('blinded');
    case 300:
      return getString('charmed_or_confused');
    case 400:
      return getString('decoying');
    case 500:
      return getString('burned');
    case 501:
      return getString('cursed');
    case 502:
      return getString('poisoned');
    case 503:
      return getString('venomed');
    case 504:
      return getString('hexed');
    case 511:
      return getString('cursed_or_hexed');
    case 512:
      return getString('poisoned_or_venomed');
    case 710:
      return getString('breaking');
    case 1400:
      return getString('polymorphed');
    case 1600:
      return getString('feared');
    case 1601:
      return getString('is_invisible');
    case 1700:
      return auraConditionDescription(v3);
    default:
      return null;
  }
}

// Shared base for GiveValueAction / AdditiveAction
export class GiveValueAction extends ActionParameter {
  protected keyType = PropertyKey.unknown;
  protected limitValues: ActionValue[] = [];

  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue2, this.actionValue3, null));
    this.limitValues = [makeActionValue(this.actionValue4, this.actionValue5, null)];
    switch (Math.trunc(this.actionValue1.value)) {
      case 7:
        this.keyType = PropertyKey.atk;
        break;
      case 8:
        this.keyType = PropertyKey.magicStr;
        break;
      case 9:
        this.keyType = PropertyKey.def;
        break;
      case 10:
        this.keyType = PropertyKey.magicDef;
        break;
      default:
        this.keyType = PropertyKey.unknown;
        break;
    }
  }

  protected buildFormulaString(level: number, property: Property): string {
    const v1 = Math.trunc(this.actionValue1.value);
    const expr = this.buildExpression(level, null, 'UNNECESSARY', property, false, false, true);
    const actNum = this.getActionNum(this.actionDetail1);
    let result = super.localizedDetail(level, property);

    switch (v1) {
      case 0:
        result = getString('Modifier_add_s1_HP_to_value_d2_of_effect_d3', expr, this.actionDetail2, actNum);
        break;
      case 1:
        result = getString(
          'Modifier_add_s1_lost_HP_to_value_d2_of_effect_d3',
          expr,
          this.actionDetail2,
          actNum,
        );
        break;
      case 2: {
        const parsed = Number(expr);
        const s1 = Number.isFinite(parsed) ? roundIfNeed(2.0 * parsed) : `2 * ${expr}`;
        result = getString(
          'Modifier_add_s1_count_of_defeated_enemies_to_value_d2_of_effect_d3',
          s1,
          this.actionDetail2,
          actNum,
        );
        break;
      }
      case 4:
        result = getString(
          'Modifier_add_s1_count_of_targets_to_value_d2_of_effect_d3',
          expr,
          this.actionDetail2,
          actNum,
        );
        break;
      case 5:
        result = getString(
          'Modifier_add_s1_count_of_damaged_to_value_d2_of_effect_d3',
          expr,
          this.actionDetail2,
          actNum,
        );
        break;
      case 6:
        result = getString(
          'Modifier_add_s1_total_damage_to_value_d2_of_effect_d3',
          expr,
          this.actionDetail2,
          actNum,
        );
        break;
      case 12:
        result = getString(
          'Modifier_add_s1_count_of_s2_behind_self_to_value_d3_of_effect_d4',
          expr,
          this.targetParameter.buildTargetClause(),
          this.actionDetail2,
          actNum,
        );
        break;
      case 13:
        result = getString(
          'Modifier_add_s1_lost_hp_total_hp_of_s2_behind_self_to_value_d3_of_effect_d4',
          expr,
          this.targetParameter.buildTargetClause(),
          this.actionDetail2,
          actNum,
        );
        break;
      case 15:
        result = getString(
          'Modifier_add_s1_remnant_of_HP_of_s2_value_d3_of_effect_d4',
          expr,
          this.targetParameter.buildTargetClause(),
          this.actionDetail2,
          actNum,
        );
        break;
      case 16:
        result = getWebString('modAddRemainTp', expr, this.actionDetail2, actNum);
        break;
      case 17:
        result = getWebString(
          'modAddDebuffTypes',
          expr,
          this.actionDetail2,
          actNum,
          this.targetParameter.buildTargetClause(),
        );
        break;
      case 102:
      case 103:
        result = getString(
          'Modifier_add_s1_count_of_omemes_value_d2_of_effect_d3',
          expr,
          this.actionDetail2,
          actNum,
        );
        break;
      default:
        if (v1 >= 200 && v1 < 300) {
          result = getString(
            'Modifier_add_s1_stacks_of_mark_ID_d2_to_value_d3_of_effect_d4',
            expr,
            v1 % 200,
            this.actionDetail2,
            actNum,
          );
        } else if (v1 >= 2000 && v1 < 3000) {
          result = getString(
            'Modifier_add_s1_stacks_of_mark_ID_d2_to_value_d3_of_effect_d4',
            expr,
            v1 - 2000,
            this.actionDetail2,
            actNum,
          );
        } else if (v1 >= 7 && v1 <= 10) {
          result = getString(
            'Modifier_add_s1_s2_of_s3_to_value_d4_of_effect_d5',
            expr,
            propertyKeyDescription(this.keyType),
            this.targetParameter.buildTargetClause(),
            this.actionDetail2,
            actNum,
          );
        } else if (v1 >= 20 && v1 < 30) {
          result = getString(
            'Modifier_add_s1_number_on_counter_d2_to_value_d3_of_effect_d4',
            expr,
            v1 % 10,
            this.actionDetail2,
            actNum,
          );
        }
        break;
    }

    if (this.actionValue4.value !== 0 || this.actionValue5.value !== 0) {
      result += getString(
        'The_upper_limit_of_this_effect_is_s',
        this.buildExpression(level, this.limitValues, null, property),
      );
    }
    return result;
  }

  override localizedDetail(level: number, property: Property): string {
    return this.buildFormulaString(level, property);
  }
}

// 26: AdditiveAction
export class AdditiveAction extends GiveValueAction {}

// 27: MultipleAction
export class MultipleAction extends ActionParameter {
  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue2, this.actionValue3, null));
  }

  override localizedDetail(level: number, property: Property): string {
    const v1 = Math.trunc(this.actionValue1.value);
    const expr = this.buildExpression(level, null, 'UNNECESSARY', property, false, false, true);
    const actNum = this.getActionNum(this.actionDetail1);
    if (v1 === 0) {
      return getString(
        'Modifier_multiple_s1_HP_max_HP_to_value_d2_of_effect_d3',
        expr,
        this.actionDetail2,
        actNum,
      );
    }
    if (v1 === 1) {
      return getString(
        'Modifier_multiple_s1_lost_HP_max_HP_to_value_d2_of_effect_d3',
        expr,
        this.actionDetail2,
        actNum,
      );
    }
    if (v1 === 2) {
      return getString(
        'Modifier_multiple_s1_count_of_defeated_enemies_to_value_d2_of_effect_d3',
        expr,
        this.actionDetail2,
        actNum,
      );
    }
    if (v1 === 4) {
      return getString(
        'Multiplies_parameter_d2_of_action_d3_by_s1_x_Number_of_allies',
        expr,
        this.actionDetail2,
        actNum,
      );
    }
    if (v1 === 5) {
      return getWebString('modMulDamagedCount', expr, this.actionDetail2, actNum);
    }
    if (v1 === 102 || v1 === 103) {
      return getWebString('modMulOmemeCount', expr, this.actionDetail2, actNum);
    }
    if (v1 >= 200 && v1 < 300) {
      return getString(
        'Modifier_multiple_s1_stacks_of_mark_ID_d2_to_value_d3_of_effect_d4',
        expr,
        v1 % 200,
        this.actionDetail2,
        actNum,
      );
    }
    if (v1 >= 2000 && v1 < 3000) {
      return getString(
        'Modifier_multiple_s1_stacks_of_mark_ID_d2_to_value_d3_of_effect_d4',
        expr,
        v1 - 2000,
        this.actionDetail2,
        actNum,
      );
    }
    return super.localizedDetail(level, property);
  }
}

// 51, 74: DivideAction
export class DivideAction extends ActionParameter {
  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue2, this.actionValue3, null));
  }

  override localizedDetail(level: number, property: Property): string {
    const v1 = Math.trunc(this.actionValue1.value);
    const expr = this.buildExpression(level, null, 'UNNECESSARY', property, false, false, true);
    const actNum = this.getActionNum(this.actionDetail1);
    if (v1 === 0) {
      return getString(
        'Modifier_multiple_s1_HP_max_HP_to_value_d2_of_effect_d3',
        expr,
        this.actionDetail2,
        this.actionDetail1 % 10,
      );
    }
    if (v1 === 1) {
      return getString(
        'Modifier_multiple_s1_lost_HP_max_HP_to_value_d2_of_effect_d3',
        expr,
        this.actionDetail2,
        actNum,
      );
    }
    if (v1 === 2) {
      return getString(
        'Modifier_multiple_s1_count_of_defeated_enemies_to_value_d2_of_effect_d3',
        expr,
        this.actionDetail2,
        actNum,
      );
    }
    if (v1 === 4) {
      return getString(
        'Modifier_multiple_s1_count_of_targets_to_value_d2_of_effect_d3',
        expr,
        this.actionDetail2,
        actNum,
      );
    }
    if (v1 === 5) {
      return getWebString('modMulDamagedCount', expr, this.actionDetail2, actNum);
    }
    if (v1 === 102 || v1 === 103) {
      return getWebString('modMulOmemeCount', expr, this.actionDetail2, actNum);
    }
    if (v1 >= 200 && v1 < 300) {
      return getString(
        'Modifier_multiple_s1_stacks_of_mark_ID_d2_to_value_d3_of_effect_d4',
        expr,
        v1 % 200,
        this.actionDetail2,
        actNum,
      );
    }
    if (v1 >= 2000 && v1 < 3000) {
      return getString(
        'Modifier_multiple_s1_stacks_of_mark_ID_d2_to_value_d3_of_effect_d4',
        expr,
        v1 - 2000,
        this.actionDetail2,
        actNum,
      );
    }
    return super.localizedDetail(level, property);
  }
}

// 23: IfForChildrenAction
export class IfForChildrenAction extends ActionParameter {
  private trueClause: string | null = null;
  private falseClause: string | null = null;

  protected override childInit(): void {
    const d1 = this.actionDetail1;
    const d2 = this.actionDetail2;
    const d3 = this.actionDetail3;
    const v3 = Math.trunc(this.actionValue3.value);
    const ifDesc = ifTypeDescription(d1, v3);
    const elemDesc = elementConditionDescription(d1);
    const targetAny = this.targetParameter.buildTargetClause(true);
    const target = this.targetParameter.buildTargetClause();

    if (d2 !== 0) {
      const n2 = this.getActionNum(d2);
      if (ifDesc !== null) {
        this.trueClause = getString('use_d1_to_s2_if_s3', n2, targetAny, ifDesc);
      } else if (d1 === 599) {
        this.trueClause = getString('use_d1_if_s2_has_any_dot_debuff', n2, target);
      } else if (d1 >= 600 && d1 < 700) {
        this.trueClause =
          v3 > 0
            ? getString(
                'use_d1_if_s2_is_in_state_of_ID_d3_with_stacks_greater_than_or_equal_to_d4',
                n2,
                targetAny,
                d1 - 600,
                v3,
              )
            : getString('use_d1_to_s2_in_state_of_ID_d3', n2, targetAny, d1 - 600);
      } else if (d1 === 700) {
        this.trueClause = getString('use_d1_to_s2_if_it_is_alone', n2, targetAny);
      } else if (d1 >= 701 && d1 < 710) {
        this.trueClause = getString(
          'use_d1_if_the_count_of_s2_except_stealth_units_is_d3',
          n2,
          target,
          d1 - 700,
        );
      } else if (d1 === 900) {
        this.trueClause =
          v3 === 0
            ? getWebString('ifHpFullTrue', n2, targetAny)
            : getWebString('ifHpAtLeastTrue', n2, targetAny, v3);
      } else if (d1 >= 901 && d1 < 1000) {
        this.trueClause = getString('use_d1_if_s2_HP_is_below_d3', n2, targetAny, d1 - 900);
      } else if (d1 === 1300) {
        this.trueClause = getString('use_d1_to_s2_if_target_is_magical_type', n2, targetAny);
      } else if (d1 >= 1500 && d1 < 1600) {
        this.trueClause = getString(
          'use_d1_to_s2_if_s3',
          n2,
          targetAny,
          getWebString('ifAilmentState', actionDetailDescription(d1 - 1500)),
        );
      } else if (d1 === 1800) {
        this.trueClause = getString('Performs_d1_to_s2_if_it_is_a_multi_target_unit', n2, target);
      } else if (d1 === 1900) {
        this.trueClause = getString(
          'Performs_d1_on_s2_if_the_target_possesses_a_barrier',
          n2,
          targetAny,
        );
      } else if (elemDesc !== null) {
        this.trueClause = getWebString('ifElementTrue', n2, targetAny, elemDesc);
      } else if (d1 >= 6000 && d1 < 7000) {
        this.trueClause =
          v3 > 0
            ? getString(
                'use_d1_if_s2_is_in_state_of_ID_d3_with_stacks_greater_than_or_equal_to_d4',
                n2,
                targetAny,
                d1 - 6000,
                v3,
              )
            : getString('use_d1_to_s2_in_state_of_ID_d3', n2, targetAny, d1 - 6000);
      }
    }

    if (d3 !== 0) {
      const n3 = this.getActionNum(d3);
      if (ifDesc !== null) {
        this.falseClause = getString('use_d1_to_s2_if_not_s3', n3, targetAny, ifDesc);
      } else if (d1 === 599) {
        this.falseClause = getString('use_d1_if_s2_has_no_dot_debuff', n3, target);
      } else if (d1 >= 600 && d1 < 700) {
        this.falseClause =
          v3 > 0
            ? getString(
                'use_d1_if_s2_is_not_in_state_of_ID_d3_with_stacks_greater_than_or_equal_to_d4',
                n3,
                targetAny,
                d1 - 600,
                v3,
              )
            : getString('use_d1_to_s2_if_not_in_state_of_ID_d3', n3, targetAny, d1 - 600);
      } else if (d1 === 700) {
        this.falseClause = getString('use_d1_to_s2_if_it_is_not_alone', n3, targetAny);
      } else if (d1 >= 701 && d1 < 710) {
        this.falseClause = getString(
          'use_d1_if_the_count_of_s2_except_stealth_units_is_not_d3',
          n3,
          target,
          d1 - 700,
        );
      } else if (d1 === 900) {
        this.falseClause =
          v3 === 0
            ? getWebString('ifHpFullFalse', n3, targetAny)
            : getWebString('ifHpAtLeastFalse', n3, targetAny, v3);
      } else if (d1 >= 901 && d1 < 1000) {
        this.falseClause = getString('use_d1_if_s2_HP_is_not_below_d3', n3, targetAny, d1 - 900);
      } else if (d1 === 1300) {
        this.falseClause = getString('use_d1_to_s2_if_target_is_not_magical_type', n3, targetAny);
      } else if (d1 >= 1500 && d1 < 1600) {
        this.falseClause = getString(
          'use_d1_to_s2_if_not_s3',
          n3,
          targetAny,
          getWebString('ifAilmentState', actionDetailDescription(d1 - 1500)),
        );
      } else if (d1 === 1800) {
        this.falseClause = getString(
          'Performs_d1_to_s2_if_it_is_not_a_multi_target_unit',
          n3,
          target,
        );
      } else if (d1 === 1900) {
        this.falseClause = getString(
          'Performs_d1_on_s2_if_the_target_does_not_possess_a_barrier',
          n3,
          targetAny,
        );
      } else if (elemDesc !== null) {
        this.falseClause = getWebString('ifElementFalse', n3, targetAny, elemDesc);
      } else if (d1 >= 6000 && d1 < 7000) {
        this.falseClause =
          v3 > 0
            ? getString(
                'use_d1_if_s2_is_not_in_state_of_ID_d3_with_stacks_greater_than_or_equal_to_d4',
                n3,
                targetAny,
                d1 - 6000,
                v3,
              )
            : getString('use_d1_to_s2_if_not_in_state_of_ID_d3', n3, targetAny, d1 - 6000);
      }
    }
  }

  override localizedDetail(level: number, property: Property): string {
    const d1 = this.actionDetail1;
    const d2 = this.actionDetail2;
    const d3 = this.actionDetail3;
    if (this.trueClause && this.falseClause) {
      return getString('Condition_s', this.trueClause + this.falseClause);
    }
    if (this.trueClause) {
      return getString('Condition_s', this.trueClause);
    }
    if (this.falseClause) {
      return getString('Condition_s', this.falseClause);
    }
    if (d1 >= 0 && d1 < 100) {
      if (d2 !== 0 && d3 !== 0) {
        return getString(
          'Random_event_d1_chance_use_d2_otherwise_d3',
          d1,
          this.getActionNum(d2),
          this.getActionNum(d3),
        );
      }
      if (d2 !== 0) {
        return getString('Random_event_d1_chance_use_d2', d1, this.getActionNum(d2));
      }
      if (d3 !== 0) {
        return getString('Random_event_d1_chance_use_d2', 100 - d1, this.getActionNum(d3));
      }
    }
    return super.localizedDetail(level, property);
  }
}

// 28: IfForAllAction
export class IfForAllAction extends ActionParameter {
  private trueClause: string | null = null;
  private falseClause: string | null = null;

  protected override childInit(): void {
    const d1 = this.actionDetail1;
    const d2 = this.actionDetail2;
    const d3 = this.actionDetail3;
    const v3 = Math.trunc(this.actionValue3.value);
    const ifDesc = ifTypeDescription(d1, v3);
    const elemDesc = elementConditionDescription(d1);
    const targetAny = this.targetParameter.buildTargetClause(true);
    const target = this.targetParameter.buildTargetClause();

    if (d2 !== 0) {
      const n2 = this.getActionNum(d2);
      if (d1 >= 0 && d1 < 100) {
        this.trueClause = getString('d1_chance_use_d2', d1, n2);
      } else if (d1 >= 500 && d1 <= 512 && ifDesc) {
        this.trueClause = getString('use_d1_if_s2_has_s3', n2, target, ifDesc);
      } else if (ifDesc !== null) {
        this.trueClause = getString('use_d1_to_s2_if_s3', n2, targetAny, ifDesc);
      } else if (d1 === 599) {
        this.trueClause = getString('use_d1_if_s2_has_any_dot_debuff', n2, target);
      } else if (d1 >= 600 && d1 < 700) {
        this.trueClause =
          v3 === 0
            ? getString('use_d1_to_s2_in_state_of_ID_d3', n2, targetAny, d1 - 600)
            : getString(
                'use_d1_if_s2_is_in_state_of_ID_d3_with_stacks_greater_than_or_equal_to_d4',
                n2,
                targetAny,
                d1 - 600,
                v3,
              );
      } else if (d1 === 700) {
        this.trueClause = getString('use_d1_if_s2_is_alone', n2, targetAny);
      } else if (d1 >= 701 && d1 < 710) {
        this.trueClause = getString(
          'use_d1_if_the_count_of_s2_except_stealth_units_is_d3',
          n2,
          target,
          d1 - 700,
        );
      } else if (d1 === 720) {
        this.trueClause = getString('use_d1_if_among_s2_exists_unit_ID_d3', n2, target, v3);
      } else if (d1 === 721) {
        this.trueClause = getString('use_d1_to_s2_in_state_of_ID_d3', n2, targetAny, v3);
      } else if (d1 === 730) {
        this.trueClause = getWebString('ifTimeBelowTrue', n2, v3);
      } else if (d1 === 741) {
        this.trueClause = getWebString('ifHigherAtkAllyTrue', n2);
      } else if (d1 === 750) {
        this.trueClause = getWebString('ifBarrierCountTrue', n2, targetAny, v3);
      } else if (d1 === 761) {
        this.trueClause = getWebString('ifPhysBarrierTrue', n2, targetAny);
      } else if (d1 === 762) {
        this.trueClause = getWebString('ifMagBarrierTrue', n2, targetAny);
      } else if (d1 === 770) {
        this.trueClause = getWebString('ifDebuffCountTrue', n2, targetAny, v3);
      } else if (d1 === 900) {
        this.trueClause =
          v3 === 0
            ? getWebString('ifHpFullTrue', n2, targetAny)
            : getWebString('ifHpAtLeastTrue', n2, targetAny, v3);
      } else if (d1 >= 901 && d1 < 1000) {
        this.trueClause = getString('use_d1_if_s2_HP_is_below_d3', n2, targetAny, d1 - 900);
      } else if (d1 === 1000) {
        this.trueClause = getString('if_target_is_defeated_by_the_last_effect_then_use_d', n2);
      } else if (d1 === 1001) {
        this.trueClause = getString('Use_s_if_this_skill_get_critical', n2);
      } else if (d1 >= 1200 && d1 < 1300) {
        this.trueClause = getString(
          'counter_d3_is_greater_than_or_equal_to_d1_then_use_d2',
          d1 % 10,
          n2,
          Math.trunc((d1 % 100) / 10),
        );
      } else if (d1 >= 1500 && d1 < 1600) {
        this.trueClause = getString(
          'use_d1_to_s2_if_s3',
          n2,
          targetAny,
          getWebString('ifAilmentState', actionDetailDescription(d1 - 1500)),
        );
      } else if (d1 === 1800) {
        this.trueClause = getString('Performs_d1_if_s2_is_a_multi_target_unit', n2, target);
      } else if (d1 === 1900) {
        this.trueClause = getString('Performs_d1_on_s2_if_the_target_possesses_a_barrier', n2, targetAny);
      } else if (d1 === 2000) {
        this.trueClause =
          v3 > 1
            ? getWebString('ifTargetIsPhysCountTrue', n2, target, v3)
            : getWebString('ifTargetIsPhysTrue', n2, targetAny);
      } else if (d1 === 2001) {
        this.trueClause =
          v3 > 1
            ? getWebString('ifTargetIsMagCountTrue', n2, target, v3)
            : getString('use_d1_to_s2_if_target_is_magical_type', n2, targetAny);
      } else if (d1 === 2100) {
        this.trueClause = getString('Condition_if_the_specific_field_exists_then_use_d', n2);
      } else if (elemDesc !== null) {
        this.trueClause = getWebString('ifElementTrue', n2, targetAny, elemDesc);
      } else if (d1 >= 6000 && d1 < 7000 && v3 === 0) {
        this.trueClause = getString('use_d1_to_s2_in_state_of_ID_d3', n2, targetAny, d1 - 6000);
      } else if (d1 >= 6000 && d1 < 7000) {
        this.trueClause = getString(
          'use_d1_if_s2_is_in_state_of_ID_d3_with_stacks_greater_than_or_equal_to_d4',
          n2,
          targetAny,
          d1 - 6000,
          v3,
        );
      } else if (d1 >= 3000 && d1 < 4000) {
        this.trueClause = getString(
          'Performs_action_d1_in_case_of_the_battle_field_is_covered_by_s2',
          n2,
          environmentTypeDescription(d1 - 3000),
        );
      }
    } else if (d3 === 0) {
      this.trueClause = getString('no_effect');
    }

    if (d3 !== 0) {
      const n3 = this.getActionNum(d3);
      if (d1 >= 0 && d1 < 100) {
        this.falseClause = getString('d1_chance_use_d2', 100 - d1, n3);
      } else if (d1 >= 500 && d1 <= 512 && ifDesc) {
        this.falseClause = getString('use_d1_if_s2_does_not_have_s3', n3, target, ifDesc);
      } else if (ifDesc !== null) {
        this.falseClause = getString('use_d1_to_s2_if_not_s3', n3, targetAny, ifDesc);
      } else if (d1 === 599) {
        this.falseClause = getString('use_d1_if_s2_has_no_dot_debuff', n3, target);
      } else if (d1 >= 600 && d1 < 700) {
        this.falseClause =
          v3 === 0
            ? getString('use_d1_to_s2_if_not_in_state_of_ID_d3', n3, targetAny, d1 - 600)
            : getString(
                'use_d1_if_s2_is_not_in_state_of_ID_d3_with_stacks_greater_than_or_equal_to_d4',
                n3,
                targetAny,
                d1 - 600,
                v3,
              );
      } else if (d1 === 700) {
        this.falseClause = getString('use_d1_if_s2_is_not_alone', n3, targetAny);
      } else if (d1 >= 701 && d1 < 710) {
        this.falseClause = getString(
          'use_d1_if_the_count_of_s2_except_stealth_units_is_not_d3',
          n3,
          target,
          d1 - 700,
        );
      } else if (d1 === 720) {
        this.falseClause = getString('use_d1_if_among_s2_does_not_exists_unit_ID_d3', n3, target, v3);
      } else if (d1 === 721) {
        this.falseClause = getString('use_d1_to_s2_if_not_in_state_of_ID_d3', n3, targetAny, v3);
      } else if (d1 === 730) {
        this.falseClause = getWebString('ifTimeBelowFalse', n3, v3);
      } else if (d1 === 741) {
        this.falseClause = getWebString('ifHigherAtkAllyFalse', n3);
      } else if (d1 === 750) {
        this.falseClause = getWebString('ifBarrierCountFalse', n3, targetAny, v3);
      } else if (d1 === 761) {
        this.falseClause = getWebString('ifPhysBarrierFalse', n3, targetAny);
      } else if (d1 === 762) {
        this.falseClause = getWebString('ifMagBarrierFalse', n3, targetAny);
      } else if (d1 === 770) {
        this.falseClause = getWebString('ifDebuffCountFalse', n3, targetAny, v3);
      } else if (d1 === 900) {
        this.falseClause =
          v3 === 0
            ? getWebString('ifHpFullFalse', n3, targetAny)
            : getWebString('ifHpAtLeastFalse', n3, targetAny, v3);
      } else if (d1 >= 901 && d1 < 1000) {
        this.falseClause = getString('use_d1_if_s2_HP_is_not_below_d3', n3, targetAny, d1 - 900);
      } else if (d1 === 1000) {
        this.falseClause = getString('if_target_is_not_defeated_by_the_last_effect_then_use_d', n3);
      } else if (d1 === 1001) {
        this.falseClause = getString('Use_s_if_this_skill_not_get_critical', n3);
      } else if (d1 >= 1200 && d1 < 1300) {
        this.falseClause = getString(
          'counter_d3_is_less_than_d1_then_use_d2',
          d1 % 10,
          n3,
          Math.trunc((d1 % 100) / 10),
        );
      } else if (d1 >= 1500 && d1 < 1600) {
        this.falseClause = getString(
          'use_d1_to_s2_if_not_s3',
          n3,
          targetAny,
          getWebString('ifAilmentState', actionDetailDescription(d1 - 1500)),
        );
      } else if (d1 === 1800) {
        this.falseClause = getString('Performs_d1_if_s2_is_not_a_multi_target_unit', n3, target);
      } else if (d1 === 1900) {
        this.falseClause = getString(
          'Performs_d1_on_s2_if_the_target_does_not_possess_a_barrier',
          n3,
          targetAny,
        );
      } else if (d1 === 2000) {
        this.falseClause =
          v3 > 1
            ? getWebString('ifTargetIsPhysCountFalse', n3, target, v3)
            : getWebString('ifTargetIsPhysFalse', n3, targetAny);
      } else if (d1 === 2001) {
        this.falseClause =
          v3 > 1
            ? getWebString('ifTargetIsMagCountFalse', n3, target, v3)
            : getString('use_d1_to_s2_if_target_is_not_magical_type', n3, targetAny);
      } else if (d1 === 2100) {
        this.falseClause = getWebString('ifFieldNotActive', n3);
      } else if (elemDesc !== null) {
        this.falseClause = getWebString('ifElementFalse', n3, targetAny, elemDesc);
      } else if (d1 >= 6000 && d1 < 7000 && v3 === 0) {
        this.falseClause = getString(
          'use_d1_to_s2_if_not_in_state_of_ID_d3',
          n3,
          targetAny,
          d1 - 6000,
        );
      } else if (d1 >= 6000 && d1 < 7000) {
        this.falseClause = getString(
          'use_d1_if_s2_is_not_in_state_of_ID_d3_with_stacks_greater_than_or_equal_to_d4',
          n3,
          targetAny,
          d1 - 6000,
          v3,
        );
      } else if (d1 >= 3000 && d1 < 4000) {
        this.falseClause = getString(
          'Performs_action_d1_in_case_of_the_battle_field_is_not_covered_by_s2',
          n3,
          environmentTypeDescription(d1 - 3000),
        );
      }
    } else if (d2 === 0) {
      this.falseClause = getString('no_effect');
    }
  }

  override localizedDetail(level: number, property: Property): string {
    if (this.trueClause && this.falseClause) {
      return getString('Exclusive_condition_s', this.trueClause + this.falseClause);
    }
    if (this.trueClause) {
      return getString('Exclusive_condition_s', this.trueClause);
    }
    if (this.falseClause) {
      return getString('Exclusive_condition_s', this.falseClause);
    }
    return super.localizedDetail(level, property);
  }
}

// 43: IfHasTargetAction
export class IfHasTargetAction extends ActionParameter {}

// 53: IFExistsFieldForAllAction
export class IFExistsFieldForAllAction extends ActionParameter {
  override localizedDetail(level: number, property: Property): string {
    if (this.actionDetail2 !== 0 && this.actionDetail3 !== 0) {
      return getString(
        'Condition_if_the_specific_field_exists_then_use_d1_otherwise_d2',
        this.getActionNum(this.actionDetail2),
        this.getActionNum(this.actionDetail3),
      );
    }
    if (this.actionDetail2 !== 0) {
      return getString(
        'Condition_if_the_specific_field_exists_then_use_d',
        this.getActionNum(this.actionDetail2),
      );
    }
    return super.localizedDetail(level, property);
  }
}

// 108: IfContainsUnitGroupAction
export class IfContainsUnitGroupAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getString(
      'Enabled_if_s1_in_group_d2_or_d3',
      this.targetParameter.buildTargetClause(true),
      this.actionDetail1,
      this.actionDetail2,
    );
  }
}

// 17: TriggerAction
export class TriggerAction extends ActionParameter {
  override localizedDetail(level: number, property: Property): string {
    switch (this.actionDetail1) {
      case 2:
        return getString('Trigger_d_on_damaged', Math.round(this.actionValue1.value));
      case 3:
        return getString('Trigger_HP_is_below_d', Math.round(this.actionValue3.value));
      case 4:
        return getString('Trigger_d_on_dead', Math.round(this.actionValue1.value));
      case 5:
        return getString('Trigger_d_on_critical_damaged', Math.round(this.actionValue1.value));
      case 7:
        return getString('Trigger_Left_time_is_below_s_sec', Math.round(this.actionValue3.value));
      case 8:
        return getString('Trigger_d_on_stealth', Math.round(this.actionValue1.value));
      case 9:
        return getString(
          'Trigger_d1_on_break_and_last_for_s2_sec',
          Math.round(this.actionValue1.value),
          this.actionValue3.value,
        );
      case 10:
        return getString('Trigger_d_on_dot_damaged', Math.round(this.actionValue1.value));
      case 11:
        return getString('Trigger_d_on_all_targets_break', Math.round(this.actionValue1.value));
      case 14:
        return getWebString('triggerOnTargetAction', Math.round(this.actionValue1.value));
      case 15:
        return getWebString('triggerOnEnemyEvent', Math.round(this.actionValue1.value));
      default:
        return super.localizedDetail(level, property);
    }
  }
}

// 42: LoopTriggerAction
export class LoopTriggerAction extends ActionParameter {
  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
  }

  override localizedDetail(level: number, property: Property): string {
    if (this.actionDetail1 === 2) {
      return getString(
        'Condition_s1_chance_use_d2_when_takes_damage_within_s3_sec',
        this.buildExpression(level, null, null, property),
        this.getActionNum(this.actionDetail2),
        this.actionValue4.valueString(),
      );
    }
    if (this.actionDetail1 === 14) {
      return getWebString(
        'loopTriggerOnControl',
        this.buildExpression(level, null, null, property),
        this.getActionNum(this.actionDetail2),
        this.actionValue4.valueString(),
      );
    }
    return super.localizedDetail(level, property);
  }
}

// 63: LoopMotionRepeatAction
export class LoopMotionRepeatAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    const main = getString(
      'Repeat_effect_d1_every_s2_sec_up_to_s3_sec_break_if_taken_more_than_s4_damage',
      this.getActionNum(this.actionDetail1),
      this.actionValue2.valueString(),
      this.actionValue1.valueString(),
      this.actionValue3.valueString(),
    );
    const s =
      this.actionDetail2 !== 0
        ? getString('use_d_after_time_up', this.getActionNum(this.actionDetail2))
        : '';
    const f =
      this.actionDetail3 !== 0
        ? getString('use_d_after_break', this.getActionNum(this.actionDetail3))
        : '';
    return main + s + f;
  }
}

// 45: SkillExecCountAction
export class SkillExecCountAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getString(
      'Add_d1_to_the_counter_d2',
      this.actionDetail1,
      Math.trunc(this.actionValue1.value),
    );
  }
}

// 75: ActionByHitCountAction
export class ActionByHitCountAction extends ActionParameter {
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.durationValues = [makeActionValue(this.actionValue3, this.actionValue4, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    const lim =
      this.actionValue5.value > 0
        ? getString('max_s_times', roundIfNeed(this.actionValue5.value))
        : '';
    if (this.actionDetail1 === 3) {
      return getString(
        'Use_d1_s2_every_s3_hits_in_next_s4_sec',
        this.getActionNum(this.actionDetail2),
        lim,
        roundIfNeed(this.actionValue1.value),
        this.buildExpression(level, this.durationValues, 'UNNECESSARY', property),
      );
    }
    return super.localizedDetail(level, property);
  }
}

// 36: AttackFieldAction
export class AttackFieldAction extends ActionParameter {
  private damageClass = ClassModifier.physical;
  private isRepeat = false;
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.damageClass = this.actionDetail1 % 2 === 0 ? ClassModifier.magical : ClassModifier.physical;
    this.isRepeat = this.actionDetail1 > 2;
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
    this.actionValues.push(
      makeActionValue(
        this.actionValue3,
        this.actionValue4,
        this.damageClass === ClassModifier.magical ? PropertyKey.magicStr : PropertyKey.atk,
      ),
    );
    this.durationValues = [makeActionValue(this.actionValue5, this.actionValue6, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    if (!this.isRepeat) return super.localizedDetail(level, property);
    const radius = Math.trunc(this.actionValue7.value);
    const expr = this.buildExpression(level, null, null, property);
    const dmgClass = classModifierDesc(this.damageClass);
    const dur = this.buildExpression(level, this.durationValues, 'UNNECESSARY', property);
    const target = this.targetParameter.buildTargetClause();
    if (this.targetParameter.targetType === TargetType.absolute) {
      return getString(
        'Summon_a_field_of_radius_d1_to_deal_s2_s3_damage_per_second_for_s4_sec_to_s5',
        radius,
        expr,
        dmgClass,
        dur,
        target,
      );
    }
    return getString(
      'Summon_a_field_of_radius_d1_at_position_of_s2_to_deal_s3_s4_damage_per_second_for_s5_sec',
      radius,
      target,
      expr,
      dmgClass,
      dur,
    );
  }
}

// 37: HealFieldAction
export class HealFieldAction extends ActionParameter {
  private healClass = ClassModifier.physical;
  private percentModifier = PercentModifier.number;
  private isRepeat = false;
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.healClass = this.actionDetail1 % 2 === 0 ? ClassModifier.magical : ClassModifier.physical;
    this.percentModifier = parsePercentModifier(this.actionDetail2);
    this.isRepeat = this.actionDetail1 > 2;
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
    this.actionValues.push(
      makeActionValue(
        this.actionValue3,
        this.actionValue4,
        this.healClass === ClassModifier.magical ? PropertyKey.magicStr : PropertyKey.atk,
      ),
    );
    this.durationValues = [makeActionValue(this.actionValue5, this.actionValue6, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    if (!this.isRepeat) return super.localizedDetail(level, property);
    const radius = Math.trunc(this.actionValue7.value);
    const target = this.targetParameter.buildTargetClause();
    const expr = this.buildExpression(level, null, null, property);
    const pct = percentModifierDesc(this.percentModifier);
    const dur = this.buildExpression(level, this.durationValues, 'UNNECESSARY', property);
    if (this.targetParameter.targetType === TargetType.absolute) {
      return getString(
        'Summon_a_healing_field_of_radius_d1_to_heal_s2_s3_s4_HP_per_second_for_5s_sec',
        radius,
        target,
        expr,
        pct,
        dur,
      );
    }
    return getString(
      'Summon_a_healing_field_of_radius_d1_at_position_of_s2_to_heal_s3_s4_HP_per_second_for_s5_sec',
      radius,
      target,
      expr,
      pct,
      dur,
    );
  }
}

// 39: AbnormalStateFieldAction
export class AbnormalStateFieldAction extends ActionParameter {
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.durationValues = [makeActionValue(this.actionValue1, this.actionValue2, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    return getString(
      'Summon_a_field_of_radius_d1_on_s2_to_cast_effect_d3_for_s4_sec',
      Math.trunc(this.actionValue3.value),
      this.targetParameter.buildTargetClause(),
      this.getActionNum(this.actionDetail1),
      this.buildExpression(level, this.durationValues, 'UNNECESSARY', property),
    );
  }
}

// 40: ChangeSpeedFieldAction
export class ChangeSpeedFieldAction extends ActionParameter {}

// 83: ChangeSpeedOverlapAction
export class ChangeSpeedOverlapAction extends ActionParameter {
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
    this.durationValues = [makeActionValue(this.actionValue3, this.actionValue4, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    const raw = this.buildExpression(level, null, 'UNNECESSARY', property);
    const num = Number(raw);
    const pctStr = Number.isFinite(num) ? roundIfNeed(num * 100) : `${raw} * 100`;
    const target = this.targetParameter.buildTargetClause();
    const dur = this.buildExpression(level, this.durationValues, 'UNNECESSARY', property);
    if (this.actionDetail1 === 1) {
      return getString('Decrease_s1_ATK_SPD_by_s2_for_s3_sec', target, pctStr, dur);
    }
    return getString('Increase_s1_ATK_SPD_by_s2_for_s3_sec', target, pctStr, dur);
  }
}

// 99: ChangeSpeedOverwriteFieldAction
export class ChangeSpeedOverwriteFieldAction extends ActionParameter {
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
    this.durationValues = [makeActionValue(this.actionValue3, this.actionValue4, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    const val = Number(this.buildExpression(level, null, 'UNNECESSARY', property, false, false, false, true));
    const verb = this.actionDetail1 === 1 ? getString('Reduce') : getString('Raise');
    return getString(
      'Deploys_a_filed_of_radius_d1_which_s2_attack_speed_of_s3_for_s4_sec',
      Math.trunc(this.actionValue5.value),
      verb,
      Number.isFinite(val) ? roundIfNeed(val * 100) : '0',
      this.buildExpression(level, this.durationValues, 'UNNECESSARY', property),
    );
  }
}

// 96: ChangeEnergyFieldAction
export class ChangeEnergyFieldAction extends ActionParameter {
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
    this.durationValues = [makeActionValue(this.actionValue3, this.actionValue4, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    const radius = Math.trunc(this.actionValue5.value);
    const target = this.targetParameter.buildTargetClause();
    const tp = this.buildExpression(
      level,
      this.actionValues,
      'CEILING',
      property,
      false,
      this.targetParameter.targetType === TargetType.self,
      false,
    );
    const dur = this.buildExpression(level, this.durationValues, null, property);
    if (this.actionDetail1 === 1) {
      return getString(
        'Summon_a_field_with_radius_d1_at_position_s2_which_continuous_restore_tp_s3_of_units_within_the_field_for_s4_sec',
        radius,
        target,
        tp,
        dur,
      );
    }
    if (this.actionDetail1 === 2) {
      return getString(
        'Summon_a_field_with_radius_d1_at_position_s2_which_continuous_lose_tp_s3_of_units_within_the_field_for_s4_sec',
        radius,
        target,
        tp,
        dur,
      );
    }
    return super.localizedDetail(level, property);
  }
}

// 58: StopFieldAction
export class StopFieldAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getString(
      'Remove_field_of_skill_d1_1_represents_the_first_skill_in_this_list_effect_d2',
      Math.trunc(this.actionDetail1 / 100) % 10,
      this.getActionNum(this.actionDetail1),
    );
  }
}

// 105: EnvironmentAction
export class EnvironmentAction extends ActionParameter {
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.durationValues = [makeActionValue(this.actionValue1, this.actionValue2, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    return getString(
      'Summon_a_field_of_s1_environment_for_s2_for_s3_sec',
      environmentTypeDescription(this.actionDetail2),
      this.targetParameter.buildTargetClause(),
      this.buildExpression(level, this.durationValues, 'UNNECESSARY', property),
    );
  }
}

// Helper re-export so unused import lint doesn't complain
export { roundDown };
