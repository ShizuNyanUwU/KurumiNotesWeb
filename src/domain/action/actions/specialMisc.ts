import { getString, getWebString } from '../../../i18n';
import { Property } from '../../Property';
import { PropertyKey, propertyKeyDescription } from '../../PropertyKey';
import {
  ActionParameter,
  type ActionValue,
  ActionValueIndex,
  applyRounding,
  makeActionValue,
  makeActionValueRaw,
  roundIfNeed,
} from '../ActionParameter';
import { Ailment } from '../Ailment';
import { TargetType } from '../TargetParameter';

const roundDown = (v: number) => applyRounding(v, 'DOWN');

// 34: AccumulativeDamageAction
export class AccumulativeDamageAction extends ActionParameter {
  protected stackValues: ActionValue[] = [];

  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue2, this.actionValue3, null));
    this.stackValues = [makeActionValue(this.actionValue4, this.actionValue5, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    return getString(
      'Add_additional_s1_damage_per_attack_with_max_s2_stacks_to_current_target',
      this.buildExpression(level, null, null, property),
      this.buildExpression(level, this.stackValues, 'FLOOR', property),
    );
  }
}

// 102: AccumulativeDamageActionForAllEnemy
export class AccumulativeDamageActionForAllEnemy extends AccumulativeDamageAction {
  override localizedDetail(level: number, property: Property): string {
    return getString(
      'Add_additional_s1_damage_per_attack_with_max_s2_stacks_to_current_target_for_all_enemy',
      this.buildExpression(level, null, null, property),
      this.buildExpression(level, this.stackValues, 'FLOOR', property),
    );
  }
}

// 60: AttackSealAction
export class AttackSealAction extends ActionParameter {
  protected durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.durationValues = [makeActionValue(this.actionValue5, this.actionValue6, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    const cond = this.actionDetail1;
    const tgt = this.actionDetail3;
    const target = this.targetParameter.buildTargetClause();
    const maxS = roundDown(this.actionValue1.value);
    const id = roundDown(this.actionValue2.value);
    const dur = this.buildExpression(level, this.durationValues, 'UNNECESSARY', property);
    if (cond === 5) {
      return getString(
        'Make_s1_when_get_one_hit_by_the_caster_gain_one_mark_stack_max_s2_ID_s3_for_s4_sec',
        target,
        maxS,
        id,
        dur,
      );
    }
    if (cond === 1 && tgt === 1) {
      return getString(
        'Make_s1_when_deal_damage_gain_one_mark_stack_max_s2_ID_s3_for_s4_sec',
        target,
        maxS,
        id,
        dur,
      );
    }
    if (cond === 4 && tgt === 1) {
      return getString(
        'Make_s1_when_deal_critical_damage_gain_one_mark_stack_max_s2_ID_s3_for_s4_sec',
        target,
        maxS,
        id,
        dur,
      );
    }
    return super.localizedDetail(level, property);
  }
}

// 101: AttackSealActionForAllEnemy
export class AttackSealActionForAllEnemy extends AttackSealAction {
  override localizedDetail(level: number, property: Property): string {
    const cond = this.actionDetail1;
    const tgt = this.actionDetail3;
    const target = this.targetParameter.buildTargetClause();
    const maxS = roundDown(this.actionValue1.value);
    const id = roundDown(this.actionValue2.value);
    const dur = this.buildExpression(level, this.durationValues, 'UNNECESSARY', property);
    if (cond === 5) {
      return getString(
        'Make_s1_when_get_one_hit_by_the_caster_gain_one_mark_stack_max_s2_ID_s3_for_s4_sec_for_all_enemy',
        target,
        maxS,
        id,
        dur,
      );
    }
    if (cond === 1 && tgt === 1) {
      return getString(
        'Make_s1_when_deal_damage_gain_one_mark_stack_max_s2_ID_s3_for_s4_sec_for_all_enemy',
        target,
        maxS,
        id,
        dur,
      );
    }
    if (cond === 4 && tgt === 1) {
      return getString(
        'Make_s1_when_deal_critical_damage_gain_one_mark_stack_max_s2_ID_s3_for_s4_sec_for_all_enemy',
        target,
        maxS,
        id,
        dur,
      );
    }
    return super.localizedDetail(level, property);
  }
}

// 62: AweAction
export class AweAction extends ActionParameter {
  private durationValues: ActionValue[] = [];
  private percentValues: ActionValue[] = [];

