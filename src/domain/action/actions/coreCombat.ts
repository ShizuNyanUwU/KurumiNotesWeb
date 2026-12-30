import { getString, getWebString } from '../../../i18n';
import { Property } from '../../Property';
import { PropertyKey, propertyKeyDescription } from '../../PropertyKey';
import {
  ActionParameter,
  type ActionValue,
  ActionValueIndex,
  ClassModifier,
  CriticalModifier,
  PercentModifier,
  classModifierDesc,
  getExpressionStyle,
  makeActionValue,
  makeActionValueRaw,
  parseClassModifier,
  parseCriticalModifier,
  parsePercentModifier,
  percentModifierDesc,
  roundIfNeed,
  applyRounding,
} from '../ActionParameter';
import { Ailment, ActionDetail, DotDetail } from '../Ailment';
import { TargetType } from '../TargetParameter';

const roundDown = (v: number) => applyRounding(v, 'DOWN');
const roundStr = (v: number) => roundIfNeed(v);

// 1: DamageAction
export class DamageAction extends ActionParameter {
  protected damageClass = ClassModifier.unknown;
  protected criticalModifier = CriticalModifier.normal;
  protected decideTargetAtkType = 0;

  protected override childInit(): void {
    this.damageClass = parseClassModifier(this.actionDetail1);
    this.criticalModifier = parseCriticalModifier(Math.abs(Math.trunc(this.actionValue5.value)));
    this.decideTargetAtkType = this.actionDetail2;
    if (this.damageClass === ClassModifier.magical) {
      this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
      this.actionValues.push(
        makeActionValue(this.actionValue3, this.actionValue4, PropertyKey.magicStr),
      );
    } else if (
      this.damageClass === ClassModifier.physical ||
      this.damageClass === ClassModifier.inevitablePhysical
    ) {
      this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
      this.actionValues.push(makeActionValue(this.actionValue3, this.actionValue4, PropertyKey.atk));
    }
  }

  override localizedDetail(level: number, property: Property): string {
    let str = '';
    if (this.criticalModifier === CriticalModifier.critical) {
      str += getString(
        'Deal_s1_s2_damage_to_s3_and_this_attack_is_ensured_critical',
        this.buildExpression(level, null, null, property),
        classModifierDesc(this.damageClass),
        this.targetParameter.buildTargetClause(),
        roundIfNeed(this.actionValue5.value),
      );
    } else {
      str += getString(
        'Deal_s1_s2_damage_to_s3',
        this.buildExpression(level, null, null, property),
        classModifierDesc(this.damageClass),
        this.targetParameter.buildTargetClause(),
      );
    }
    if (this.actionValue6.value !== 0) {
      str += getString('Critical_damage_is_s_times_as_normal_damage', 2 * this.actionValue6.value);
    }
    if (this.decideTargetAtkType === 1) {
      str += getString('This_damage_type_is_judged_by_the_lower_defence_value_of_targeted_enemy');
    }
    if (this.actionValue7.value !== 0) {
      str += getString(
        'This_damage_ignores_s1_s2_defense',
        this.actionValue7.value,
        classModifierDesc(this.damageClass),
      );
    }
    return str;
  }
}

// 4: HealAction
export class HealAction extends ActionParameter {
  private healClass = ClassModifier.unknown;
  private percentModifier = PercentModifier.number;

  protected override childInit(): void {
    this.healClass = parseClassModifier(this.actionDetail1);
    this.percentModifier = parsePercentModifier(Math.trunc(this.actionValue1.value));
    if (this.healClass === ClassModifier.magical) {
      this.actionValues.push(
        makeActionValue(this.actionValue4, this.actionValue5, PropertyKey.magicStr),
      );
      this.actionValues.push(makeActionValue(this.actionValue2, this.actionValue3, null));
    } else if (this.healClass === ClassModifier.physical) {
      this.actionValues.push(makeActionValue(this.actionValue4, this.actionValue5, PropertyKey.atk));
      this.actionValues.push(makeActionValue(this.actionValue2, this.actionValue3, null));
    }
  }

  override localizedDetail(level: number, property: Property): string {
    return getString(
      'Restore_s1_s2_s3_HP',
      this.targetParameter.buildTargetClause(),
      this.buildExpression(level, null, null, property, true, false, false),
      percentModifierDesc(this.percentModifier),
    );
  }
}

