import { itemMatchesDrop, type Quest, type QuestType } from './Quest';

export interface SolvedQuestEntry {
  quest: Quest;
  matchedIds: number[];
  totalOdds: number;
}

export interface DropSolveResult {
  andQuests: SolvedQuestEntry[];
  andOrQuests: SolvedQuestEntry[];
  orQuests: SolvedQuestEntry[];
}

export function solveDropQuests(
  quests: Quest[],
  selectedItemIds: number[],
  allowedTypes?: Set<QuestType>,
): DropSolveResult {
  const uniqueIds = [...new Set(selectedItemIds)].filter((id) => id > 0);
  if (uniqueIds.length === 0) {
    return { andQuests: [], andOrQuests: [], orQuests: [] };
  }

  const andQuests: SolvedQuestEntry[] = [];
  const andOrQuests: SolvedQuestEntry[] = [];
  const orQuests: SolvedQuestEntry[] = [];

  for (const quest of quests) {
    if (allowedTypes && !allowedTypes.has(quest.questType)) continue;

    const matchedIds: number[] = [];
    let totalOdds = 0;

    for (const id of uniqueIds) {
      let matched = false;
      for (const drop of quest.dropList) {
        if (itemMatchesDrop(id, drop.rewardId)) {
          totalOdds += drop.odds;
          matched = true;
        }
      }
      if (matched) matchedIds.push(id);
    }

    if (matchedIds.length === 0) continue;

    const entry: SolvedQuestEntry = { quest, matchedIds, totalOdds };
    if (matchedIds.length === uniqueIds.length) {
      andQuests.push(entry);
    } else if (uniqueIds.length >= 3 && matchedIds.length >= 2) {
      andOrQuests.push(entry);
    } else {
      orQuests.push(entry);
    }
  }

  const byOdds = (a: SolvedQuestEntry, b: SolvedQuestEntry) =>
    b.totalOdds - a.totalOdds || b.quest.questId - a.quest.questId;

  andQuests.sort(byOdds);
  andOrQuests.sort(
    (a, b) =>
      b.matchedIds.length - a.matchedIds.length ||
      b.totalOdds - a.totalOdds ||
      b.quest.questId - a.quest.questId,
  );
  orQuests.sort(byOdds);

  return { andQuests, andOrQuests, orQuests };
}
