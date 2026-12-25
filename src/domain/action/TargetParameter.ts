import { getString, getWebString } from '../../i18n';
import { ActionType } from './ActionType';

export interface DependActionRef {
  actionId: number;
  parameter: {
    actionType: ActionType;
  };
}

export enum TargetAssignment {
  none = 0,
  enemy = 1,
  friendly = 2,
  all = 3,
}

export enum TargetNumber {
  first = 0,
  second = 1,
  third = 2,
  fourth = 3,
  fifth = 4,
  other = 5,
}

export enum TargetType {
  unknown = -1,
  zero = 0,
  none = 1,
  random = 2,
  near = 3,
  far = 4,
  hpAscending = 5,
  hpDescending = 6,
  self = 7,
  randomOnce = 8,
  forward = 9,
  backward = 10,
  absolute = 11,
  tpDescending = 12,
  tpAscending = 13,
  atkDescending = 14,
  atkAscending = 15,
  magicSTRDescending = 16,
  magicSTRAscending = 17,
  summon = 18,
  tpReducing = 19,
  physics = 20,
  magic = 21,
  allSummonRandom = 22,
  selfSummonRandom = 23,
  boss = 24,
  hpAscendingOrNear = 25,
  hpDescendingOrNear = 26,
  tpDescendingOrNear = 27,
  tpAscendingOrNear = 28,
  atkDescendingOrNear = 29,
  atkAscendingOrNear = 30,
  magicSTRDescendingOrNear = 31,
  magicSTRAscendingOrNear = 32,
  shadow = 33,
  nearWithoutSelf = 34,
  hpDescendingOrNearForward = 35,
  hpAscendingOrNearForward = 36,
  tpDescendingOrMaxForward = 37,
  bothAtkDescending = 38,
  bothAtkAscending = 39,
  allUnknown40 = 40,
  energyAscBackWithoutOwner = 41,
  parentTargetParts = 42,
  atkDecForwardWithoutOwner = 43,
  hpAscendingExcludeSelf = 44,
  defAscending = 45,
  magicDefAscending = 46,
  magicSTRDescendingExcludeSelf = 50,
  physicsAtkDescendingExcludeSelf = 51,
  specificTarget = 11000,
  inStateOfMark = 13000,
  elementFire = 14001,
  elementWater = 14002,
  elementWind = 14003,
  elementLight = 14004,
  elementDark = 14005,
  elementFireExcludeSelf = 15001,
  elementWaterExcludeSelf = 15002,
  elementWindExcludeSelf = 15003,
  elementLightExcludeSelf = 15004,
  elementDarkExcludeSelf = 15005,
}

export enum TargetCount {
  zero = 0,
  one = 1,
  two = 2,
  three = 3,
  four = 4,
  all = 99,
}

export enum DirectionType {
  front = 1,
  frontAndBack = 2,
  all = 3,
}

const TARGET_RANGE_ZERO = 0;
const TARGET_RANGE_ALL = 1;
const TARGET_RANGE_FINITE = 2;
const TARGET_RANGE_INFINITE = 3;
const TARGET_RANGE_UNKNOWN = 4;

type ExclusiveAllType = 'not' | 'exclusive' | 'halfExclusive';

function parseAssignment(v: number): TargetAssignment {
  return v >= 0 && v <= 3 ? (v as TargetAssignment) : TargetAssignment.none;
}

function parseNumber(v: number): TargetNumber {
  return v >= 0 && v <= 4 ? (v as TargetNumber) : TargetNumber.other;
}

function parseTargetType(v: number): TargetType {
  if (v >= 11000 && v < 12000) return TargetType.specificTarget;
  if (v >= 13000 && v < 14000) return TargetType.inStateOfMark;
  const valid = Object.values(TargetType).includes(v);
  return valid ? (v as TargetType) : TargetType.unknown;
}

function parseCount(v: number): TargetCount {
  if (v === 0 || v === 1 || v === 2 || v === 3 || v === 4) return v;
  return TargetCount.all;
}

function parseDirection(v: number): DirectionType {
  if (v === 1 || v === 2) return v;
  return DirectionType.all;
}

function assignmentDesc(a: TargetAssignment): string {
  switch (a) {
    case TargetAssignment.enemy:
      return getString('enemy');
    case TargetAssignment.friendly:
      return getString('friendly');
    case TargetAssignment.all:
      return getString('both_sides');
    default:
      return '';
  }
}