  protected override childInit(): void {
    this.durationValues = [makeActionValue(this.actionValue3, this.actionValue4, null)];
    this.percentValues = [makeActionValue(this.actionValue1, this.actionValue2, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    const pct = this.buildExpression(level, this.percentValues, 'UNNECESSARY', property);
    const target = this.targetParameter.buildTargetClause();
    const dur = this.buildExpression(level, this.durationValues, 'UNNECESSARY', property);
    if (this.actionDetail1 === 1) {
      return getString(
        'Reduce_s1_damage_or_instant_healing_effect_of_union_burst_and_main_skills_cast_by_s2_for_s3_sec',
        pct,
        target,
        dur,
      );
    }
    if (this.actionDetail1 === 0) {
      return getString(
        'Reduce_s1_damage_or_instant_healing_effect_of_union_burst_cast_by_s2_for_s3_sec',
        pct,
        target,
        dur,
      );
    }
    return super.localizedDetail(level, property);
  }
}

// 52: ChangeBodyWidthAction
export class ChangeBodyWidthAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getString('Change_body_width_to_s', this.actionValue1.valueString());
  }
}

// 107: ChangeCriticalReferenceAction
export class ChangeCriticalReferenceAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    if (this.actionDetail2 === 1) return getString('no_effect');
    const refLabel =
      this.actionDetail2 === 2
        ? getString('Physical_Critical')
        : this.actionDetail2 === 3
          ? getString('Magic_Critical')
          : this.actionDetail2 === 4
            ? getString('Sum_of_phy_and_mag')
            : getString('unknown');
    return getString(
      'Use_critical_reference_s1_for_skill_d2',
      refLabel,
      this.getActionNum(this.actionDetail1),
    );
  }
}

// 97: ChangeEnergyByDamageAction
export class ChangeEnergyByDamageAction extends ActionParameter {
  protected override childInit(): void {
    this.actionValues.push(
      makeActionValueRaw(
        this.actionValue1.value,
        this.actionValue2.value,
        ActionValueIndex.VALUE1,
        ActionValueIndex.VALUE2,
        null,
      ),
    );
  }

  override localizedDetail(level: number, property: Property): string {
    if (this.actionDetail1 === 1) {
      return getString(
        'Adds_s1_marks_to_s5_max_s2_id_d3_lasts_for_s4_sec_removes_1_mark_while_taking_dmg_and_restores_s6_tp',
        this.actionValue3.valueString(),
        this.actionValue4.valueString(),
        this.actionDetail2,
        this.actionValue5.valueString(),
        this.targetParameter.buildTargetClause(),
        this.buildExpression(level, this.actionValues, null, property),
      );
    }
    return super.localizedDetail(level, property);
  }
}

// 92: ChangeEnergyRecoveryRatioByDamageAction
export class ChangeEnergyRecoveryRatioByDamageAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    const childrenStr =
      this.childrenAction && this.childrenAction.length > 0
        ? this.childrenAction.map((a) => a.actionId % 10).join(', ')
        : '';
    return getString(
      'change_energy_recovery_ratio_of_action_s1_to_s2_when_s3_get_damage',
      childrenStr,
      this.actionValue1.valueString(),
      this.targetParameter.buildTargetClause(),
    );
  }
}

// 22: ChangePatternAction
export class ChangePatternAction extends ActionParameter {
  override localizedDetail(level: number, property: Property): string {
    if (this.actionDetail1 === 1) {
      if (this.actionValue1.value > 0) {
        return getString(
          'Change_attack_pattern_to_d1_for_s2_sec',
          this.actionDetail2 % 10,
          roundIfNeed(this.actionValue1.value),
        );
      }
      return getString('Change_attack_pattern_to_d', this.actionDetail2 % 10);
    }
    if (this.actionDetail1 === 2) {
      return getString('Change_skill_visual_effect_for_s_sec', roundIfNeed(this.actionValue1.value));
    }
    return super.localizedDetail(level, property);
  }
}

// 19: ChargeAction
export class ChargeAction extends ActionParameter {}

// 25: ContinuousAttackAction
export class ContinuousAttackAction extends ActionParameter {}