// 5: CureAction
export class CureAction extends ActionParameter {}

// 6: BarrierAction
export class BarrierAction extends ActionParameter {
  protected barrierType = 0;

  protected override childInit(): void {
    this.barrierType = this.actionDetail1;
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
  }

  override localizedDetail(level: number, property: Property): string {
    const target = this.targetParameter.buildTargetClause();
    const expr = this.buildExpression(level, null, null, property);
    const dur = roundStr(this.actionValue3.value);
    switch (this.barrierType) {
      case 1:
        return getString('Cast_a_barrier_on_s1_to_nullify_s2_physical_damage_for_s3_sec', target, expr, dur);
      case 2:
        return getString('Cast_a_barrier_on_s1_to_nullify_s2_magical_damage_for_s3_sec', target, expr, dur);
      case 3:
        return getString('Cast_a_barrier_on_s1_to_absorb_s2_physical_damage_for_s3_sec', target, expr, dur);
      case 4:
        return getString('Cast_a_barrier_on_s1_to_absorb_s2_magical_damage_for_s3_sec', target, expr, dur);
      case 5:
        return getString(
          'Cast_a_barrier_on_s1_to_nullify_s2_physical_and_magical_damage_for_s3_sec',
          target,
          expr,
          dur,
        );
      case 6:
        return getString(
          'Cast_a_barrier_on_s1_to_absorb_s2_physical_and_magical_damage_for_s3_sec',
          target,
          expr,
          dur,
        );
      default:
        return super.localizedDetail(level, property);
    }
  }
}

// 33: EnchantStrikeBackAction
export class EnchantStrikeBackAction extends BarrierAction {
  override localizedDetail(level: number, property: Property): string {
    const target = this.targetParameter.buildTargetClause();
    const expr = this.buildExpression(level, null, 'CEILING', property);
    const val3 = this.actionValue3.valueString();
    switch (this.barrierType) {
      case 1:
        return getString(
          'Cast_a_barrier_on_s1_to_strike_back_s2_damage_when_taking_physical_damage',
          target,
          expr,
          val3,
        );
      case 2:
        return getString(
          'Cast_a_barrier_on_s1_to_strike_back_s2_damage_when_taking_magical_damage',
          target,
          expr,
          val3,
        );
      case 3:
        return getString(
          'Cast_a_barrier_on_s1_to_strike_back_s2_damage_and_recover_the_same_HP_when_taking_physical_damage',
          target,
          expr,
          val3,
        );
      case 4:
        return getString(
          'Cast_a_barrier_on_s1_to_strike_back_s2_damage_and_recover_the_same_HP_when_taking_magical_damage',
          target,
          expr,
          val3,
        );
      case 5:
        return getString(
          'Cast_a_barrier_on_s1_to_strike_back_s2_damage_when_taking_damage',
          target,
          expr,
          val3,
        );
      case 6:
        return getString(
          'Cast_a_barrier_on_s1_to_strike_back_s2_damage_and_recover_the_same_HP_when_taking_damage',
          target,
          expr,
          val3,
        );
      default:
        return super.localizedDetail(level, property);
    }
  }
}

// 10: AuraAction
export function auraTypeDescription(auraType: number): string {
  switch (auraType) {
    case 1:
      return propertyKeyDescription(PropertyKey.atk);
    case 2:
      return propertyKeyDescription(PropertyKey.def);
    case 3:
      return propertyKeyDescription(PropertyKey.magicStr);
    case 4:
      return propertyKeyDescription(PropertyKey.magicDef);
    case 5:
      return propertyKeyDescription(PropertyKey.dodge);
    case 6:
      return propertyKeyDescription(PropertyKey.physicalCritical);
    case 7:
      return propertyKeyDescription(PropertyKey.magicCritical);
    case 8:
      return propertyKeyDescription(PropertyKey.energyRecoveryRate);
    case 9:
      return propertyKeyDescription(PropertyKey.lifeSteal);
    case 10:
      return getString('Move_Speed');
    case 11:
      return getString('Physical_Critical_Damage');
    case 12:
      return getString('Magical_Critical_Damage');
    case 13:
      return propertyKeyDescription(PropertyKey.accuracy);
    case 14:
      return getString('Received_Critical_Damage');
    case 15:
      return getString('received_damage');
    case 16:
      return getString('received_physical_damage');
    case 17:
      return getString('received_magical_damage');
    case 18:
      return getWebString('auraPhysDmgDealt');
    case 19:
      return getWebString('auraMagDmgDealt');
    case 20:
      return getWebString('auraBuffEnhance');
    case 21:
      return getWebString('auraDebuffEnhance');
    case 100:
      return getString('max_HP');
    default:
      return '';
  }
}