function numberDesc(n: TargetNumber): string {
  switch (n) {
    case TargetNumber.first:
      return getString('first');
    case TargetNumber.second:
      return getString('second');
    case TargetNumber.third:
      return getString('third');
    case TargetNumber.fourth:
      return getString('fourth');
    case TargetNumber.fifth:
      return getString('fifth');
    default:
      return '';
  }
}

function countDesc(c: TargetCount): string {
  switch (c) {
    case TargetCount.zero:
      return '';
    case TargetCount.one:
      return getString('one');
    case TargetCount.two:
      return getString('two');
    case TargetCount.three:
      return getString('three');
    case TargetCount.four:
      return getString('four');
    default:
      return getString('all');
  }
}

function pluralDesc(c: TargetCount): string {
  return c === TargetCount.one ? getString('target') : getString('targets');
}

function exclusiveWithAll(t: TargetType): ExclusiveAllType {
  switch (t) {
    case TargetType.unknown:
    case TargetType.magic:
    case TargetType.physics:
    case TargetType.summon:
    case TargetType.boss:
    case TargetType.specificTarget:
    case TargetType.inStateOfMark:
    case TargetType.elementFire:
    case TargetType.elementWater:
    case TargetType.elementWind:
    case TargetType.elementLight:
    case TargetType.elementDark:
    case TargetType.elementFireExcludeSelf:
    case TargetType.elementWaterExcludeSelf:
    case TargetType.elementWindExcludeSelf:
    case TargetType.elementLightExcludeSelf:
    case TargetType.elementDarkExcludeSelf:
      return 'not';
    case TargetType.nearWithoutSelf:
      return 'halfExclusive';
    default:
      return 'exclusive';
  }
}

function ignoresOne(t: TargetType): boolean {
  switch (t) {
    case TargetType.unknown:
    case TargetType.random:
    case TargetType.randomOnce:
    case TargetType.absolute:
    case TargetType.summon:
    case TargetType.selfSummonRandom:
    case TargetType.allSummonRandom:
    case TargetType.magic:
    case TargetType.physics:
    case TargetType.elementFire:
    case TargetType.elementWater:
    case TargetType.elementWind:
    case TargetType.elementLight:
    case TargetType.elementDark:
    case TargetType.elementFireExcludeSelf:
    case TargetType.elementWaterExcludeSelf:
    case TargetType.elementWindExcludeSelf:
    case TargetType.elementLightExcludeSelf:
    case TargetType.elementDarkExcludeSelf:
      return false;
    default:
      return true;
  }
}