// 31: ContinuousAttackNearbyAction
export class ContinuousAttackNearbyAction extends ActionParameter {}

// 103: CopyAtkParamAction
export class CopyAtkParamAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    const atkLabel =
      this.actionDetail1 === 1
        ? getString('ATK')
        : this.actionDetail1 === 2
          ? getString('Magic_STR')
          : getString('unknown');
    return getString(
      'Use_param_s1_of_s2_for_action_d3',
      atkLabel,
      this.targetParameter.buildTargetClause(),
      this.getActionNum(this.actionDetail2),
    );
  }
}

// 56: CountBlindAction
export class CountBlindAction extends ActionParameter {
  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue2, this.actionValue3, null));
  }

  override localizedDetail(level: number, property: Property): string {
    const t = Math.trunc(this.actionValue1.value);
    const target = this.targetParameter.buildTargetClause();
    if (t === 1) {
      return getString(
        'In_nex_s1_sec_s2_physical_attacks_will_miss',
        this.buildExpression(level, null, 'UNNECESSARY', property),
        target,
      );
    }
    if (t === 2) {
      return getString(
        'In_next_s1_attacks_s2_physical_attacks_will_miss',
        this.buildExpression(level, null, null, property),
        target,
      );
    }
    return super.localizedDetail(level, property);
  }
}

// 57: CountDownAction
export class CountDownAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getString(
      'Set_a_countdown_timer_on_s1_trigger_effect_d2_after_s3_sec',
      this.targetParameter.buildTargetClause(),
      this.getActionNum(this.actionDetail1),
      this.actionValue1.valueString(),
    );
  }
}

// 79: DamageByBehaviourAction
export class DamageByBehaviourAction extends ActionParameter {
  private ailmentObj!: Ailment;
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.ailmentObj = new Ailment(this.rawActionType, this.actionDetail1);
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
    this.durationValues = [makeActionValue(this.actionValue3, this.actionValue4, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    return getString(
      's1_will_be_applied_the_s2_once_they_take_any_actions_will_take_s3_damage_every_second_lasted_4s_seconds',
      this.targetParameter.buildTargetClause(),
      this.ailmentObj.description(),
      this.buildExpression(level, null, null, property),
      this.buildExpression(level, this.durationValues, 'HALF_UP', property),
    );
  }
}

// 18: DamageChargeAction
export class DamageChargeAction extends ActionParameter {
  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
  }

  override localizedDetail(level: number, property: Property): string {
    return getString(
      'Charge_for_s1_sec_and_deal_s2_damage_taken_additional_damage_on_the_next_effect',
      this.actionValue3.valueString(),
      this.buildExpression(level, null, 'UNNECESSARY', property),
    );
  }
}

// 72: DamageCutAction
export class DamageCutAction extends ActionParameter {
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
    this.durationValues = [makeActionValue(this.actionValue3, this.actionValue4, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    const amount = this.buildExpression(level, this.actionValues, null, property);
    const target = this.targetParameter.buildTargetClause();
    const dur = this.buildExpression(level, this.durationValues, null, property);
    // d1=1,2,3: percentage damage cut (e.g. Ameth 15%, Yui NY 5%)
    if (this.actionDetail1 === 1) {
      return getString('Reduce_s1_physical_damage_taken_by_s2_for_s3_sec', amount, target, dur);
    }
    if (this.actionDetail1 === 2) {
      return getString('Reduce_s1_magical_damage_taken_by_s2_for_s3_sec', amount, target, dur);
    }
    if (this.actionDetail1 === 3) {
      return getString('Reduce_s1_all_damage_taken_by_s2_for_s3_sec', amount, target, dur);
    }
    // d1=4,5,6: flat damage reduction (e.g. Yui NY 2500, Pecorine Astraea 2500/5000, Satsuki 50000, Qulia Valkyria 4000)
    if (this.actionDetail1 === 4) {
      return getWebString('damageCutPhysFlat', amount, target, dur);
    }
    if (this.actionDetail1 === 5) {
      return getWebString('damageCutMagFlat', amount, target, dur);
    }
    if (this.actionDetail1 === 6) {
      return getWebString('damageCutAllFlat', amount, target, dur);
    }
    return getString('Reduce_s1_all_damage_taken_by_s2_for_s3_sec', amount, target, dur);
  }
}

// 30: DestroyAction
export class DestroyAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getString('Kill_s_instantly', this.targetParameter.buildTargetClause());
  }
}