export class AuraAction extends ActionParameter {
  protected percentModifier = PercentModifier.number;
  protected durationValues: ActionValue[] = [];
  protected isReduce = false;
  protected auraType = -1;
  protected breakType = -1;
  protected isConstant = false;

  protected override childInit(): void {
    const rawModifier = Math.trunc(this.actionValue1.value);
    this.percentModifier =
      rawModifier === 2 || rawModifier === 3
        ? PercentModifier.percent
        : parsePercentModifier(rawModifier);
    this.actionValues.push(makeActionValue(this.actionValue2, this.actionValue3, null));
    this.durationValues = [makeActionValue(this.actionValue4, this.actionValue5, null)];
    this.isReduce = this.actionDetail1 % 10 === 1;
    if (this.actionDetail1 === 1) {
      this.auraType = 100;
    } else if (this.actionDetail1 >= 1000) {
      this.auraType = Math.trunc((this.actionDetail1 % 1000) / 10);
      this.isConstant = true;
    } else {
      this.auraType = Math.trunc(this.actionDetail1 / 10);
    }
    this.breakType = this.actionDetail2;
    if (this.auraType >= 14 && this.auraType <= 17) {
      this.isReduce = !this.isReduce;
      this.percentModifier = PercentModifier.percent;
    }
  }

  protected auraVerb(): string {
    return this.isReduce ? getString('Reduce') : getString('Raise');
  }

  override localizedDetail(level: number, property: Property): string {
    let r = this.buildExpression(level, null, 'UP', property);
    if (this.percentModifier === PercentModifier.percent && getExpressionStyle() !== 0) {
      r = `(${r})`;
    }
    if (this.breakType === 2) {
      return getString(
        's1_s2_s3_s4_s5_during_break',
        this.auraVerb(),
        this.targetParameter.buildTargetClause(),
        r,
        percentModifierDesc(this.percentModifier),
        auraTypeDescription(this.auraType),
      );
    }
    return getString(
      's1_s2_s3_s4_s5_for_s6_sec',
      this.auraVerb(),
      this.targetParameter.buildTargetClause(),
      r,
      percentModifierDesc(this.percentModifier),
      auraTypeDescription(this.auraType),
      this.buildExpression(level, this.durationValues, 'UNNECESSARY', property),
      this.isConstant ? getString('this_buff_is_constant') : '',
    );
  }
}

// 50: ChannelAction
export class ChannelAction extends AuraAction {
  private releaseType = 2;

  protected override childInit(): void {
    super.childInit();
    this.releaseType = this.actionDetail2;
  }

  override localizedDetail(level: number, property: Property): string {
    if (this.releaseType === 1) {
      return getString(
        'Channeling_for_s1_sec_disrupted_by_taking_damage_d2_times_s3_s4_s5_s6_s7',
        this.buildExpression(level, this.durationValues, 'UNNECESSARY', property),
        this.actionDetail3,
        this.auraVerb(),
        this.targetParameter.buildTargetClause(),
        this.buildExpression(level, null, 'UP', property),
        percentModifierDesc(this.percentModifier),
        auraTypeDescription(this.auraType),
      );
    }
    return super.localizedDetail(level, property);
  }
}

// 38: ChangeParameterFieldAction
export class ChangeParameterFieldAction extends AuraAction {
  protected override childInit(): void {
    super.childInit();
    this.actionValues = [makeActionValue(this.actionValue1, this.actionValue2, null)];
    this.durationValues = [makeActionValue(this.actionValue3, this.actionValue4, null)];
    this.percentModifier = parsePercentModifier(this.actionDetail2);
  }