function targetTypeDesc(t: TargetType, rawTargetType = 0): string {
  switch (t) {
    case TargetType.unknown:
      return getString('unknown');
    case TargetType.random:
    case TargetType.randomOnce:
      return getString('random');
    case TargetType.zero:
    case TargetType.near:
    case TargetType.none:
    case TargetType.allUnknown40:
      return getString('the_nearest');
    case TargetType.far:
      return getString('the_farthest');
    case TargetType.hpAscending:
    case TargetType.hpAscendingOrNear:
      return getString('the_lowest_HP_ratio');
    case TargetType.hpAscendingOrNearForward:
      return getString('the_lowest_HP');
    case TargetType.hpDescendingOrNearForward:
      return getString('the_highest_HP');
    case TargetType.hpDescending:
    case TargetType.hpDescendingOrNear:
      return getString('the_highest_HP_ratio');
    case TargetType.self:
      return getString('self');
    case TargetType.forward:
      return getString('the_most_backward');
    case TargetType.backward:
      return getString('the_most_forward');
    case TargetType.absolute:
      return getString('targets_within_the_scope');
    case TargetType.tpDescending:
    case TargetType.tpDescendingOrNear:
    case TargetType.tpDescendingOrMaxForward:
      return getString('the_highest_TP');
    case TargetType.tpAscending:
    case TargetType.tpReducing:
    case TargetType.tpAscendingOrNear:
      return getString('the_lowest_TP');
    case TargetType.atkDescending:
    case TargetType.atkDescendingOrNear:
      return getString('the_highest_ATK');
    case TargetType.atkAscending:
    case TargetType.atkAscendingOrNear:
      return getString('the_lowest_ATK');
    case TargetType.magicSTRDescending:
    case TargetType.magicSTRDescendingOrNear:
      return getString('the_highest_Magic_STR');
    case TargetType.magicSTRAscending:
    case TargetType.magicSTRAscendingOrNear:
      return getString('the_lowest_Magic_STR');
    case TargetType.summon:
      return getString('minion');
    case TargetType.physics:
      return getString('physics');
    case TargetType.magic:
      return getString('magic');
    case TargetType.allSummonRandom:
      return getString('random_minion');
    case TargetType.selfSummonRandom:
      return getString('random_self_minion');
    case TargetType.boss:
      return getString('boss');
    case TargetType.shadow:
      return getString('shadow');
    case TargetType.nearWithoutSelf:
      return getString('nearest_without_self');
    case TargetType.bothAtkDescending:
      return getString('the_highest_ATK_or_Magic_STR');
    case TargetType.bothAtkAscending:
      return getString('the_lowest_ATK_or_Magic_STR');
    case TargetType.energyAscBackWithoutOwner:
      return getString('the_lowest_TP_except_self');
    case TargetType.parentTargetParts:
      return getString('parts');
    case TargetType.atkDecForwardWithoutOwner:
      return getString('the_highest_ATK_except_caster');
    case TargetType.hpAscendingExcludeSelf:
      return getString('the_lowest_hp_excludes_self');
    case TargetType.defAscending:
      return getWebString('targetLowestDef');
    case TargetType.magicDefAscending:
      return getWebString('targetLowestMagicDef');
    case TargetType.magicSTRDescendingExcludeSelf:
      return getWebString('targetHighestMagicAtkExceptSelf');
    case TargetType.physicsAtkDescendingExcludeSelf:
      return getWebString('targetHighestPhysAtkExceptSelf');
    case TargetType.specificTarget:
      return getWebString('targetMarkedId', rawTargetType - 11000);
    case TargetType.inStateOfMark:
      return getWebString('targetWithMarkId', rawTargetType - 13000);
    case TargetType.elementFire:
      return getWebString('targetElemFire');
    case TargetType.elementWater:
      return getWebString('targetElemWater');
    case TargetType.elementWind:
      return getWebString('targetElemWind');
    case TargetType.elementLight:
      return getWebString('targetElemLight');
    case TargetType.elementDark:
      return getWebString('targetElemDark');
    case TargetType.elementFireExcludeSelf:
      return getWebString('targetElemFireExceptSelf');
    case TargetType.elementWaterExcludeSelf:
      return getWebString('targetElemWaterExceptSelf');
    case TargetType.elementWindExcludeSelf:
      return getWebString('targetElemWindExceptSelf');
    case TargetType.elementLightExcludeSelf:
      return getWebString('targetElemLightExceptSelf');
    case TargetType.elementDarkExcludeSelf:
      return getWebString('targetElemDarkExceptSelf');
    default:
      return '';
  }
}

function targetTypeDescWithNumber(
  t: TargetType,
  tn: TargetNumber,
  localizedNumber: string | null,
  rawTargetType = 0,
): string {
  if (
    tn === TargetNumber.second ||
    tn === TargetNumber.third ||
    tn === TargetNumber.fourth ||
    tn === TargetNumber.fifth
  ) {
    const mod = localizedNumber ?? numberDesc(tn);
    switch (t) {
      case TargetType.unknown:
        return getString('the_s_unknown_type', mod);
      case TargetType.zero:
      case TargetType.near:
      case TargetType.none:
      case TargetType.allUnknown40:
        return getString('the_s_nearest', mod);
      case TargetType.far:
        return getString('the_s_farthest', mod);
      case TargetType.hpAscending:
      case TargetType.hpAscendingOrNear:
        return getString('the_s_lowest_HP_ratio', mod);
      case TargetType.hpDescending:
      case TargetType.hpDescendingOrNear:
        return getString('the_s_highest_HP_ratio', mod);
      case TargetType.hpAscendingOrNearForward:
        return getString('the_s_lowest_HP', mod);
      case TargetType.hpDescendingOrNearForward:
        return getString('the_s_highest_HP', mod);
      case TargetType.forward:
        return getString('the_s_most_backward', mod);
      case TargetType.backward:
        return getString('the_s_most_forward', mod);
      case TargetType.tpDescending:
      case TargetType.tpDescendingOrNear:
        return getString('the_s_highest_TP', mod);
      case TargetType.tpAscending:
      case TargetType.tpReducing:
      case TargetType.tpAscendingOrNear:
        return getString('the_s_lowest_TP', mod);
      case TargetType.atkDescending:
      case TargetType.atkDescendingOrNear:
        return getString('the_s_highest_ATK', mod);
      case TargetType.atkAscending:
      case TargetType.atkAscendingOrNear:
        return getString('the_s_lowest_ATK', mod);
      case TargetType.magicSTRDescending:
      case TargetType.magicSTRDescendingOrNear:
        return getString('the_s_highest_Magic_STR', mod);
      case TargetType.magicSTRAscending:
      case TargetType.magicSTRAscendingOrNear:
        return getString('the_s_lowest_Magic_STR', mod);
      case TargetType.nearWithoutSelf:
        return getString('the_s_nearest_without_self');
      case TargetType.bothAtkDescending:
        return getString('the_s_highest_ATK_or_Magic_STR', mod);
      case TargetType.bothAtkAscending:
        return getString('the_s_lowest_ATK_or_Magic_STR', mod);
      case TargetType.energyAscBackWithoutOwner:
        return getString('the_s_th_lowest_TP_except_self', mod);
      case TargetType.atkDecForwardWithoutOwner:
        return getString('the_s1_highest_ATK_except_caster');
      case TargetType.hpAscendingExcludeSelf:
        return getString('the_s1_lowest_hp_excludes_self');
      default:
        return targetTypeDesc(t, rawTargetType);
    }
  }
  return targetTypeDesc(t, rawTargetType);
}