// 94: EffectAction
export class EffectAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getString('Implement_some_visual_effects_to_s1', this.targetParameter.buildTargetClause());
  }
}

// 32: EnchantLifeStealAction
export class EnchantLifeStealAction extends ActionParameter {
  private stackValues: ActionValue[] = [];

  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
    this.stackValues = [makeActionValue(this.actionValue3, this.actionValue4, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    return getString(
      'Add_additional_s1_s2_to_s3_for_next_s4_attacks',
      this.buildExpression(level, null, null, property),
      propertyKeyDescription(PropertyKey.lifeSteal),
      this.targetParameter.buildTargetClause(),
      this.buildExpression(level, this.stackValues, 'FLOOR', property),
    );
  }
}

// 98: EnergyDamageReduceAction
export class EnergyDamageReduceAction extends ActionParameter {
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.durationValues = [makeActionValue(this.actionValue2, this.actionValue3, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    return getString(
      'Reduces_incoming_energy_damage_down_to_s1_percent_of_s2_for_s3_sec',
      this.actionValue1.valueString(),
      this.targetParameter.buildTargetClause(),
      this.buildExpression(level, this.durationValues, 'UNNECESSARY', property),
    );
  }
}

// 104: EveryAttackCriticalAction
export class EveryAttackCriticalAction extends ActionParameter {
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.durationValues = [makeActionValue(this.actionValue1, this.actionValue2, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    const critType =
      this.actionDetail1 === 2
        ? getString('magical')
        : this.actionDetail1 === 3
          ? getString('both')
          : getString('physical');
    return getString(
      'Make_s1_dmg_dealt_by_self_promised_to_get_critical_for_s2_sec',
      critType,
      this.buildExpression(level, this.durationValues, 'UNNECESSARY', property),
    );
  }
}

// 61: FearAction
export class FearAction extends ActionParameter {
  private durationValues: ActionValue[] = [];
  private chanceValues: ActionValue[] = [];

