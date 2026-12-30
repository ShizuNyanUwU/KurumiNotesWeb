import { getString, getWebString } from '../../i18n';

export enum DotDetail {
  unknown = -1,
  detain = 0,
  poison = 1,
  burn = 2,
  curse = 3,
  violentPoison = 4,
  hex = 5,
  compensation = 6,
  poisonSeparate = 7,
  curseSeparate = 8,
  blackFlame = 9,
  boundaryThunder = 10,
  absoluteAcedia = 11,
  sacredLight = 12,
  frostbite = 801,
  frostErosion = 802,
}

export enum CharmDetail {
  charm = 0,
  confuse = 1,
}

export enum ActionDetail {
  slow = 1,
  haste = 2,
  paralyse = 3,
  freeze = 4,
  bind = 5,
  sleep = 6,
  stun = 7,
  petrify = 8,
  detain = 9,
  faint = 10,
  timeStop = 11,
  unknown = -1,
  strongStun = 12,
  crystallize = 13,
  stunSeparate = 14,
}

export enum AilmentType {
  knockBack = 3,
  action = 8,
  dot = 9,
  charm = 11,
  darken = 12,
  silence = 13,
  confuse = 19,
  instantDeath = 30,
  countBlind = 56,
  inhibitHeal = 59,
  attackSeal = 60,
  fear = 61,
  awe = 62,
  toad = 69,
  maxHP = 70,
  hPRegenerationDown = 76,
  damageTakenIncreased = 78,
  damageByBehaviour = 79,
  unknown = 80,
}

export function dotDetailDescription(detail: number): string {
  switch (detail) {
    case DotDetail.detain:
      return getString('Detain_Damage');
    case DotDetail.poison:
      return getString('Poison');
    case DotDetail.burn:
      return getString('Burn');
    case DotDetail.curse:
      return getString('Curse');
    case DotDetail.violentPoison:
      return getString('Violent_Poison');
    case DotDetail.hex:
      return getString('Hex');
    case DotDetail.poisonSeparate:
      return getString('Poison');
    case DotDetail.curseSeparate:
      return getString('Curse');
    case DotDetail.blackFlame:
      return getWebString('dotBlackFlame');
    case DotDetail.boundaryThunder:
      return getWebString('dotBoundaryThunder');
    case DotDetail.absoluteAcedia:
      return getWebString('dotAbsoluteAcedia');
    case DotDetail.sacredLight:
      return getWebString('dotSacredLight');
    case DotDetail.frostbite:
      return getWebString('dotFrostbite');
    case DotDetail.frostErosion:
      return getWebString('dotFrostErosion');
    default:
      return getString('Unknown');
  }
}

export function charmDetailDescription(detail: number): string {
  switch (detail) {
    case CharmDetail.charm:
      return getString('Charm');
    case CharmDetail.confuse:
      return getString('Confuse');
    default:
      return getString('Unknown');
  }
}

export function actionDetailDescription(detail: number): string {
  switch (detail) {
    case ActionDetail.slow:
      return getString('Slow');
    case ActionDetail.haste:
      return getString('Haste');
    case ActionDetail.paralyse:
      return getString('Paralyse');
    case ActionDetail.freeze:
      return getString('Freeze');
    case ActionDetail.bind:
      return getString('Bind');
    case ActionDetail.sleep:
      return getString('Sleep');
    case ActionDetail.stun:
      return getString('Stun');
    case ActionDetail.petrify:
      return getString('Petrify');
    case ActionDetail.detain:
      return getString('Detain');
    case ActionDetail.faint:
      return getString('Faint');
    case ActionDetail.timeStop:
      return getString('time_stop');
    case ActionDetail.strongStun:
      return getWebString('ailmentStrongStun');
    case ActionDetail.crystallize:
      return getWebString('ailmentCrystallize');
    case ActionDetail.stunSeparate:
      return getString('Stun');
    default:
      return getString('Unknown');
  }
}

export function ailmentTypeDescription(type: number): string {
  switch (type) {
    case AilmentType.knockBack:
      return getString('Knock_Back');
    case AilmentType.action:
      return getString('Action');
    case AilmentType.dot:
      return getString('Dot');
    case AilmentType.charm:
      return getString('Charm');
    case AilmentType.darken:
      return getString('Blind');
    case AilmentType.silence:
      return getString('Silence');
    case AilmentType.instantDeath:
      return getString('Instant_Death');
    case AilmentType.confuse:
      return getString('Confuse');
    case AilmentType.countBlind:
      return getString('Count_Blind');
    case AilmentType.inhibitHeal:
      return getString('Inhibit_Heal');
    case AilmentType.fear:
      return getString('Fear');
    case AilmentType.attackSeal:
      return getString('Seal');
    case AilmentType.awe:
      return getString('Awe');
    case AilmentType.toad:
      return getString('Polymorph');
    case AilmentType.maxHP:
      return getString('Changing_Max_HP');
    case AilmentType.hPRegenerationDown:
      return getString('HP_Regeneration_Down');
    case AilmentType.damageTakenIncreased:
      return getString('Damage_Taken_Increased');
    case AilmentType.damageByBehaviour:
      return getString('Damage_By_Behaviour');
    default:
      return getString('Unknown_Effect');
  }
}

export class Ailment {
  readonly ailmentType: AilmentType;
  readonly rawDetail: number;

  constructor(type: number, detail: number) {
    this.ailmentType = Object.values(AilmentType).includes(type)
      ? (type as AilmentType)
      : AilmentType.unknown;
    this.rawDetail = detail;
  }

  description(): string {
    switch (this.ailmentType) {
      case AilmentType.action:
        return actionDetailDescription(this.rawDetail);
      case AilmentType.dot:
      case AilmentType.damageByBehaviour:
        return dotDetailDescription(this.rawDetail);
      case AilmentType.charm:
        return charmDetailDescription(this.rawDetail);
      default:
        return ailmentTypeDescription(this.ailmentType);
    }
  }
}
