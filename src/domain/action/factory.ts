import { ActionParameter } from './ActionParameter';
import {
  AilmentAction,
  AuraAction,
  BarrierAction,
  ChangeEnergyAction,
  ChangeParameterFieldAction,
  ChannelAction,
  CharmAction,
  CureAction,
  DamageAction,
  DecoyAction,
  DispelAction,
  EnchantStrikeBackAction,
  HealAction,
  KnockAction,
  MoveAction,
  NoDamageAction,
  PassiveAction,
  PassiveInermittentAction,
  RatioDamageAction,
  RegenerationAction,
  RevivalAction,
  SealAction,
  SummonAction,
} from './actions/coreCombat';
import {
  AbnormalStateFieldAction,
  ActionByHitCountAction,
  AdditiveAction,
  AttackFieldAction,
  ChangeEnergyFieldAction,
  ChangeSpeedFieldAction,
  ChangeSpeedOverlapAction,
  ChangeSpeedOverwriteFieldAction,
  DivideAction,
  EnvironmentAction,
  HealFieldAction,
  IFExistsFieldForAllAction,
  IfContainsUnitGroupAction,
  IfForAllAction,
  IfForChildrenAction,
  IfHasTargetAction,
  LoopMotionRepeatAction,
  LoopTriggerAction,
  MultipleAction,
  SkillExecCountAction,
  StopFieldAction,
  TriggerAction,
} from './actions/conditionField';
import {
  AccumulativeDamageAction,
  AccumulativeDamageActionForAllEnemy,
  AttackSealAction,
  AttackSealActionForAllEnemy,
  AweAction,
  ChangeBodyWidthAction,
  ChangeCriticalReferenceAction,
  ChangeEnergyByDamageAction,
  ChangeEnergyRecoveryRatioByDamageAction,
  ChangePatternAction,
  ChargeAction,
  ContinuousAttackAction,
  ContinuousAttackNearbyAction,
  CopyAtkParamAction,
  CountBlindAction,
  CountDownAction,
  DamageByBehaviourAction,
  DamageChargeAction,
  DamageCutAction,
  DestroyAction,
  EffectAction,
  EnchantLifeStealAction,
  EnergyDamageReduceAction,
  EveryAttackCriticalAction,
  FearAction,
  HealDownAction,
  IgnoreDecoyAction,
  InhibitHealAction,
  KnightGuardAction,
  LogBarrierAction,
  ModeChangeAction,
  MovePartsAction,
  PassiveDamageUpAction,
  PassiveSealAction,
  ProtectAction,
  ReflexiveAction,
  SearchAreaChangeAction,
  SpyAction,
  StealthAction,
  ToadAction,
  UBChangeTimeAction,
  UnableStateGuardAction,
  UpperLimitAttackAction,
  WaveStartIdleAction,
} from './actions/specialMisc';
import {
  AbnormalStateImmunityAction,
  AllyShieldAction,
  AttachmentAction,
  AuraByMarkAction,
  ConvertDamageToDotAction,
  DamageBoostAction,
  DeathTriggerAction,
  DefenseIgnoreAction,
  EndureAction,
  EnemySpecialAction,
  EnemyTriggerAction,
  EnemyUbDamageUpAction,
  ExEquipBattleStartAction,
  ExEquipTimeTriggerAction,
  ExtendDotAction,
  FrontGuardDamageCutAction,
  HarmonyAction,
  MarkUntargetableAction,
  PursuitAction,
  SealCounterGuardAction,
  TriggerOnConditionAction,
  UbTriggerSealAction,
  UntargetableAction,
} from './actions/modernJpActions';

