import { getString, getWebString } from '../i18n';

export type CalendarEventType =
  | 'campaign'
  | 'hatsune'
  | 'clan_battle'
  | 'tower'
  | 'gacha'
  | 'secret_dungeon';

export enum CampaignType {
  none = 0,
  halfStaminaNormal = 11,
  halfStaminaHard = 12,
  halfStaminaBoth = 13,
  halfStaminaShrine = 14,
  halfStaminaTemple = 15,
  halfStaminaVeryHard = 16,
  dropRareNormal = 21,
  dropRareHard = 22,
  dropRareBoth = 23,
  dropRareVeryHard = 24,
  dropAmountNormal = 31,
  dropAmountHard = 32,
  dropAmountBoth = 33,
  dropAmountExploration = 34,
  dropAmountDungeon = 35,
  dropAmountCoop = 36,
  dropAmountShrine = 37,
  dropAmountTemple = 38,
  dropAmountVeryHard = 39,
  manaNormal = 41,
  manaHard = 42,
  manaBoth = 43,
  manaExploration = 44,
  manaDungeon = 45,
  manaCoop = 46,
  manaShrine = 47,
  manaTemple = 48,
  manaVeryHard = 49,
  coinDungeon = 51,
  cooltimeArena = 61,
  cooltimeGrandArena = 62,
  attemptsHard = 75,
  attemptsVeryHard = 76,
  playerExpAmountNormal = 81,
  playerExpAmountHard = 82,
  playerExpAmountVeryHard = 83,
  playerExpAmountUniqueEquip = 84,
  playerExpAmountHighRarityEquip = 85,
  masterCoin = 90,
  masterCoinNormal = 91,
  masterCoinHard = 92,
  masterCoinVeryHard = 93,
  masterCoinShrine = 94,
  masterCoinTemple = 95,
  masterCoinEventNormal = 96,
  masterCoinEventHard = 97,
  masterCoinRevivalEventNormal = 98,
  masterCoinRevivalEventHard = 99,
  masterCoinDropShioriNormal = 100,
  masterCoinDropShioriHard = 101,
  halfStaminaEventNormal = 111,
  halfStaminaEventHard = 112,
  halfStaminaEventBoth = 113,
  dropRareEventNormal = 121,
  dropRareEventHard = 122,
  dropRareEventBoth = 123,
  dropAmountEventNormal = 131,
  dropAmountEventHard = 132,
  dropAmountEventBoth = 133,
  manaEventNormal = 141,
  manaEventHard = 142,
  manaEventBoth = 143,
  expEventNormal = 151,
  expEventHard = 152,
  expEventBoth = 153,
  halfStaminaRevivalEventNormal = 211,
  halfStaminaRevivalEventHard = 212,
  dropRareRevivalEventNormal = 221,
  dropRareRevivalEventHard = 222,
  dropAmountRevivalEventNormal = 231,
  dropAmountRevivalEventHard = 232,
  manaRevivalEventNormal = 241,
  manaRevivalEventHard = 242,
  expRevivalEventNormal = 251,
  expRevivalEventHard = 252,
  dropAmountShioriNormal = 331,
  dropAmountShioriHard = 332,
  manaShioriNormal = 341,
  manaShioriHard = 342,
  playerExpAmountShioriNormal = 351,
  playerExpAmountShioriHard = 352,
  secretDungeonReward = 541,
  deepQuestDrop = 621,
  deepQuestExp = 641,
  deepQuestMasterCoin = 651,
  deepQuestAttempts = 662,
  abyssRaidExp = 711,
  abyssRaidMasterCoin = 712,
  labyrinthBonus = 901,
  eventMasterCoin = 1041,
  eventExp = 1051,
  revivalHalfStamina = 1111,
  revivalMasterCoin = 1141,
  revivalExp = 1151,
  shioriMasterCoin = 1241,
  shioriExp = 1251,
  mode139MasterCoin = 1341,
  mode139Exp = 1351,
  mode141MasterCoin = 1441,
  mode141Exp = 1451,
}

const KNOWN_CAMPAIGN_VALUES = new Set<number>(
  Object.values(CampaignType).filter((v): v is number => typeof v === 'number'),
);

export function parseCampaignType(category: number): CampaignType {
  return KNOWN_CAMPAIGN_VALUES.has(category)
    ? (category as CampaignType)
    : CampaignType.none;
}

