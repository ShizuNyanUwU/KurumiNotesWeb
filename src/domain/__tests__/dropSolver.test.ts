import { describe, expect, it } from 'vitest';
import { solveDropQuests } from '../DropSolver';
import { getQuestType, itemMatchesDrop, type Quest } from '../Quest';

const makeQuest = (questId: number, areaId: number, drops: [number, number][]): Quest => ({
  questId,
  areaId,
  questName: `Q-${questId}`,
  stamina: 10,
  dailyLimit: 0,
  questType: getQuestType(areaId),
  dropGold: 1000,
  rewardImages: drops.map(([id]) => id),
  dropList: drops.map(([rewardId, odds]) => ({ rewardType: 4, rewardId, rewardNum: 1, odds })),
});

describe('Quest & DropSolver', () => {
  it('classifies quest types and matches 6-digit and 8-digit item IDs properly', () => {
    expect(getQuestType(11005)).toBe('normal');
    expect(getQuestType(12005)).toBe('hard');
    expect(getQuestType(13005)).toBe('veryHard');
    expect(getQuestType(19001)).toBe('other');

    // Classic 6-digit equipment <-> fragment
    expect(itemMatchesDrop(101234, 111234)).toBe(true);
    expect(itemMatchesDrop(101234, 111235)).toBe(false);

    // Newer 8-digit JP equipment <-> fragment
    expect(itemMatchesDrop(10123456, 11123456)).toBe(true);
    expect(itemMatchesDrop(10123456, 11123457)).toBe(false);
    expect(itemMatchesDrop(101234, 11123456)).toBe(false);
  });

  it('groups quests into AND / AND-OR / OR and sorts by totalOdds descending', () => {
    const qAll = makeQuest(1, 11001, [
      [113001, 36],
      [113002, 24],
      [113003, 24],
    ]);
    const qTwo = makeQuest(2, 11002, [
      [113001, 40],
      [113002, 30],
    ]);
    const qOneLow = makeQuest(3, 12001, [[113001, 20]]);
    const qOneHigh = makeQuest(4, 13001, [[113003, 60]]);

    const res = solveDropQuests([qOneLow, qTwo, qAll, qOneHigh], [103001, 103002, 103003]);
    expect(res.andQuests.map((e) => e.quest.questId)).toEqual([1]);
    expect(res.andQuests[0].totalOdds).toBe(84);
    expect(res.andOrQuests.map((e) => e.quest.questId)).toEqual([2]);
    expect(res.orQuests.map((e) => e.quest.questId)).toEqual([4, 3]);

    // Filter out veryHard
    const filtered = solveDropQuests(
      [qOneLow, qTwo, qAll, qOneHigh],
      [103001, 103002, 103003],
      new Set(['normal', 'hard']),
    );
    expect(filtered.orQuests.map((e) => e.quest.questId)).toEqual([3]);
  });
});
