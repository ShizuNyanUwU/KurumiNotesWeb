import { getString, getWebString } from '../../../i18n';
import { Property } from '../../Property';
import {
  ActionParameter,
  type ActionValue,
  PercentModifier,
  makeActionValue,
  parsePercentModifier,
  percentModifierDesc,
  roundIfNeed,
} from '../ActionParameter';
import { auraTypeDescription } from './coreCombat';

// 81: UntargetableAction
export class UntargetableAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getWebString('actUntargetable', this.targetParameter.buildTargetClause());
  }
}

// 82: AbnormalStateImmunityAction
export class AbnormalStateImmunityAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    const target = this.targetParameter.buildTargetClause();
    const dur = roundIfNeed(this.actionValue1.value);
    const label =
      this.actionDetail2 === 100000001
        ? getWebString('actAilmentGroupCharmConfuse')
        : getWebString('actAilmentGroupId', this.actionDetail2);
    return getWebString('actAbnormalImmunity', label, target, dur);
  }
}

// 111: TriggerOnConditionAction
export class TriggerOnConditionAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    const target = this.targetParameter.buildTargetClause();
    const actNum = this.getActionNum(this.actionDetail2);
    const maxTimes = Math.trunc(this.actionValue3.value);
    const suffix = maxTimes > 0 ? getWebString('actMaxTimesSuffix', maxTimes) : '';
    if (this.actionDetail1 === 1) {
      return getWebString('actTriggerOnBuff', target, actNum) + suffix;
    }
    if (this.actionDetail1 === 2) {
      return getWebString('actTriggerOnCrit', target, actNum) + suffix;
    }
    return getWebString('actTriggerOnOther', this.actionDetail1, target, actNum) + suffix;
  }
}

// 114: SealCounterGuardAction
export class SealCounterGuardAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    const target = this.targetParameter.buildTargetClause();
    const markId = Math.trunc(this.actionValue1.value);
    const stacks = Math.trunc(this.actionValue2.value);
    const dmgCut = roundIfNeed(this.actionValue3.value);
    const dur = roundIfNeed(this.actionValue4.value);
    const a1 = this.getActionNum(this.actionDetail1);
    if (this.actionDetail2 !== 0) {
      const a2 = this.getActionNum(this.actionDetail2);
      return getWebString('actSealCounterGuard2', stacks, markId, target, dur, dmgCut, a1, a2);
    }
    return getWebString('actSealCounterGuard1', stacks, markId, target, dur, dmgCut, a1);
  }
}

// 115: AuraByMarkAction
export class AuraByMarkAction extends ActionParameter {
  private percentModifier = PercentModifier.number;
  private isReduce = false;
  private auraType = -1;

  protected override childInit(): void {
    const rawMod = Math.trunc(this.actionValue1.value);
    this.percentModifier =
      rawMod === 2 || rawMod === 3 ? PercentModifier.percent : parsePercentModifier(rawMod);
    this.isReduce = this.actionDetail1 % 10 === 1;
    this.auraType = Math.trunc(this.actionDetail1 / 10);
    this.actionValues.push(makeActionValue(this.actionValue2, this.actionValue3, null));
  }

  override localizedDetail(level: number, property: Property): string {
    const verb = this.isReduce ? getString('Reduce') : getString('Raise');
    const target = this.targetParameter.buildTargetClause();
    const stat = auraTypeDescription(this.auraType);
    const expr = this.buildExpression(level, this.actionValues, 'UP', property);
    const pct = percentModifierDesc(this.percentModifier);
    const dur = roundIfNeed(this.actionValue4.value);
    return getWebString('actAuraByMark', verb, target, stat, expr, pct, this.actionDetail2, dur);
  }
}

// 116: AttachmentAction (Obsession / Fixation)
export class AttachmentAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getWebString(
      'actAttachment',
      this.targetParameter.buildTargetClause(),
      roundIfNeed(this.actionValue1.value),
    );
  }
}

// 118: EndureAction
export class EndureAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getWebString(
      'actEndure',
      this.actionDetail2,
      this.targetParameter.buildTargetClause(),
      roundIfNeed(this.actionValue1.value),
      roundIfNeed(this.actionValue5.value),
    );
  }
}

// 121: DeathTriggerAction
export class DeathTriggerAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    const target = this.targetParameter.buildTargetClause();
    const dur = roundIfNeed(this.actionValue5.value);
    const maxTimes = Math.trunc(this.actionValue6.value) || 1;
    if (this.actionDetail1 === 1) {
      return getWebString('actDeathTriggerZombie', target, maxTimes, dur);
    }
    return getWebString('actDeathTrigger', target, maxTimes, dur);
  }
}

// 122: DefenseIgnoreAction
export class DefenseIgnoreAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    const target = this.targetParameter.buildTargetClause();
    if (this.actionDetail1 === 0 && this.actionValue1.value === 0) {
      return getWebString('actDefIgnoreRemove', target);
    }
    return getWebString(
      'actDefIgnore',
      roundIfNeed(this.actionDetail1),
      target,
      roundIfNeed(this.actionValue1.value),
    );
  }
}

