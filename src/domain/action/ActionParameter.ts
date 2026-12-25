import { getString } from '../../i18n';
import { useSettingsStore } from '../../store/settingsStore';
import { Property } from '../Property';
import { PropertyKey, propertyKeyDescription } from '../PropertyKey';
import { ActionType, parseActionType } from './ActionType';
import { TargetParameter } from './TargetParameter';

export type RoundingMode = 'DOWN' | 'UP' | 'CEILING' | 'FLOOR' | 'HALF_UP' | 'UNNECESSARY';

export function roundIfNeed(value: number): string {
  if (!Number.isFinite(value)) return '0';
  if (Math.abs(value % 1) < 1e-9) {
    return String(Math.round(value));
  }
  // Avoid IEEE-754 noise like 0.30000000000000004
  return String(Number(value.toPrecision(12)));
}

export function applyRounding(value: number, mode: RoundingMode): string {
  if (!Number.isFinite(value)) return '0';
  if (mode === 'UNNECESSARY') {
    const cleaned = Number(value.toPrecision(12));
    return String(cleaned);
  }
  const eps = 1e-9;
  switch (mode) {
    case 'DOWN':
      return String(value >= 0 ? Math.floor(value + eps) : Math.ceil(value - eps));
    case 'UP':
      return String(value >= 0 ? Math.ceil(value - eps) : Math.floor(value + eps));
    case 'CEILING':
      return String(Math.ceil(value - eps));
    case 'FLOOR':
      return String(Math.floor(value + eps));
    case 'HALF_UP':
    default:
      return String(value >= 0 ? Math.floor(value + 0.5 + eps) : -Math.floor(-value + 0.5 + eps));
  }
}

export function getExpressionStyle(): 0 | 1 | 2 {
  try {
    return useSettingsStore.getState().expressionStyle;
  } catch {
    return 0;
  }
}

export enum ActionValueIndex {
  VALUE1 = 'value1',
  VALUE2 = 'value2',
  VALUE3 = 'value3',
  VALUE4 = 'value4',
  VALUE5 = 'value5',
  VALUE6 = 'value6',
  VALUE7 = 'value7',
  VALUE_NULL = 'NULL',
}

export class DoubleValue {
  constructor(
    public value: number,
    public index: ActionValueIndex,
  ) {}

  get description(): string {
    switch (this.index) {
      case ActionValueIndex.VALUE1:
        return getString('value1');
      case ActionValueIndex.VALUE2:
        return getString('value2');
      case ActionValueIndex.VALUE3:
        return getString('value3');
      case ActionValueIndex.VALUE4:
        return getString('value4');
      case ActionValueIndex.VALUE5:
        return getString('value5');
      case ActionValueIndex.VALUE6:
        return getString('value6');
      case ActionValueIndex.VALUE7:
        return getString('value7');
      default:
        return 'NULL';
    }
  }

  valueString(): string {
    return roundIfNeed(this.value);
  }
}

export interface ActionValue {
  initial: string;
  perLevel: string;
  key: PropertyKey | null;
  initialValue: DoubleValue;
  perLevelValue: DoubleValue;
}

export function makeActionValue(
  initial: DoubleValue,
  perLevel: DoubleValue,
  key: PropertyKey | null = null,
): ActionValue {
  return {
    initial: initial.valueString(),
    perLevel: perLevel.valueString(),
    key,
    initialValue: initial,
    perLevelValue: perLevel,
  };
}

export function makeActionValueRaw(
  initial: number,
  perLevel: number,
  vInitial: ActionValueIndex,
  vPerLevel: ActionValueIndex,
  key: PropertyKey | null = null,
): ActionValue {
  return {
    initial: String(initial),
    perLevel: String(perLevel),
    key,
    initialValue: new DoubleValue(initial, vInitial),
    perLevelValue: new DoubleValue(perLevel, vPerLevel),
  };
}

export enum PercentModifier {
  number = 0,
  percent = 2,
}

export function parsePercentModifier(value: number): PercentModifier {
  return value === 2 ? PercentModifier.percent : PercentModifier.number;
}

export function percentModifierDesc(m: PercentModifier): string {
  return m === PercentModifier.percent ? '%' : '';
}

export enum ClassModifier {
  unknown = 0,
  physical = 1,
  magical = 2,
  inevitablePhysical = 3,
}