export function roundMultiplier(rawValue: number): string {
  const num = rawValue / 1000;
  if (!Number.isFinite(num)) return '0';
  return Number.isInteger(num) ? String(num) : num.toFixed(1).replace(/\.0$/, '');
}

function fmtTemplate(template: string, value: string): string {
  if (template.includes('%s')) {
    return template.replace(/%s/g, value);
  }
  return `${template} ×${value}`.trim();
}

export function getCampaignShortTemplate(type: CampaignType): string {
  switch (type) {
    case CampaignType.manaDungeon:
      return getString('short_dungeon_s');
    case CampaignType.masterCoinNormal:
      return getString('short_master_coin_s');
    case CampaignType.dropAmountNormal:
      return getString('short_normal_drop_s');
    case CampaignType.dropAmountHard:
      return getString('short_hard_s');
    case CampaignType.dropAmountShrine:
      return getString('short_shrine_s');
    case CampaignType.dropAmountTemple:
      return getString('short_temple_s');
    case CampaignType.manaExploration:
      return getString('short_exploration_s');
    case CampaignType.dropAmountVeryHard:
      return getString('short_very_hard_s');
    default:
      return '';
  }
}

export function getCampaignShortColor(type: CampaignType): string {
  switch (type) {
    case CampaignType.manaDungeon:
      return '#10b981'; // emerald
    case CampaignType.masterCoinNormal:
      return '#f43f5e'; // rose
    case CampaignType.dropAmountNormal:
      return '#0ea5e9'; // sky
    case CampaignType.dropAmountHard:
      return '#3b82f6'; // blue
    case CampaignType.dropAmountShrine:
    case CampaignType.dropAmountTemple:
      return '#ec4899'; // pink
    case CampaignType.manaExploration:
      return '#84cc16'; // lime
    case CampaignType.dropAmountVeryHard:
      return '#6366f1'; // indigo
    default:
      return '#64748b'; // slate
  }
}

function getSystemCategoryFallback(systemId?: number): string {
  switch (systemId) {
    case 101:
      return getString('normal');
    case 102:
      return getString('hard');
    case 103:
      return getString('exploration');
    case 104:
      return getString('dungeon');
    case 109:
      return getString('shrine');
    case 111:
      return getString('very_hard');
    case 112:
      return getString('temple');
    case 122:
      return getWebString('campSecretDungeon');
    case 130:
      return getWebString('campDeepQuest');
    case 132:
      return getWebString('campAbyssRaid');
    case 136:
      return getWebString('campLabyrinth');
    case 139:
    case 141:
      return getWebString('campSpecialMode');
    case 6004:
      return getString('hatsune_normal');
    case 6005:
      return getString('hatsune_hard');
    case 6114:
      return getWebString('campStoryEvent');
    case 7004:
      return getString('revival_event_normal');
    case 7005:
      return getString('revival_event_hard');
    case 7114:
      return getWebString('campRevivalEvent');
    case 8004:
      return `${getWebString('campSideStory')}${getString('normal')}`;
    case 8005:
      return `${getWebString('campSideStory')}${getString('hard')}`;
    case 8114:
      return getWebString('campSideStory');
    default:
      return '';
  }
}