/** Complete factory covering every ActionType (1..108) from KurumiNote Android. */
export function createActionParameter(rawType: number): ActionParameter {
  switch (rawType) {
    case 1:
      return new DamageAction();
    case 2:
      return new MoveAction();
    case 3:
      return new KnockAction();
    case 4:
      return new HealAction();
    case 5:
      return new CureAction();
    case 6:
      return new BarrierAction();
    case 7:
      return new ReflexiveAction();
    case 8:
    case 9:
    case 12:
    case 13:
      return new AilmentAction();
    case 10:
      return new AuraAction();
    case 11:
      return new CharmAction();
    case 14:
      return new ModeChangeAction();
    case 15:
      return new SummonAction();
    case 16:
      return new ChangeEnergyAction();
    case 17:
      return new TriggerAction();
    case 18:
      return new DamageChargeAction();
    case 19:
      return new ChargeAction();
    case 20:
      return new DecoyAction();
    case 21:
      return new NoDamageAction();
    case 22:
      return new ChangePatternAction();
    case 23:
      return new IfForChildrenAction();
    case 24:
      return new RevivalAction();
    case 25:
      return new ContinuousAttackAction();
    case 26:
      return new AdditiveAction();
    case 27:
      return new MultipleAction();
    case 28:
      return new IfForAllAction();
    case 29:
      return new SearchAreaChangeAction();
    case 30:
      return new DestroyAction();
    case 31:
      return new ContinuousAttackNearbyAction();
    case 32:
      return new EnchantLifeStealAction();
    case 33:
      return new EnchantStrikeBackAction();
    case 34:
      return new AccumulativeDamageAction();
    case 35:
      return new SealAction();
    case 36:
      return new AttackFieldAction();
    case 37:
      return new HealFieldAction();
    case 38:
      return new ChangeParameterFieldAction();
    case 39:
      return new AbnormalStateFieldAction();
    case 40:
      return new ChangeSpeedFieldAction();
    case 41:
      return new UBChangeTimeAction();
    case 42:
      return new LoopTriggerAction();
    case 43:
      return new IfHasTargetAction();
    case 44:
      return new WaveStartIdleAction();
    case 45:
      return new SkillExecCountAction();
    case 46:
      return new RatioDamageAction();
    case 47:
      return new UpperLimitAttackAction();
    case 48:
      return new RegenerationAction();
    case 49:
      return new DispelAction();
    case 50:
      return new ChannelAction();
    case 51:
    case 74:
      return new DivideAction();
    case 52:
      return new ChangeBodyWidthAction();
    case 53:
      return new IFExistsFieldForAllAction();
    case 54:
      return new StealthAction();
    case 55:
      return new MovePartsAction();
    case 56:
      return new CountBlindAction();
    case 57:
      return new CountDownAction();
    case 58:
      return new StopFieldAction();
    case 59:
      return new InhibitHealAction();
    case 60:
      return new AttackSealAction();
    case 61:
      return new FearAction();
    case 62:
      return new AweAction();
    case 63:
      return new LoopMotionRepeatAction();
    case 69:
      return new ToadAction();
    case 71:
      return new KnightGuardAction();
    case 72:
      return new DamageCutAction();
    case 73:
      return new LogBarrierAction();
    case 75:
      return new ActionByHitCountAction();
    case 76:
      return new HealDownAction();
    case 77:
      return new PassiveSealAction();
    case 78:
      return new PassiveDamageUpAction();
    case 79:
      return new DamageByBehaviourAction();
    case 81:
      return new UntargetableAction();
    case 82:
      return new AbnormalStateImmunityAction();
    case 83:
      return new ChangeSpeedOverlapAction();
    case 90:
      return new PassiveAction();
    case 91:
      return new PassiveInermittentAction();
    case 92:
      return new ChangeEnergyRecoveryRatioByDamageAction();
    case 93:
      return new IgnoreDecoyAction();
    case 94:
      return new EffectAction();
    case 95:
      return new SpyAction();
    case 96:
      return new ChangeEnergyFieldAction();
    case 97:
      return new ChangeEnergyByDamageAction();
    case 98:
      return new EnergyDamageReduceAction();
    case 99:
      return new ChangeSpeedOverwriteFieldAction();
    case 100:
      return new UnableStateGuardAction();
    case 101:
      return new AttackSealActionForAllEnemy();
    case 102:
      return new AccumulativeDamageActionForAllEnemy();
    case 103:
      return new CopyAtkParamAction();
    case 104:
      return new EveryAttackCriticalAction();
    case 105:
      return new EnvironmentAction();
    case 106:
      return new ProtectAction();
    case 107:
      return new ChangeCriticalReferenceAction();
    case 108:
      return new IfContainsUnitGroupAction();
    case 109:
    case 110:
    case 112:
    case 117:
    case 119:
      return new EnemySpecialAction();
    case 111:
      return new TriggerOnConditionAction();
    case 114:
      return new SealCounterGuardAction();
    case 115:
      return new AuraByMarkAction();
    case 116:
      return new AttachmentAction();
    case 118:
      return new EndureAction();
    case 121:
      return new DeathTriggerAction();
    case 122:
      return new DefenseIgnoreAction();
    case 123:
      return new FrontGuardDamageCutAction();
    case 124:
      return new AllyShieldAction();
    case 125:
      return new MarkUntargetableAction();
    case 127:
      return new EnemyTriggerAction();
    case 128:
      return new ExtendDotAction();
    case 129:
      return new ConvertDamageToDotAction();
    case 130:
      return new HarmonyAction();
    case 132:
      return new DamageBoostAction();
    case 133:
      return new UbTriggerSealAction();
    case 134:
      return new PursuitAction();
    case 135:
      return new EnemyUbDamageUpAction();
    case 901:
      return new ExEquipBattleStartAction();
    case 902:
      return new ExEquipTimeTriggerAction();
    default:
      return new ActionParameter();
  }
}

export { SummonAction, PassiveAction };