  override localizedDetail(level: number, property: Property): string {
    const radius = Math.trunc(this.actionValue5.value);
    const verb = this.auraVerb();
    const target = this.targetParameter.buildTargetClause();
    const expr = this.buildExpression(level, null, 'UP', property);
    const aura = auraTypeDescription(this.auraType);
    const dur = this.buildExpression(level, this.durationValues, 'UNNECESSARY', property);
    const pct = percentModifierDesc(this.percentModifier);
    if (this.targetParameter.targetType === TargetType.absolute) {
      return getString(
        'Summon_a_field_of_radius_d1_to_s2_s3_s4_s5_for_s6_sec',
        radius,
        verb,
        target,
        expr,
        aura,
        dur,
        pct,
      );
    }
    return getString(
      'Summon_a_field_of_radius_d1_at_position_of_s2_to_s3_s4_s5_for_s6_sec',
      radius,
      target,
      verb,
      expr,
      aura,
      dur,
      pct,
    );
  }
}

// 16: ChangeEnergyAction
export class ChangeEnergyAction extends ActionParameter {
  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
  }

  override localizedDetail(level: number, property: Property): string {
    const isSelf = this.targetParameter.targetType === TargetType.self;
    if (this.actionDetail1 === 1) {
      return getString(
        'Restore_s1_s2_TP',
        this.targetParameter.buildTargetClause(),
        this.buildExpression(level, null, 'CEILING', property, false, isSelf, false),
      );
    }
    return getString(
      'Make_s1_lose_s2_TP',
      this.targetParameter.buildTargetClause(),
      this.buildExpression(level, null, 'CEILING', property),
    );
  }
}

// 48: RegenerationAction
export class RegenerationAction extends ActionParameter {
  private healClass = ClassModifier.unknown;
  private regenType = -1;
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.healClass = parseClassModifier(this.actionDetail1);
    this.regenType = this.actionDetail2;
    this.durationValues = [makeActionValue(this.actionValue5, this.actionValue6, null)];
    if (this.healClass === ClassModifier.magical) {
      this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
      this.actionValues.push(
        makeActionValue(this.actionValue3, this.actionValue4, PropertyKey.magicStr),
      );
    } else if (this.healClass === ClassModifier.physical) {
      this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
      this.actionValues.push(makeActionValue(this.actionValue3, this.actionValue4, PropertyKey.atk));
    }
  }

  override localizedDetail(level: number, property: Property): string {
    const typeLabel =
      this.regenType === 1
        ? getString('HP')
        : this.regenType === 2
          ? getString('TP')
          : getString('Unknown');
    return getString(
      'Restore_s1_s2_s3_per_second_for_s4_sec',
      this.targetParameter.buildTargetClause(),
      this.buildExpression(level, null, null, property),
      typeLabel,
      this.buildExpression(level, this.durationValues, 'UNNECESSARY', property),
    );
  }
}

// 46: RatioDamageAction
export class RatioDamageAction extends ActionParameter {
  protected hpType = 0;

  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
    this.hpType = this.actionDetail1;
  }

  override localizedDetail(level: number, property: Property): string {
    let r = this.buildExpression(level, null, 'UNNECESSARY', property);
    if (getExpressionStyle() !== 0) {
      r = `(${r})`;
    }
    const target = this.targetParameter.buildTargetClause();
    switch (this.hpType) {
      case 1:
        return getString('Deal_damage_equal_to_s1_of_target_max_HP_to_s2', r, target);
      case 2:
        return getString('Deal_damage_equal_to_s1_of_target_current_HP_to_s2', r, target);
      case 3:
        return getString('Deal_damage_equal_to_s1_of_targets_original_max_HP_to_s2', r, target);
      default:
        return super.localizedDetail(level, property);
    }
  }
}