export function getCampaignCategoryLabel(type: CampaignType, systemId?: number): string {
  switch (type) {
    case CampaignType.coinDungeon:
    case CampaignType.manaDungeon:
    case CampaignType.dropAmountDungeon:
      return getString('dungeon');
    case CampaignType.manaNormal:
    case CampaignType.dropRareNormal:
    case CampaignType.masterCoinNormal:
    case CampaignType.halfStaminaNormal:
    case CampaignType.playerExpAmountNormal:
    case CampaignType.dropAmountNormal:
      return getString('normal');
    case CampaignType.expEventNormal:
    case CampaignType.manaEventNormal:
    case CampaignType.dropRareEventNormal:
    case CampaignType.dropAmountEventNormal:
    case CampaignType.masterCoinEventNormal:
      return getString('hatsune_normal');
    case CampaignType.expRevivalEventNormal:
    case CampaignType.manaRevivalEventNormal:
    case CampaignType.dropRareRevivalEventNormal:
    case CampaignType.dropAmountRevivalEventNormal:
    case CampaignType.masterCoinRevivalEventNormal:
      return getString('revival_event_normal');
    case CampaignType.masterCoinDropShioriNormal:
    case CampaignType.playerExpAmountShioriNormal:
    case CampaignType.dropAmountShioriNormal:
    case CampaignType.manaShioriNormal:
      return `${getWebString('campSideStory')}${getString('normal')}`;
    case CampaignType.manaHard:
    case CampaignType.dropRareHard:
    case CampaignType.masterCoinHard:
    case CampaignType.halfStaminaHard:
    case CampaignType.playerExpAmountHard:
    case CampaignType.dropAmountHard:
    case CampaignType.attemptsHard:
      return getString('hard');
    case CampaignType.expEventHard:
    case CampaignType.manaEventHard:
    case CampaignType.dropRareEventHard:
    case CampaignType.dropAmountEventHard:
    case CampaignType.masterCoinEventHard:
      return getString('hatsune_hard');
    case CampaignType.expRevivalEventHard:
    case CampaignType.manaRevivalEventHard:
    case CampaignType.dropRareRevivalEventHard:
    case CampaignType.dropAmountRevivalEventHard:
    case CampaignType.masterCoinRevivalEventHard:
      return getString('revival_event_hard');
    case CampaignType.masterCoinDropShioriHard:
    case CampaignType.playerExpAmountShioriHard:
    case CampaignType.dropAmountShioriHard:
    case CampaignType.manaShioriHard:
      return `${getWebString('campSideStory')}${getString('hard')}`;
    case CampaignType.dropAmountShrine:
    case CampaignType.manaShrine:
    case CampaignType.masterCoinShrine:
    case CampaignType.playerExpAmountHighRarityEquip:
    case CampaignType.halfStaminaShrine:
      return getString('shrine');
    case CampaignType.manaTemple:
    case CampaignType.dropAmountTemple:
    case CampaignType.masterCoinTemple:
    case CampaignType.playerExpAmountUniqueEquip:
    case CampaignType.halfStaminaTemple:
      return getString('temple');
    case CampaignType.manaExploration:
    case CampaignType.dropAmountExploration:
      return getString('exploration');
    case CampaignType.manaVeryHard:
    case CampaignType.dropRareVeryHard:
    case CampaignType.dropAmountVeryHard:
    case CampaignType.masterCoinVeryHard:
    case CampaignType.playerExpAmountVeryHard:
    case CampaignType.halfStaminaVeryHard:
    case CampaignType.attemptsVeryHard:
      return getString('very_hard');
    case CampaignType.secretDungeonReward:
      return getWebString('campSecretDungeon');
    case CampaignType.deepQuestDrop:
    case CampaignType.deepQuestExp:
    case CampaignType.deepQuestMasterCoin:
    case CampaignType.deepQuestAttempts:
      return getWebString('campDeepQuest');
    case CampaignType.abyssRaidExp:
    case CampaignType.abyssRaidMasterCoin:
      return getWebString('campAbyssRaid');
    case CampaignType.labyrinthBonus:
      return getWebString('campLabyrinth');
    case CampaignType.eventMasterCoin:
    case CampaignType.eventExp:
      return getWebString('campStoryEvent');
    case CampaignType.revivalHalfStamina:
    case CampaignType.revivalMasterCoin:
    case CampaignType.revivalExp:
      return getWebString('campRevivalEvent');
    case CampaignType.shioriMasterCoin:
    case CampaignType.shioriExp:
      return getWebString('campSideStory');
    case CampaignType.mode139MasterCoin:
    case CampaignType.mode139Exp:
    case CampaignType.mode141MasterCoin:
    case CampaignType.mode141Exp:
      return getWebString('campSpecialMode');
    default: {
      const sysLabel = getSystemCategoryFallback(systemId);
      return sysLabel || getWebString('campQuestMode');
    }
  }
}