  protected override childInit(): void {
    this.durationValues = [makeActionValue(this.actionValue1, this.actionValue2, null)];
    this.chanceValues = [makeActionValue(this.actionValue3, this.actionValue4, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    return getString(
      'Fear_s1_with_s2_chance_for_s3_sec',
      this.targetParameter.buildTargetClause(),
      this.buildExpression(level, this.chanceValues, 'UNNECESSARY', property),
      this.buildExpression(level, this.durationValues, 'UNNECESSARY', property),
    );
  }
}

// 76: HealDownAction
export class HealDownAction extends ActionParameter {
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
    this.durationValues = [makeActionValue(this.actionValue3, this.actionValue4, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    return getString(
      'Multiple_heal_effects_from_s1_with_s2_for_s3_sec',
      this.targetParameter.buildTargetClause(),
      this.buildExpression(level, null, 'UNNECESSARY', property),
      this.buildExpression(level, this.durationValues, 'UNNECESSARY', property),
    );
  }
}

// 93: IgnoreDecoyAction
export class IgnoreDecoyAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getString(
      'Ignore_the_other_units_taunt_when_attacking_s',
      this.targetParameter.buildTargetClause(),
    );
  }
}

// 59: InhibitHealAction
export class InhibitHealAction extends ActionParameter {
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue4, null));
    this.durationValues = [makeActionValue(this.actionValue2, this.actionValue3, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    const target = this.targetParameter.buildTargetClause();
    const dur = this.buildExpression(level, this.durationValues, 'UNNECESSARY', property);
    if (this.actionDetail1 === 1) {
      return getString(
        'Decreases_s1_healing_received_by_s2_last_for_s3_sec_or_unlimited_time_if_triggered_by_field',
        roundIfNeed(this.actionValue1.value * 100),
        target,
        dur,
      );
    }
    return getString(
      'When_s1_receive_healing_deal_s2_healing_amount_damage_instead_last_for_s3_sec_or_unlimited_time_if_triggered_by_field',
      target,
      this.actionValue1.valueString(),
      dur,
    );
  }
}

// 71: KnightGuardAction
export class KnightGuardAction extends ActionParameter {
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    const guardType = Math.trunc(this.actionValue1.value);
    this.actionValues.push(
      makeActionValue(
        this.actionValue4,
        this.actionValue5,
        guardType === 2 ? PropertyKey.magicStr : PropertyKey.atk,
      ),
    );
    this.actionValues.push(makeActionValue(this.actionValue2, this.actionValue3, null));
    this.durationValues = [makeActionValue(this.actionValue6, this.actionValue7, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    return getString(
      'When_s1_HP_reaches_0_restore_s2_HP_once_in_next_s3_sec',
      this.targetParameter.buildTargetClause(),
      this.buildExpression(level, null, null, property),
      this.buildExpression(level, this.durationValues, null, property),
    );
  }
}

// 73: LogBarrierAction
export class LogBarrierAction extends ActionParameter {
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
    this.durationValues = [makeActionValue(this.actionValue3, this.actionValue4, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    return getString(
      'Cast_a_barrier_on_s1_to_reduce_damage_over_s2_with_coefficient_s3_the_greater_the_less_reduced_amount_for_s4_s',
      this.targetParameter.buildTargetClause(),
      roundIfNeed(this.actionValue5.value),
      this.buildExpression(level, null, 'UNNECESSARY', property),
      this.buildExpression(level, this.durationValues, null, property),
    );
  }
}

// 14: ModeChangeAction
export class ModeChangeAction extends ActionParameter {
  override localizedDetail(level: number, property: Property): string {
    const abn = Math.trunc(this.actionValue5.value) === 1;
    const addDesc = abn ? getString('Applies_s1_status_to_self', getString('flight')) : '';
    switch (this.actionDetail1) {
      case 1:
        return (
          getString(
            'Change_attack_pattern_to_d1_for_s2_sec',
            this.actionDetail2 % 10,
            this.actionValue1.valueString(),
          ) + addDesc
        );
      case 2:
        return getString(
          'Cost_s1_TP_sec_change_attack_pattern_to_d2_until_TP_is_zero',
          roundDown(this.actionValue1.value),
          this.actionDetail2 % 10,
        );
      case 3:
        return getString(
          'Change_attack_pattern_back_to_d_after_effect_over',
          this.actionDetail2 % 10,
        );
      default:
        return super.localizedDetail(level, property);
    }
  }
}

// 55: MovePartsAction
export class MovePartsAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getString(
      'Move_Part_d1_d2_forward_then_return',
      Math.trunc(this.actionValue4.value),
      Math.trunc(-this.actionValue1.value),
    );
  }
}

// 78: PassiveDamageUpAction
export class PassiveDamageUpAction extends ActionParameter {
  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue3, this.actionValue4, null));
  }

  override localizedDetail(level: number, property: Property): string {
    if (this.actionDetail1 === 1) {
      const effectDesc =
        this.actionDetail2 === 1
          ? getString('add')
          : this.actionDetail2 === 2
            ? getString('subtract')
            : getString('Unknown');
      return getString(
        'Make_s1_damage_changes_into_s234_times_caps_to_s5_times_dur_s6_sec',
        this.targetParameter.buildTargetClause(),
        effectDesc,
        roundIfNeed(this.actionValue1.value),
        getString('debuff'),
        roundIfNeed(this.actionValue2.value),
        this.buildExpression(level, null, null, property),
      );
    }
    return super.localizedDetail(level, property);
  }
}

// 77: PassiveSealAction
export class PassiveSealAction extends ActionParameter {
  private sealDuration: ActionValue[] = [];
  private lifeTime: ActionValue[] = [];