// 8, 9, 12, 13: AilmentAction
export class AilmentAction extends ActionParameter {
  private ailmentObj!: Ailment;
  private chanceValues: ActionValue[] = [];
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.ailmentObj = new Ailment(this.rawActionType, this.actionDetail1);
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
    this.chanceValues = [makeActionValue(this.actionValue3, this.actionValue4, null)];
    this.durationValues = this.chanceValues;
  }

  override localizedDetail(level: number, property: Property): string {
    const target = this.targetParameter.buildTargetClause();
    switch (this.ailmentObj.ailmentType) {
      case 8: {
        let str = '';
        switch (this.ailmentObj.rawDetail) {
          case ActionDetail.haste:
          case ActionDetail.slow: {
            const rawExpr = this.buildExpression(level, this.actionValues, 'UNNECESSARY', property);
            const speedStr =
              getExpressionStyle() === 2
                ? `${rawExpr} * 100`
                : (() => {
                    const n = Number(rawExpr);
                    return Number.isFinite(n) ? roundIfNeed(n * 100) : `${rawExpr} * 100`;
                  })();
            str = getString(
              'Multiple_attack_speed_of_s1_with_s2_for_s3_sec',
              target,
              speedStr,
              this.buildExpression(level, this.durationValues, 'UNNECESSARY', property),
            );
            break;
          }
          case ActionDetail.sleep:
            str = getString(
              'Make_s1_fall_asleep_for_s2_sec',
              target,
              this.buildExpression(level, this.durationValues, 'UNNECESSARY', property),
            );
            break;
          case ActionDetail.faint:
            str = getString(
              'Make_s1_fall_into_faint_for_s2_sec',
              target,
              this.buildExpression(level, this.durationValues, 'UNNECESSARY', property),
            );
            break;
          case ActionDetail.timeStop:
            str = getString(
              'Stop_s1_for_s2_sec',
              target,
              this.buildExpression(level, this.durationValues, 'UNNECESSARY', property),
            );
            break;
          default:
            str = getString(
              's1_s2_for_s3_sec',
              this.ailmentObj.description(),
              target,
              this.buildExpression(level, this.durationValues, 'UNNECESSARY', property),
            );
            break;
        }
        if (this.actionDetail2 === 1) {
          str += getString('This_effect_will_be_released_when_taking_damaged');
        }
        return str;
      }
      case 9: {
        let r = '';
        const dmg = this.buildExpression(level, null, null, property);
        const dur = this.buildExpression(level, this.durationValues, 'HALF_UP', property);
        if (this.ailmentObj.rawDetail === DotDetail.poison) {
          r = getString('Poison_s1_and_deal_s2_damage_per_second_for_s3_sec', target, dmg, dur);
        } else if (this.ailmentObj.rawDetail === DotDetail.violentPoison) {
          r = getString(
            'Poison_s1_violently_and_deal_s2_damage_per_second_for_s3_sec',
            target,
            dmg,
            dur,
          );
        } else {
          r = getString(
            's1_s2_and_deal_s3_damage_per_second_for_s4_sec',
            this.ailmentObj.description(),
            target,
            dmg,
            dur,
          );
        }
        if (this.actionValue5.value > 0) {
          r += getString(
            'DMG_shall_be_increased_by_s_percents_of_base_DMG_through_each_tick',
            this.actionValue5.valueString(),
          );
        }
        return r;
      }
      case 13:
        return getString(
          'Silence_s1_with_s2_chance_for_s3_sec',
          target,
          this.buildExpression(level, this.chanceValues, 'UNNECESSARY', property),
          this.buildExpression(level, null, null, property),
        );
      case 12:
        return getString(
          'Blind_s1_with_s2_chance_for_s3_sec_physical_attack_has_d4_chance_to_miss',
          target,
          this.buildExpression(level, this.chanceValues, 'UNNECESSARY', property),
          this.buildExpression(level, null, 'UNNECESSARY', property),
          100 - this.actionDetail1,
        );
      default:
        return super.localizedDetail(level, property);
    }
  }
}

// 11: CharmAction
export class CharmAction extends ActionParameter {
  private charmType = -1;
  private chanceValues: ActionValue[] = [];
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.charmType = this.actionDetail1;
    this.durationValues = [makeActionValue(this.actionValue1, this.actionValue2, null)];
    if (this.charmType === 0) {
      this.chanceValues = [
        makeActionValueRaw(
          this.actionValue3.value,
          this.actionValue4.value * 100,
          ActionValueIndex.VALUE3,
          ActionValueIndex.VALUE4,
          null,
        ),
      ];
    } else {
      this.chanceValues = [
        makeActionValueRaw(
          this.actionValue3.value * 100,
          this.actionValue4.value * 100,
          ActionValueIndex.VALUE3,
          ActionValueIndex.VALUE4,
          null,
        ),
      ];
    }
  }

  override localizedDetail(level: number, property: Property): string {
    const target = this.targetParameter.buildTargetClause();
    const chance = this.buildExpression(level, this.chanceValues, 'UNNECESSARY', property);
    const dur = this.buildExpression(level, this.durationValues, 'UNNECESSARY', property);
    if (this.charmType === 0) {
      return getString('Charm_s1_with_s2_chance_for_s3_sec', target, chance, dur);
    }
    if (this.charmType === 1) {
      return getString('Confuse_s1_with_s2_chance_for_s3_sec', target, chance, dur);
    }
    return super.localizedDetail(level, property);
  }
}