export class TargetParameter {
  readonly targetAssignment: TargetAssignment;
  readonly targetNumber: TargetNumber;
  readonly rawTargetType: number;
  readonly targetType: TargetType;
  readonly rawRange: number;
  readonly rangeType: number;
  readonly direction: DirectionType;
  readonly targetCount: TargetCount;
  private readonly dependAction: DependActionRef | null;

  private readonly hasRelationPhrase: boolean;
  private readonly hasCountPhrase: boolean;
  private readonly hasRangePhrase: boolean;
  private readonly hasNthModifier: boolean;
  private readonly hasDirectionPhrase: boolean;

  constructor(
    targetAssignment: number,
    targetNumber: number,
    targetType: number,
    targetRange: number,
    targetArea: number,
    targetCount: number,
    dependAction: DependActionRef | null,
  ) {
    this.targetAssignment = parseAssignment(targetAssignment);
    this.targetNumber = parseNumber(targetNumber);
    this.rawTargetType = targetType;
    this.targetType = parseTargetType(targetType);
    if (targetRange === -1) {
      this.rangeType = TARGET_RANGE_INFINITE;
      this.rawRange = targetRange;
    } else if (targetRange === 0) {
      this.rangeType = TARGET_RANGE_ZERO;
      this.rawRange = targetRange;
    } else if (targetRange > 0 && targetRange < 2160) {
      this.rangeType = TARGET_RANGE_FINITE;
      this.rawRange = targetRange;
    } else if (targetRange >= 2160) {
      this.rangeType = TARGET_RANGE_ALL;
      this.rawRange = 2160;
    } else {
      this.rangeType = TARGET_RANGE_UNKNOWN;
      this.rawRange = targetRange;
    }
    this.direction = parseDirection(targetArea);
    this.targetCount = parseCount(targetCount);
    this.dependAction = dependAction;

    this.hasRelationPhrase =
      this.targetType !== TargetType.self && this.targetType !== TargetType.absolute;
    this.hasCountPhrase =
      this.targetType !== TargetType.self &&
      !(this.targetType === TargetType.none && this.targetCount === TargetCount.zero);
    this.hasRangePhrase = this.rangeType === TARGET_RANGE_FINITE;
    this.hasNthModifier =
      this.targetNumber === TargetNumber.second ||
      this.targetNumber === TargetNumber.third ||
      this.targetNumber === TargetNumber.fourth ||
      this.targetNumber === TargetNumber.fifth;
    this.hasDirectionPhrase =
      this.direction === DirectionType.front &&
      (this.hasRangePhrase || this.targetCount === TargetCount.all);
  }

  private hasDependAction(): boolean {
    return (
      this.dependAction !== null &&
      this.dependAction.actionId !== 0 &&
      this.targetType !== TargetType.absolute &&
      this.dependAction.parameter.actionType !== ActionType.chooseArea
    );
  }

  private getUntilNumber(): TargetNumber {
    const tUntil = parseNumber(this.targetNumber + this.targetCount);
    return tUntil === TargetNumber.other ? TargetNumber.fifth : tUntil;
  }