export function formatCampaignBonus(
  type: CampaignType,
  rawValue: number,
  iconImage?: number,
): string {
  const mult = roundMultiplier(rawValue);
  const rawStr = Number.isInteger(rawValue) ? String(rawValue) : roundMultiplier(rawValue * 1000);

  // Half stamina campaigns (rawValue = 50 -> 50% cost)
  if (
    type === CampaignType.halfStaminaNormal ||
    type === CampaignType.halfStaminaHard ||
    type === CampaignType.halfStaminaBoth ||
    type === CampaignType.halfStaminaShrine ||
    type === CampaignType.halfStaminaTemple ||
    type === CampaignType.halfStaminaVeryHard ||
    type === CampaignType.halfStaminaEventNormal ||
    type === CampaignType.halfStaminaEventHard ||
    type === CampaignType.halfStaminaEventBoth ||
    type === CampaignType.halfStaminaRevivalEventNormal ||
    type === CampaignType.halfStaminaRevivalEventHard ||
    type === CampaignType.revivalHalfStamina ||
    iconImage === 10 ||
    iconImage === 11
  ) {
    return getWebString('campHalfStamina');
  }

  // Attempt count +N campaigns (rawValue = 3, 5, etc.)
  if (
    type === CampaignType.attemptsHard ||
    type === CampaignType.attemptsVeryHard ||
    type === CampaignType.deepQuestAttempts ||
    iconImage === 90
  ) {
    return getWebString('campAttemptsPlus', rawStr);
  }

  // Dawn Labyrinth bonus +N (rawValue = 1)
  if (type === CampaignType.labyrinthBonus || iconImage === 170) {
    return getWebString('campBonusPlus', rawStr);
  }

  // Secret Dungeon reward ×N
  if (type === CampaignType.secretDungeonReward || iconImage === 120) {
    return getWebString('campRewardX', mult);
  }

  // Explicit EXP categories
  if (
    type === CampaignType.playerExpAmountNormal ||
    type === CampaignType.playerExpAmountHard ||
    type === CampaignType.playerExpAmountVeryHard ||
    type === CampaignType.playerExpAmountUniqueEquip ||
    type === CampaignType.playerExpAmountHighRarityEquip ||
    type === CampaignType.playerExpAmountShioriNormal ||
    type === CampaignType.playerExpAmountShioriHard ||
    type === CampaignType.deepQuestExp ||
    type === CampaignType.abyssRaidExp ||
    type === CampaignType.eventExp ||
    type === CampaignType.revivalExp ||
    type === CampaignType.shioriExp ||
    type === CampaignType.mode139Exp ||
    type === CampaignType.mode141Exp ||
    iconImage === 80 ||
    iconImage === 81
  ) {
    return fmtTemplate(getString('exp_s'), mult);
  }

  // Explicit Master Coin categories (including 100/101 which previously fell to Others)
  if (
    type === CampaignType.masterCoin ||
    type === CampaignType.masterCoinNormal ||
    type === CampaignType.masterCoinHard ||
    type === CampaignType.masterCoinVeryHard ||
    type === CampaignType.masterCoinShrine ||
    type === CampaignType.masterCoinTemple ||
    type === CampaignType.masterCoinEventNormal ||
    type === CampaignType.masterCoinEventHard ||
    type === CampaignType.masterCoinRevivalEventNormal ||
    type === CampaignType.masterCoinRevivalEventHard ||
    type === CampaignType.masterCoinDropShioriNormal ||
    type === CampaignType.masterCoinDropShioriHard ||
    type === CampaignType.deepQuestMasterCoin ||
    type === CampaignType.abyssRaidMasterCoin ||
    type === CampaignType.eventMasterCoin ||
    type === CampaignType.revivalMasterCoin ||
    type === CampaignType.shioriMasterCoin ||
    type === CampaignType.mode139MasterCoin ||
    type === CampaignType.mode141MasterCoin ||
    iconImage === 100
  ) {
    return fmtTemplate(getString('master_coin_s'), mult);
  }

  // Explicit Drop / Mana categories
  if (
    type === CampaignType.dropAmountShioriNormal ||
    type === CampaignType.dropAmountShioriHard ||
    type === CampaignType.deepQuestDrop ||
    iconImage === 30 ||
    iconImage === 31
  ) {
    return fmtTemplate(getString('drop_s'), mult);
  }
  if (
    type === CampaignType.manaShioriNormal ||
    type === CampaignType.manaShioriHard ||
    iconImage === 40 ||
    iconImage === 41
  ) {
    return fmtTemplate(getString('mana_s'), mult);
  }

  const digit = Math.floor(type / 10) % 10;
  if (digit === 3) return fmtTemplate(getString('drop_s'), mult);
  if (digit === 4) return fmtTemplate(getString('mana_s'), mult);
  if (digit === 5) return fmtTemplate(getString('exp_s'), mult);
  if (digit === 9) return fmtTemplate(getString('master_coin_s'), mult);

  if (rawValue > 0 && rawValue < 100) {
    return getWebString('campBonusPlus', rawStr);
  }
  return getWebString('campRewardX', mult);
}