// 3: KnockAction
export class KnockAction extends ActionParameter {
  private knockType = 0;

  protected override childInit(): void {
    this.knockType = this.actionDetail1;
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
  }

  override localizedDetail(level: number, property: Property): string {
    const target = this.targetParameter.buildTargetClause();
    const val1 = Math.trunc(this.actionValue1.value);
    switch (this.knockType) {
      case 1:
        return getString('Knock_s1_up_d2', target, val1);
      case 3:
      case 6:
        return this.actionValue1.value >= 0
          ? getString('Knock_s1_away_d2', target, val1)
          : getString('Draw_s1_toward_self_d2', target, -val1);
      case 8:
        return getString('drag_s1_to_a_position_s2_forward_of_the_caster', target, val1);
      case 9:
        return getString('Knock_s1_away_s2', target, this.buildExpression(level, null, null, property));
      default:
        return super.localizedDetail(level, property);
    }
  }
}

// 2: MoveAction
export class MoveAction extends ActionParameter {
  private moveType = 0;

  protected override childInit(): void {
    this.moveType = this.actionDetail1;
  }

  override localizedDetail(level: number, property: Property): string {
    const target = this.targetParameter.buildTargetClause();
    const v1 = this.actionValue1.value;
    const v2 = this.actionValue2.valueString();
    switch (this.moveType) {
      case 1:
        return getString('Change_self_position_to_s_then_return', target);
      case 2:
        return v1 > 0
          ? getString('Change_self_position_s_forward_then_return', roundDown(v1))
          : getString('Change_self_position_s_backward_then_return', roundDown(-v1));
      case 3:
        return getString('Change_self_position_to_s', target);
      case 4:
      case 7:
        return v1 > 0
          ? getString('Change_self_position_s_forward', roundDown(v1))
          : getString('Change_self_position_s_backward', roundDown(-v1));
      case 5:
        return v1 > 0
          ? getString('Move_to_s1_in_front_of_s2_with_velocity_s3_sec', roundDown(v1), target, v2)
          : getString('Move_to_s1_behind_of_s2_with_velocity_s3_sec', roundDown(-v1), target, v2);
      case 6:
        return v1 > 0
          ? getString('Move_forward_s1_with_velocity_s2_sec', roundDown(v1), v2)
          : getString('Move_backward_s1_with_velocity_s2_sec', roundDown(-v1), v2);
      default:
        return super.localizedDetail(level, property);
    }
  }
}

// 15: SummonAction
export class SummonAction extends ActionParameter {
  get summonUnitId(): number {
    return this.actionDetail2;
  }

  override localizedDetail(_level: number, _property: Property): string {
    const v7 = Math.trunc(this.actionValue7.value);
    const target = this.targetParameter.buildTargetClause();
    if (v7 > 0) {
      return getString('At_d1_in_front_of_s2_summon_a_minion_id_d3', v7, target, this.actionDetail2);
    }
    if (v7 < 0) {
      return getString('At_d1_behind_of_s2_summon_a_minion_id_d3', -v7, target, this.actionDetail2);
    }
    return getString('At_the_position_of_s1_summon_a_minion_id_d2', target, this.actionDetail2);
  }
}

// 90: PassiveAction
export class PassiveAction extends ActionParameter {
  protected propertyKey = PropertyKey.unknown;

  protected override childInit(): void {
    switch (this.actionDetail1) {
      case 1:
        this.propertyKey = PropertyKey.hp;
        break;
      case 2:
        this.propertyKey = PropertyKey.atk;
        break;
      case 3:
        this.propertyKey = PropertyKey.def;
        break;
      case 4:
        this.propertyKey = PropertyKey.magicStr;
        break;
      case 5:
        this.propertyKey = PropertyKey.magicDef;
        break;
      case 6:
        this.propertyKey = PropertyKey.physicalCritical;
        break;
      case 7:
        this.propertyKey = PropertyKey.magicCritical;
        break;
      default:
        this.propertyKey = PropertyKey.unknown;
        break;
    }
    this.actionValues.push(makeActionValue(this.actionValue2, this.actionValue3, null));
  }