export function parseClassModifier(value: number): ClassModifier {
  if (value === 1 || value === 2 || value === 3) return value;
  return ClassModifier.unknown;
}

export function classModifierDesc(m: ClassModifier): string {
  switch (m) {
    case ClassModifier.physical:
      return getString('physical');
    case ClassModifier.magical:
      return getString('magical');
    case ClassModifier.inevitablePhysical:
      return getString('inevitable_physical');
    default:
      return getString('unknown');
  }
}

export enum CriticalModifier {
  normal = 0,
  critical = 1,
}

export function parseCriticalModifier(value: number): CriticalModifier {
  return value === 1 ? CriticalModifier.critical : CriticalModifier.normal;
}

export interface SkillActionNode {
  actionId: number;
  dependActionId: number;
  classId: number;
  actionType: number;
  actionDetail1: number;
  actionDetail2: number;
  actionDetail3: number;
  actionValue1: number;
  actionValue2: number;
  actionValue3: number;
  actionValue4: number;
  actionValue5: number;
  actionValue6: number;
  actionValue7: number;
  targetAssignment: number;
  targetArea: number;
  targetRange: number;
  targetType: number;
  targetNumber: number;
  targetCount: number;
  dependAction: SkillActionNode | null;
  childrenAction: SkillActionNode[] | null;
  parameter: ActionParameter;
}

export class ActionParameter {
  isEnemySkill = false;
  dependActionId = 0;
  childrenAction: SkillActionNode[] | null = null;
  actionId = 0;
  classId = 0;
  rawActionType = 0;
  actionType: ActionType = ActionType.unknown;

  actionDetail1 = 0;
  actionDetail2 = 0;
  actionDetail3 = 0;
  actionDetails: number[] = [];

  actionValue1!: DoubleValue;
  actionValue2!: DoubleValue;
  actionValue3!: DoubleValue;
  actionValue4!: DoubleValue;
  actionValue5!: DoubleValue;
  actionValue6!: DoubleValue;
  actionValue7!: DoubleValue;
  rawActionValues: number[] = [];

  targetParameter!: TargetParameter;
  protected actionValues: ActionValue[] = [];

  init(
    isEnemySkill: boolean,
    actionId: number,
    dependActionId: number,
    classId: number,
    actionType: number,
    actionDetail1: number,
    actionDetail2: number,
    actionDetail3: number,
    actionValue1: number,
    actionValue2: number,
    actionValue3: number,
    actionValue4: number,
    actionValue5: number,
    actionValue6: number,
    actionValue7: number,
    targetAssignment: number,
    targetArea: number,
    targetRange: number,
    targetType: number,
    targetNumber: number,
    targetCount: number,
    dependAction: SkillActionNode | null,
    childrenAction: SkillActionNode[] | null,
  ): this {
    this.isEnemySkill = isEnemySkill;
    this.actionId = actionId;
    this.dependActionId = dependActionId;
    this.classId = classId;
    this.rawActionType = actionType;
    this.actionType = parseActionType(actionType);
    this.actionDetail1 = actionDetail1;
    this.actionDetail2 = actionDetail2;
    this.actionDetail3 = actionDetail3;
    this.actionDetails = [];
    if (actionDetail1 !== 0) this.actionDetails.push(actionDetail1);
    if (actionDetail2 !== 0) this.actionDetails.push(actionDetail2);
    if (actionDetail3 !== 0) this.actionDetails.push(actionDetail3);

    this.actionValue1 = new DoubleValue(actionValue1, ActionValueIndex.VALUE1);
    this.actionValue2 = new DoubleValue(actionValue2, ActionValueIndex.VALUE2);
    this.actionValue3 = new DoubleValue(actionValue3, ActionValueIndex.VALUE3);
    this.actionValue4 = new DoubleValue(actionValue4, ActionValueIndex.VALUE4);
    this.actionValue5 = new DoubleValue(actionValue5, ActionValueIndex.VALUE5);
    this.actionValue6 = new DoubleValue(actionValue6, ActionValueIndex.VALUE6);
    this.actionValue7 = new DoubleValue(actionValue7, ActionValueIndex.VALUE7);
    this.rawActionValues = [];
    for (const v of [
      actionValue1,
      actionValue2,
      actionValue3,
      actionValue4,
      actionValue5,
      actionValue6,
      actionValue7,
    ]) {
      if (v !== 0) this.rawActionValues.push(v);
    }
    this.childrenAction = childrenAction;
    this.targetParameter = new TargetParameter(
      targetAssignment,
      targetNumber,
      targetType,
      targetRange,
      targetArea,
      targetCount,
      dependAction,
    );
    this.actionValues = [];
    this.childInit();
    return this;
  }