  directionDescription(): string {
    switch (this.direction) {
      case DirectionType.front:
        return getString('front_including_self');
      case DirectionType.frontAndBack:
        return getString('front_and_back');
      default:
        return '';
    }
  }

  directionRawDescription(): string {
    switch (this.direction) {
      case DirectionType.front:
        return getString('front');
      case DirectionType.frontAndBack:
        return getString('front_and_back');
      default:
        return '';
    }
  }

  buildTargetClause(anyOfModifier?: boolean): string {
    if (anyOfModifier && this.targetCount !== TargetCount.one) {
      return getString('any_of_s', this.buildTargetClauseInner());
    }
    return this.buildTargetClauseInner();
  }

  private buildTargetClauseInner(): string {
    const assign = assignmentDesc(this.targetAssignment);
    const tType = targetTypeDesc(this.targetType, this.rawTargetType);
    const tCount = countDesc(this.targetCount);
    const excl = exclusiveWithAll(this.targetType);

    if (this.hasDependAction() && this.dependAction) {
      if (this.dependAction.parameter.actionType === ActionType.damage) {
        return getString('targets_those_damaged_by_effect_d', this.dependAction.actionId % 100);
      }
      return getString('targets_of_effect_d', this.dependAction.actionId % 100);
    } else if (!this.hasRelationPhrase) {
      return tType;
    } else if (!this.hasCountPhrase && !this.hasNthModifier && !this.hasRangePhrase) {
      return getString('targets_of_last_effect');
    } else if (
      this.hasCountPhrase &&
      !this.hasNthModifier &&
      !this.hasRangePhrase &&
      !this.hasDirectionPhrase
    ) {
      if (this.targetCount === TargetCount.all) {
        if (excl === 'exclusive') return getString('all_s_targets', assign);
        if (excl === 'not') return getString('all_s_s_targets', assign, tType);
        return getString('all_s_targets', assign) + getString('except_self');
      } else if (this.targetCount === TargetCount.one && ignoresOne(this.targetType)) {
        return getString('s_s_target', tType, assign);
      }
      return getString('s_s_s', tType, assign, tCount);
    } else if (
      this.hasCountPhrase &&
      !this.hasNthModifier &&
      !this.hasRangePhrase &&
      this.hasDirectionPhrase &&
      excl === 'exclusive'
    ) {
      if (this.targetAssignment === TargetAssignment.enemy) {
        return getString('all_front_enemy_targets');
      }
      if (this.targetAssignment === TargetAssignment.friendly) {
        return getString('all_front_including_self_friendly_targets');
      }
      return getString('all_front_targets');
    } else if (
      this.hasCountPhrase &&
      !this.hasNthModifier &&
      !this.hasRangePhrase &&
      this.hasDirectionPhrase &&
      excl === 'not'
    ) {
      if (this.targetAssignment === TargetAssignment.enemy) {
        return getString('all_front_s_enemy_targets', tType);
      }
      if (this.targetAssignment === TargetAssignment.friendly) {
        return getString('all_front_including_self_s_friendly_targets', tType);
      }
      return getString('all_front_s_targets', tType);
    } else if (
      this.hasCountPhrase &&
      !this.hasNthModifier &&
      !this.hasRangePhrase &&
      this.hasDirectionPhrase &&
      excl === 'halfExclusive'
    ) {
      if (this.targetAssignment === TargetAssignment.enemy) {
        return getString('all_front_enemy_targets') + getString('except_self');
      }
      if (this.targetAssignment === TargetAssignment.friendly) {
        return getString('all_front_including_self_friendly_targets');
      }
      return getString('all_front_targets') + getString('except_self');
    } else if (
      !this.hasCountPhrase &&
      !this.hasNthModifier &&
      this.hasRangePhrase &&
      !this.hasDirectionPhrase
    ) {
      return getString('s1_targets_in_range_d2', assign, this.rawRange);
    } else if (
      !this.hasCountPhrase &&
      !this.hasNthModifier &&
      this.hasRangePhrase &&
      this.hasDirectionPhrase
    ) {
      return getString('front_s1_targets_in_range_d2', assign, this.rawRange);
    } else if (!this.hasCountPhrase && this.hasNthModifier && this.hasRangePhrase) {
      return getString('targets_of_last_effect');
    } else if (
      this.hasCountPhrase &&
      !this.hasNthModifier &&
      this.hasRangePhrase &&
      !this.hasDirectionPhrase
    ) {
      if (this.targetCount === TargetCount.all) {
        if (excl === 'exclusive') return getString('s1_targets_in_range_d2', assign, this.rawRange);
        if (excl === 'not')
          return getString('s1_s2_target_in_range_d3', assign, tType, this.rawRange);
        return getString(
          's1_targets_in_range_d2',
          assign + getString('except_self'),
          this.rawRange,
        );
      } else if (this.targetCount === TargetCount.one && ignoresOne(this.targetType)) {
        return getString('s1_s2_target_in_range_d3', tType, assign, this.rawRange);
      }
      return getString('s1_s2_s3_in_range_d4', tType, assign, tCount, this.rawRange);
    } else if (
      this.hasCountPhrase &&
      !this.hasNthModifier &&
      this.hasRangePhrase &&
      this.hasDirectionPhrase
    ) {
      if (this.targetCount === TargetCount.all) {
        if (excl === 'exclusive')
          return getString('front_s1_targets_in_range_d2', assign, this.rawRange);
        if (excl === 'not')
          return getString('front_s1_s2_targets_in_range_d3', assign, tType, this.rawRange);
        return getString(
          'front_s1_targets_in_range_d2',
          assign + getString('except_self'),
          this.rawRange,
        );
      } else if (this.targetCount === TargetCount.one && ignoresOne(this.targetType)) {
        return getString('s1_front_s2_target_in_range_d3', tType, assign, this.rawRange);
      }
      return getString('s1_front_s2_s3_in_range_d4', tType, assign, tCount, this.rawRange);
    } else if (
      this.hasCountPhrase &&
      this.hasNthModifier &&
      !this.hasRangePhrase &&
      !this.hasDirectionPhrase
    ) {
      if (this.targetCount === TargetCount.one && ignoresOne(this.targetType)) {
        return getString(
          's_s_target',
          targetTypeDescWithNumber(this.targetType, this.targetNumber, null, this.rawTargetType),
          assign,
        );
      }
      const mod = getString('s1_to_s2', numberDesc(this.targetNumber), numberDesc(this.getUntilNumber()));
      return getString(
        's_s_s',
        targetTypeDescWithNumber(this.targetType, this.targetNumber, mod, this.rawTargetType),
        assign,
        pluralDesc(this.targetCount),
      );
    } else if (
      this.hasCountPhrase &&
      this.hasNthModifier &&
      !this.hasRangePhrase &&
      this.hasDirectionPhrase
    ) {
      const mod = getString('s1_to_s2', numberDesc(this.targetNumber), numberDesc(this.getUntilNumber()));
      return getString(
        's1_front_s2_s3',
        targetTypeDescWithNumber(this.targetType, this.targetNumber, mod, this.rawTargetType),
        assign,
        pluralDesc(this.targetCount),
      );
    } else if (
      this.hasCountPhrase &&
      this.hasNthModifier &&
      this.hasRangePhrase &&
      !this.hasDirectionPhrase
    ) {
      if (this.targetCount === TargetCount.one && ignoresOne(this.targetType)) {
        return getString(
          's1_s2_target_in_range_d3',
          targetTypeDescWithNumber(this.targetType, this.targetNumber, null, this.rawTargetType),
          assign,
          this.rawRange,
        );
      }
      const mod = getString('s1_to_s2', numberDesc(this.targetNumber), numberDesc(this.getUntilNumber()));
      return getString(
        's1_s2_s3_in_range_d4',
        targetTypeDescWithNumber(this.targetType, this.targetNumber, mod, this.rawTargetType),
        assign,
        pluralDesc(this.targetCount),
        this.rawRange,
      );
    } else if (
      this.hasCountPhrase &&
      this.hasNthModifier &&
      this.hasRangePhrase &&
      this.hasDirectionPhrase
    ) {
      if (this.targetCount === TargetCount.one && ignoresOne(this.targetType)) {
        return getString(
          's1_front_s2_target_in_range_d3',
          targetTypeDescWithNumber(this.targetType, this.targetNumber, null, this.rawTargetType),
          assign,
          this.rawRange,
        );
      }
      const mod = getString('s1_to_s2', numberDesc(this.targetNumber), numberDesc(this.getUntilNumber()));
      return getString(
        's1_front_s2_s3_in_range_d4',
        targetTypeDescWithNumber(this.targetType, this.targetNumber, mod, this.rawTargetType),
        assign,
        pluralDesc(this.targetCount),
        this.rawRange,
      );
    }
    return '';
  }
}
