export type QuestType = 'normal' | 'hard' | 'veryHard' | 'other';

export interface QuestDropItem {
  rewardType: number;
  rewardId: number;
  rewardNum: number;
  odds: number;
}

export interface Quest {
  questId: number;
  areaId: number;
  questName: string;
  stamina: number;
  dailyLimit: number;
  questType: QuestType;
  dropList: QuestDropItem[];
  dropGold: number;
  rewardImages: number[];
}

export function getQuestType(areaId: number): QuestType {
  if (areaId >= 11000 && areaId <= 11999) return 'normal';
  if (areaId >= 12000 && areaId <= 12999) return 'hard';
  if (areaId >= 13000 && areaId <= 13999) return 'veryHard';
  return 'other';
}

/**
 * Matches a selected equipment or fragment ID against a quest reward ID.
 * Supports both classic 6-digit IDs (`% 10000`) and newer 8-digit JP IDs (`% 1000000`).
 */
export function itemMatchesDrop(itemId: number, rewardId: number): boolean {
  if (itemId === rewardId) return true;
  const isItem8 = itemId >= 10000000;
  const isReward8 = rewardId >= 10000000;
  if (isItem8 && isReward8) {
    // 10xxxxxx (equipment) <-> 11xxxxxx (fragment)
    return itemId % 1000000 === rewardId % 1000000;
  }
  if (!isItem8 && !isReward8) {
    return itemId % 10000 === rewardId % 10000;
  }
  return false;
}