  protected childInit(): void {
    // Subclasses populate actionValues and derived metadata here.
  }

  protected getActionNum(actionDetail: number): number {
    return actionDetail % 100;
  }

  protected bracesIfNeeded(content: string): string {
    return content.includes('+') ? `(${content})` : content;
  }

  localizedDetail(_level: number, _property: Property): string {
    if (this.rawActionType === 0) {
      return getString('no_effect');
    }
    return getString(
      'Unknown_effect_d1_to_s2_with_details_s3_values_s4',
      this.rawActionType,
      this.targetParameter.buildTargetClause(),
      `[${this.actionDetails.join(', ')}]`,
      `[${this.rawActionValues.join(', ')}]`,
    );
  }

  buildExpression(
    level: number,
    actionValues: ActionValue[] | null = null,
    roundingMode: RoundingMode | null = null,
    property: Property | null = null,
    _isHealing = false,
    _isSelfTPRestoring = false,
    hasBracesIfNeeded = false,
    isConstant = false,
  ): string {
    const vals = actionValues ?? this.actionValues;
    const mode: RoundingMode = roundingMode ?? 'DOWN';
    const prop = property ?? new Property();
    const exprStyle = getExpressionStyle();

    if (exprStyle === 1) {
      const parts: string[] = [];
      for (const value of vals) {
        const initNum = parseFloat(value.initial);
        const perNum = parseFloat(value.perLevel);
        if (initNum === 0 && perNum === 0) continue;
        let part = '';
        if (initNum === 0) {
          part = `${roundIfNeed(perNum)} * ${getString('SLv')}`;
        } else if (perNum === 0) {
          part =
            value.key === null && mode !== 'UNNECESSARY'
              ? applyRounding(initNum, mode)
              : roundIfNeed(initNum);
        } else {
          part = `${roundIfNeed(initNum)} + ${roundIfNeed(perNum)} * ${getString('SLv')}`;
        }
        if (value.key !== null) {
          if (initNum === 0 || perNum === 0) {
            part = `${part} * ${propertyKeyDescription(value.key)}`;
          } else {
            part = `(${part}) * ${propertyKeyDescription(value.key)}`;
          }
        }
        if (part) parts.push(part);
      }
      if (parts.length === 0) return '0';
      const out = parts.join(' + ');
      return hasBracesIfNeeded ? this.bracesIfNeeded(out) : out;
    }

    if (exprStyle === 2 && !isConstant) {
      const parts: string[] = [];
      for (const value of vals) {
        const initNum = parseFloat(value.initial);
        const perNum = parseFloat(value.perLevel);
        if (initNum === 0 && perNum === 0) continue;
        let part = '';
        if (initNum === 0) {
          part = `##${value.perLevelValue.description}##${roundIfNeed(perNum)} * ${getString('SLv')}`;
        } else if (perNum === 0) {
          if (value.key === null && mode !== 'UNNECESSARY') {
            part = `##${value.initialValue.description}##${applyRounding(initNum, mode)}`;
          } else {
            part = `##${value.initialValue.description}##${roundIfNeed(initNum)}`;
          }
        } else {
          part = `##${value.initialValue.description}##${roundIfNeed(initNum)} + ##${value.perLevelValue.description}##${roundIfNeed(perNum)} * ${getString('SLv')}`;
        }
        if (value.key !== null) {
          if (initNum === 0 || perNum === 0) {
            part = `${part} * ${propertyKeyDescription(value.key)}`;
          } else {
            part = `(${part}) * ${propertyKeyDescription(value.key)}`;
          }
        }
        if (part) parts.push(part);
      }
      if (parts.length === 0) return '0';
      const out = parts.join(' + ');
      return hasBracesIfNeeded ? this.bracesIfNeeded(out) : out;
    }

    // EXPRESSION_VALUE (0) or constant
    let total = 0;
    for (const value of vals) {
      const initNum = parseFloat(value.initial) || 0;
      const perNum = parseFloat(value.perLevel) || 0;
      let part = initNum + perNum * level;
      if (value.key !== null) {
        part *= prop.getItem(value.key);
      }
      total += part;
    }
    return applyRounding(total, mode);
  }
}
