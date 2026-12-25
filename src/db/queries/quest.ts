import { dbClient } from '../client';
import { getQuestType, type Quest, type QuestDropItem } from '../../domain/Quest';

function asNum(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function asStr(v: unknown, fallback = ''): string {
  return v === null || v === undefined ? fallback : String(v);
}

/**
 * Bulk-loads all Normal/Hard/VeryHard quests with drop lists in 3 fast SQL queries.
 */
export async function loadAllQuests(): Promise<Quest[]> {
  const tables = new Set(await dbClient.listTables());
  if (!tables.has('quest_data') || !tables.has('wave_group_data') || !tables.has('enemy_reward_data')) {
    return [];
  }

  const questRows = await dbClient.query(
    'SELECT * FROM quest_data WHERE quest_id < 13000000 ORDER BY daily_limit ASC, quest_id DESC',
  );
  if (questRows.length === 0) return [];

  // Collect only referenced wave_group_ids for fast lookup
  const waveIdSet = new Set<number>();
  for (const q of questRows) {
    for (let i = 1; i <= 3; i++) {
      const wid = asNum(q[`wave_group_id_${i}`]);
      if (wid > 0) waveIdSet.add(wid);
    }
  }

  const waveMap = new Map<number, { golds: number[]; rewardIds: number[] }>();
  if (waveIdSet.size > 0) {
    const waveRows = await dbClient.query(
      'SELECT * FROM wave_group_data WHERE wave_group_id < 130000000',
    );
    for (const w of waveRows) {
      const wid = asNum(w.wave_group_id);
      if (!waveIdSet.has(wid)) continue;
      const golds: number[] = [];
      const rewardIds: number[] = [];
      for (let i = 1; i <= 5; i++) {
        const g = asNum(w[`drop_gold_${i}`]);
        if (g > 0) golds.push(g);
        const rid = asNum(w[`drop_reward_id_${i}`]);
        if (rid > 0) rewardIds.push(rid);
      }
      const existing = waveMap.get(wid);
      if (existing) {
        existing.golds.push(...golds);
        existing.rewardIds.push(...rewardIds);
      } else {
        waveMap.set(wid, { golds, rewardIds });
      }
    }
  }

  const rewardMap = new Map<number, QuestDropItem[]>();
  const rewardRows = await dbClient.query('SELECT * FROM enemy_reward_data');
  for (const r of rewardRows) {
    const dropRewardId = asNum(r.drop_reward_id);
    const items: QuestDropItem[] = [];
    for (let i = 1; i <= 5; i++) {
      const rewardId = asNum(r[`reward_id_${i}`]);
      if (rewardId > 0) {
        items.push({
          rewardType: asNum(r[`reward_type_${i}`]),
          rewardId,
          rewardNum: asNum(r[`reward_num_${i}`], 1),
          odds: asNum(r[`odds_${i}`]),
        });
      }
    }
    rewardMap.set(dropRewardId, items);
  }

  const quests: Quest[] = [];
  for (const q of questRows) {
    const questId = asNum(q.quest_id);
    const areaId = asNum(q.area_id);
    const questType = getQuestType(areaId);
    if (questType === 'other') continue;

    const rewardImages: number[] = [];
    for (let i = 1; i <= 5; i++) {
      const img = asNum(q[`reward_image_${i}`]);
      if (img > 100000) rewardImages.push(img);
    }

    let dropGold = 0;
    const allRewards: QuestDropItem[] = [];
    for (let i = 1; i <= 3; i++) {
      const wid = asNum(q[`wave_group_id_${i}`]);
      const wave = waveMap.get(wid);
      if (!wave) continue;
      for (const g of wave.golds) dropGold += g;
      for (const rid of wave.rewardIds) {
        const list = rewardMap.get(rid);
        if (list) allRewards.push(...list);
      }
    }

    // Order rewardImages first, then remaining rewardType === 4 drops (matching Quest.kt)
    const dropList: QuestDropItem[] = [];
    const seenIds = new Set<number>();
    for (const imgId of rewardImages) {
      for (const item of allRewards) {
        if (item.rewardId === imgId) {
          dropList.push(item);
          seenIds.add(item.rewardId);
        }
      }
    }
    for (const item of allRewards) {
      if (item.rewardType === 4 && !seenIds.has(item.rewardId)) {
        dropList.push(item);
      }
    }

    quests.push({
      questId,
      areaId,
      questName: asStr(q.quest_name),
      stamina: asNum(q.stamina),
      dailyLimit: asNum(q.daily_limit),
      questType,
      dropList,
      dropGold,
      rewardImages,
    });
  }

  return quests;
}