  override localizedDetail(level: number, property: Property): string {
    return getString(
      'Raise_s1_s2',
      this.buildExpression(level, null, null, property),
      propertyKeyDescription(this.propertyKey),
    );
  }

  propertyItem(level: number): Property {
    return Property.withKeyAndValue(
      null,
      this.propertyKey,
      this.actionValue2.value + this.actionValue3.value * level,
    );
  }
}

// 91: PassiveInermittentAction
export class PassiveInermittentAction extends ActionParameter {}

// 24: RevivalAction
export class RevivalAction extends ActionParameter {
  override localizedDetail(level: number, property: Property): string {
    if (this.actionDetail1 === 1) {
      return getString(
        'Revive_s1_with_d2_HP',
        this.targetParameter.buildTargetClause(),
        Math.round(this.actionValue2.value * 100),
      );
    }
    return super.localizedDetail(level, property);
  }
}

// 21: NoDamageAction
export class NoDamageAction extends ActionParameter {
  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
  }

  override localizedDetail(level: number, property: Property): string {
    const target = this.targetParameter.buildTargetClause();
    const dur = this.buildExpression(level, null, 'UNNECESSARY', property);
    switch (this.actionDetail1) {
      case 1:
        return getString('Make_s1_to_be_invulnerable_for_s2_sec', target, dur);
      case 2:
        return getString('Make_s1_to_be_invulnerable_to_physical_damage_for_s2_sec', target, dur);
      case 6:
        return getString('Make_s1_to_be_invulnerable_to_break_for_s2_sec', target, dur);
      case 8:
        return getWebString('noDamageEvadeBoth', target, dur);
      default:
        return super.localizedDetail(level, property);
    }
  }
}

// 20: DecoyAction
export class DecoyAction extends ActionParameter {
  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
  }

  override localizedDetail(level: number, property: Property): string {
    return getString(
      'Make_s1_attract_enemy_attacks_last_for_s2_sec',
      this.targetParameter.buildTargetClause(),
      this.buildExpression(level, null, null, property),
    );
  }
}

// 49: DispelAction
export class DispelAction extends ActionParameter {
  private chanceValues: ActionValue[] = [];

  protected override childInit(): void {
    this.chanceValues = [makeActionValue(this.actionValue1, this.actionValue2, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    let typeLabel: string;
    if (this.actionDetail1 === 1) {
      typeLabel = getString('buffs');
    } else if (this.actionDetail1 === 2) {
      typeLabel = getString('debuffs');
    } else if (this.actionDetail1 === 3) {
      typeLabel = getString('status_up_buffs');
    } else if (this.actionDetail1 === 10) {
      typeLabel = getString('barriers');
    } else if (this.actionDetail1 === 20) {
      const v4 = Math.trunc(this.actionValue4.value);
      if (v4 > 0) {
        const auraType =
          v4 === 1 ? 100 : v4 >= 1000 ? Math.trunc((v4 % 1000) / 10) : Math.trunc(v4 / 10);
        let isReduce = v4 % 10 === 1;
        if (auraType >= 14 && auraType <= 17) {
          isReduce = !isReduce;
        }
        const stat = auraTypeDescription(auraType);
        typeLabel = stat
          ? isReduce
            ? getWebString('dispelStatDebuff', stat)
            : getWebString('dispelStatBuff', stat)
          : getWebString('dispelSpecified');
      } else {
        typeLabel = getWebString('dispelSpecified');
      }
    } else {
      typeLabel = getString('unknown');
    }
    return getString(
      'Clear_all_s1_on_s2_with_chance_s3',
      typeLabel,
      this.targetParameter.buildTargetClause(),
      this.buildExpression(level, this.chanceValues, 'UNNECESSARY', property),
    );
  }
}

// 35: SealAction
export class SealAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    if (this.actionValue4.value >= 0) {
      return getString(
        'Add_s1_mark_stacks_max_s2_ID_s3_on_s4_for_s5_sec',
        roundDown(this.actionValue4.value),
        roundDown(this.actionValue1.value),
        roundDown(this.actionValue2.value),
        this.targetParameter.buildTargetClause(),
        roundStr(this.actionValue3.value),
      );
    }
    return getString(
      'Remove_s1_mark_stacks_ID_s2_on_s3',
      roundDown(-this.actionValue4.value),
      roundDown(this.actionValue2.value),
      this.targetParameter.buildTargetClause(),
    );
  }
}