  protected override childInit(): void {
    this.sealDuration = [makeActionValue(this.actionValue3, this.actionValue4, null)];
    this.lifeTime = [makeActionValue(this.actionValue5, this.actionValue6, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    const timing =
      this.actionDetail1 === 1
        ? getString('buffs')
        : this.actionDetail1 === 2
          ? getString('damage')
          : this.actionDetail1 === 3
            ? getString('debuffs')
            : this.actionDetail1 === 4
              ? getWebString('passiveSealUb')
              : getString('Unknown');
    const sealTarget =
      this.actionDetail3 === 0
        ? getString('self')
        : this.actionDetail3 === 1
          ? getWebString('passiveSealTarget')
          : getString('Unknown');
    return getString(
      'Passive_Whenever_s1_get_s2_seals_s3_with_d4_marks_id_d5_for_s6_sec_caps_at_d7_This_passive_skill_will_listen_for_s8_sec',
      this.targetParameter.buildTargetClause(),
      timing,
      sealTarget,
      this.actionDetail2,
      Math.trunc(this.actionValue2.value),
      this.buildExpression(level, this.sealDuration, 'UNNECESSARY', property),
      Math.trunc(this.actionValue1.value),
      this.buildExpression(level, this.lifeTime, 'UNNECESSARY', property),
    );
  }
}

// 106: ProtectAction
export class ProtectAction extends ActionParameter {
  private counterValues: ActionValue[] = [];
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.counterValues = [makeActionValue(this.actionValue1, this.actionValue2, null)];
    this.durationValues = [makeActionValue(this.actionValue3, this.actionValue4, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    return getString(
      'Protect_s1_from_certain_skill_max_s2_for_s3_sec',
      this.targetParameter.buildTargetClause(),
      this.buildExpression(level, this.counterValues, 'FLOOR', property),
      this.buildExpression(level, this.durationValues, 'UNNECESSARY', property),
    );
  }
}

// 7: ReflexiveAction
export class ReflexiveAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    const target = this.targetParameter.buildTargetClause();
    if (this.targetParameter.targetType === TargetType.absolute) {
      return getString('Change_the_perspective_to_s1_d2', target, Math.trunc(this.actionValue1.value));
    }
    if (this.actionDetail1 === 2) {
      return getString('Scout_and_change_the_perspective_on_s', target);
    }
    return getString('Change_the_perspective_on_s', target);
  }
}

// 29: SearchAreaChangeAction
export class SearchAreaChangeAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    if (this.actionDetail2 === 1) {
      return getWebString('actDisableUb', this.targetParameter.buildTargetClause());
    }
    return getWebString(
      'actChangeSearchArea',
      roundIfNeed(this.actionValue1.value),
      roundIfNeed(this.actionValue2.value),
    );
  }
}

// 95: SpyAction
export class SpyAction extends ActionParameter {
  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
  }

  override localizedDetail(level: number, property: Property): string {
    if (this.actionDetail2 === 1) {
      return getString(
        'Make_s1_invisible_for_s2_cancels_on_taking_damage',
        this.targetParameter.buildTargetClause(),
        this.buildExpression(level, this.actionValues, null, property),
      );
    }
    return super.localizedDetail(level, property);
  }
}

// 54: StealthAction
export class StealthAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getString('Stealth_for_s_sec', this.actionValue1.valueString());
  }
}

// 69: ToadAction
export class ToadAction extends ActionParameter {
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.durationValues = [makeActionValue(this.actionValue1, this.actionValue2, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    return getString(
      'Polymorph_s1_for_s2_sec',
      this.targetParameter.buildTargetClause(),
      this.buildExpression(level, this.durationValues, 'UNNECESSARY', property),
    );
  }
}

// 41: UBChangeTimeAction
export class UBChangeTimeAction extends ActionParameter {}

// 100: UnableStateGuardAction
export class UnableStateGuardAction extends ActionParameter {
  private durationValues: ActionValue[] = [];

  protected override childInit(): void {
    this.actionValues.push(makeActionValue(this.actionValue1, this.actionValue2, null));
    this.durationValues = [makeActionValue(this.actionValue3, this.actionValue4, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    let amount = this.buildExpression(level, null, null, property);
    const parsed = Number(amount);
    if (Number.isInteger(parsed) && parsed < 0) {
      amount = String(4294967295 + parsed);
    }
    return getString(
      'Enable_s1_to_resist_all_sorts_of_incapacity_efficacies_up_to_s2_times_in_a_period_of_s3_sec',
      this.targetParameter.buildTargetClause(),
      amount,
      this.buildExpression(level, this.durationValues, 'UNNECESSARY', property),
    );
  }
}

// 47: UpperLimitAttackAction
export class UpperLimitAttackAction extends ActionParameter {
  override localizedDetail(level: number, property: Property): string {
    return getString(
      's_Damage_is_reduced_on_low_level_players',
      super.localizedDetail(level, property),
    );
  }
}

// 44: WaveStartIdleAction
export class WaveStartIdleAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getString('Appear_after_s_sec_since_wave_start', this.actionValue1.valueString());
  }
}