export function getCampaignBonusTemplate(type: CampaignType): string {
  switch (type) {
    case CampaignType.playerExpAmountNormal:
    case CampaignType.playerExpAmountHard:
    case CampaignType.playerExpAmountVeryHard:
    case CampaignType.playerExpAmountUniqueEquip:
    case CampaignType.playerExpAmountHighRarityEquip:
    case CampaignType.playerExpAmountShioriNormal:
    case CampaignType.playerExpAmountShioriHard:
      return getString('exp_s');
    default: {
      const digit = Math.floor(type / 10) % 10;
      if (digit === 3) return getString('drop_s');
      if (digit === 4) return getString('mana_s');
      if (digit === 5) return getString('exp_s');
      if (digit === 9) return getString('master_coin_s');
      return getString('others');
    }
  }
}

export const EVENT_TYPE_COLORS: Record<CalendarEventType, string> = {
  campaign: '#10b981', // emerald / Sage
  hatsune: '#f59e0b', // amber / Tangerine
  clan_battle: '#06b6d4', // cyan / Peacock
  tower: '#a855f7', // purple / Grape
  gacha: '#eab308', // yellow / Flamingo
  secret_dungeon: '#ef4444', // rose/red
};

export function getEventTypeLabel(type: CalendarEventType, fallbackSecretLabel = 'SP Dungeon'): string {
  switch (type) {
    case 'campaign':
      return getString('campaign');
    case 'hatsune':
      return getString('hatsune');
    case 'clan_battle':
      return getString('clanBattle');
    case 'tower':
      return getString('tower');
    case 'gacha':
      return getString('gacha');
    case 'secret_dungeon':
      return fallbackSecretLabel;
  }
}

export function parsePcrDateTime(raw: string): Date | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[\s\u00A0\u3000]+/g, ' ').trim();
  const match = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/.exec(
    cleaned,
  );
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const hour = Number(match[4] ?? 0);
  const minute = Number(match[5] ?? 0);
  const second = Number(match[6] ?? 0);
  const d = new Date(year, month, day, hour, minute, second, 0);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