// 123: FrontGuardDamageCutAction
export class FrontGuardDamageCutAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getWebString(
      'actFrontGuardDmgCut',
      this.targetParameter.buildTargetClause(),
      roundIfNeed(this.actionValue1.value),
      roundIfNeed(this.actionValue3.value),
      this.actionDetail2,
    );
  }
}

// 124: AllyShieldAction
export class AllyShieldAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getWebString(
      'actAllyShield',
      this.actionDetail1,
      this.targetParameter.buildTargetClause(),
      roundIfNeed(this.actionValue3.value),
    );
  }
}

// 125: MarkUntargetableAction
export class MarkUntargetableAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getWebString(
      'actMarkUntargetable',
      this.actionDetail2,
      this.targetParameter.buildTargetClause(),
    );
  }
}

// 128: ExtendDotAction
export class ExtendDotAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getWebString(
      'actExtendDot',
      roundIfNeed(this.actionValue1.value),
      this.targetParameter.buildTargetClause(),
      roundIfNeed(this.actionValue2.value),
    );
  }
}

// 129: ConvertDamageToDotAction
export class ConvertDamageToDotAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getWebString(
      'actConvertDmgToDot',
      this.actionDetail1,
      this.targetParameter.buildTargetClause(),
      roundIfNeed(this.actionValue2.value),
      roundIfNeed(this.actionValue1.value),
      roundIfNeed(this.actionValue3.value),
    );
  }
}

// 130: HarmonyAction
export class HarmonyAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getWebString(
      'actHarmony',
      this.targetParameter.buildTargetClause(),
      roundIfNeed(this.actionValue1.value),
    );
  }
}

// 132: DamageBoostAction
export class DamageBoostAction extends ActionParameter {
  private boostValues: ActionValue[] = [];

  protected override childInit(): void {
    this.boostValues = [makeActionValue(this.actionValue1, this.actionValue2, null)];
  }

  override localizedDetail(level: number, property: Property): string {
    const expr = this.buildExpression(level, this.boostValues, 'UNNECESSARY', property);
    const cap = roundIfNeed(this.actionValue3.value);
    const dur = roundIfNeed(this.actionValue4.value);
    return getWebString('actDamageBoost', this.targetParameter.buildTargetClause(), expr, cap, dur);
  }
}

// 133: UbTriggerSealAction
export class UbTriggerSealAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getWebString(
      'actUbTriggerSeal',
      roundIfNeed(this.actionValue2.value),
      Math.trunc(this.actionValue1.value),
      roundIfNeed(this.actionValue3.value),
      this.targetParameter.buildTargetClause(),
      roundIfNeed(this.actionValue4.value),
      this.getActionNum(this.actionDetail1),
    );
  }
}

// 134: PursuitAction
export class PursuitAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    const pType =
      this.actionDetail1 === 2
        ? getString('magical')
        : getString('physical');
    return getWebString(
      'actPursuit',
      pType,
      this.targetParameter.buildTargetClause(),
      roundIfNeed(this.actionValue1.value),
      roundIfNeed(this.actionValue3.value),
    );
  }
}

// 109, 110, 112, 117, 119: Enemy/Boss special mechanics
export class EnemySpecialAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    const target = this.targetParameter.buildTargetClause();
    switch (this.rawActionType) {
      case 109:
        return getWebString('actEnemyEffect109', target, roundIfNeed(this.actionValue3.value));
      case 110:
        return getWebString(
          'actEnemyEffect110',
          target,
          roundIfNeed(this.actionValue1.value),
          roundIfNeed(this.actionValue2.value),
        );
      case 112:
        return getWebString(
          'actEnemyEffect112',
          target,
          roundIfNeed(this.actionValue2.value),
          roundIfNeed(this.actionValue4.value),
        );
      case 117:
        return getWebString(
          'actEnemyEffect117',
          target,
          roundIfNeed(this.actionValue3.value),
        );
      case 119:
        return getWebString(
          'actEnemyEffect119',
          target,
          roundIfNeed(this.actionValue4.value),
        );
      default:
        return super.localizedDetail(_level, _property);
    }
  }
}

// 127: EnemyTriggerAction
export class EnemyTriggerAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getWebString(
      'actEnemyTrigger127',
      this.getActionNum(this.actionDetail1),
      roundIfNeed(this.actionValue2.value),
      roundIfNeed(this.actionValue1.value),
    );
  }
}

// 135: EnemyUbDamageUpAction
export class EnemyUbDamageUpAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getWebString(
      'actEnemyUbDamageUp',
      this.targetParameter.buildTargetClause(),
      roundIfNeed(this.actionValue1.value),
      roundIfNeed(this.actionValue3.value),
    );
  }
}

// 901: ExEquipBattleStartAction
export class ExEquipBattleStartAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getWebString('actExEquipBattleStart');
  }
}

// 902: ExEquipTimeTriggerAction
export class ExEquipTimeTriggerAction extends ActionParameter {
  override localizedDetail(_level: number, _property: Property): string {
    return getWebString('actExEquipTimeTrigger', roundIfNeed(this.actionValue3.value));
  }
}