export function formatDateShort(date: Date | null, fallback = ''): string {
  if (!date) return fallback;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateTimeFull(date: Date | null, fallback = ''): string {
  if (!date) return fallback;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

/**
 * Princess Connect daily reset is 05:00. Events ending before 05:00
 * belong to the previous calendar day.
 */
export function getEffectiveEndDate(endTime: Date): Date {
  const d = new Date(endTime.getFullYear(), endTime.getMonth(), endTime.getDate(), 0, 0, 0, 0);
  if (endTime.getHours() < 5) {
    d.setDate(d.getDate() - 1);
  }
  return d;
}

export interface CalendarEvent {
  uid: string;
  id: number;
  type: CalendarEventType;
  title: string;
  shortTitle: string;
  color: string;
  startTime: Date;
  endTime: Date;
  startTimeStr: string;
  endTimeStr: string;
  startDateKey: string;
  endDateKey: string;
  isVisibleInGrid: boolean;
  isLongRunning: boolean;
  campaignCategory?: number;
  multiplier?: string;
}

const LONG_RUNNING_THRESHOLD_MS = 365 * 24 * 60 * 60 * 1000;

export function buildCalendarEvent(input: {
  id: number;
  type: CalendarEventType;
  name?: string;
  startTimeStr: string;
  endTimeStr: string;
  campaignCategory?: number;
  value?: number;
  systemId?: number;
  iconImage?: number;
  secretDungeonLabel?: string;
}): CalendarEvent | null {
  const startTime = parsePcrDateTime(input.startTimeStr);
  const endTime = parsePcrDateTime(input.endTimeStr);
  if (!startTime || !endTime) return null;

  const startDay = new Date(startTime.getFullYear(), startTime.getMonth(), startTime.getDate());
  const effectiveEnd = getEffectiveEndDate(endTime);
  const endDay = effectiveEnd < startDay ? startDay : effectiveEnd;
  const isLongRunning = endTime.getTime() - startTime.getTime() > LONG_RUNNING_THRESHOLD_MS;

  if (input.type === 'campaign') {
    const category = input.campaignCategory ?? 0;
    const cType = parseCampaignType(category);
    const rawVal = input.value ?? 0;
    const mult = roundMultiplier(rawVal);
    const catLabel = getCampaignCategoryLabel(cType, input.systemId);
    const bonusText = formatCampaignBonus(cType, rawVal, input.iconImage);
    const shortTpl = getCampaignShortTemplate(cType);
    const shortTitle = shortTpl ? fmtTemplate(shortTpl, mult) : '';
    const title = `${catLabel}${bonusText}`.trim();

    return {
      uid: `campaign-${input.id}`,
      id: input.id,
      type: 'campaign',
      title,
      shortTitle: shortTitle || title,
      color: shortTpl ? getCampaignShortColor(cType) : EVENT_TYPE_COLORS.campaign,
      startTime,
      endTime,
      startTimeStr: input.startTimeStr.replace(/[\s\u00A0\u3000]+/g, ' ').trim(),
      endTimeStr: input.endTimeStr.replace(/[\s\u00A0\u3000]+/g, ' ').trim(),
      startDateKey: toDateKey(startDay),
      endDateKey: toDateKey(endDay),
      isVisibleInGrid: Boolean(shortTpl),
      isLongRunning,
      campaignCategory: category,
      multiplier: mult,
    };
  }

  const baseLabel = getEventTypeLabel(input.type, input.secretDungeonLabel);
  const cleanName = (input.name || '').replace(/\\n/g, ' ').trim();
  const title =
    input.type === 'hatsune' && cleanName
      ? `${baseLabel}: ${cleanName}`
      : input.type === 'clan_battle'
        ? `${baseLabel} #${input.id}`
        : cleanName
          ? `${baseLabel}: ${cleanName}`
          : baseLabel;

  const shortTitle =
    input.type === 'clan_battle'
      ? `${getString('short_clanBattle')} #${input.id}`
      : baseLabel;

  return {
    uid: `${input.type}-${input.id}`,
    id: input.id,
    type: input.type,
    title,
    shortTitle,
    color: EVENT_TYPE_COLORS[input.type],
    startTime,
    endTime,
    startTimeStr: input.startTimeStr.replace(/[\s\u00A0\u3000]+/g, ' ').trim(),
    endTimeStr: input.endTimeStr.replace(/[\s\u00A0\u3000]+/g, ' ').trim(),
    startDateKey: toDateKey(startDay),
    endDateKey: toDateKey(endDay),
    isVisibleInGrid: !isLongRunning,
    isLongRunning,
  };
}

export function getEventsForDate(events: CalendarEvent[], dateKey: string): CalendarEvent[] {
  return events.filter((e) => e.startDateKey <= dateKey && dateKey <= e.endDateKey);
}

export function getEventsForMonth(
  events: CalendarEvent[],
  year: number,
  monthIndex: number,
): Map<string, CalendarEvent[]> {
  const map = new Map<string, CalendarEvent[]>();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const firstKey = toDateKey(new Date(year, monthIndex, 1));
  const lastKey = toDateKey(new Date(year, monthIndex, daysInMonth));

  const monthEvents = events.filter((e) => e.endDateKey >= firstKey && e.startDateKey <= lastKey);
  for (let day = 1; day <= daysInMonth; day++) {
    const key = toDateKey(new Date(year, monthIndex, day));
    const list = monthEvents.filter((e) => e.startDateKey <= key && key <= e.endDateKey);
    if (list.length > 0) {
      map.set(key, list);
    }
  }
  return map;
}

export function classifyEvents(
  events: CalendarEvent[],
  now: Date,
): { ongoing: CalendarEvent[]; upcoming: CalendarEvent[]; longRunning: CalendarEvent[] } {
  const nowMs = now.getTime();
  const ongoing: CalendarEvent[] = [];
  const upcoming: CalendarEvent[] = [];
  const longRunning: CalendarEvent[] = [];

  for (const e of events) {
    const startMs = e.startTime.getTime();
    const endMs = e.endTime.getTime();
    if (endMs < nowMs) continue;
    if (e.isLongRunning) {
      longRunning.push(e);
      continue;
    }
    if (startMs <= nowMs) {
      ongoing.push(e);
    } else {
      upcoming.push(e);
    }
  }

  ongoing.sort((a, b) => a.endTime.getTime() - b.endTime.getTime());
  upcoming.sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
  longRunning.sort((a, b) => b.startTime.getTime() - a.startTime.getTime());

  return { ongoing, upcoming, longRunning };
}

export function formatCountdown(targetMs: number, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (days > 0) {
    return `${days}d ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}
