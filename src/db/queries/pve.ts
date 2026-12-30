import { dbClient } from '../client';
import { buildAttackPattern, type AttackPattern } from '../../domain/AttackPattern';
import {
  buildCalendarEvent,
  parsePcrDateTime,
  type CalendarEvent,
} from '../../domain/CalendarBuilder';
import {
  buildPartLabel,
  cleanEnemyComment,
  type Enemy,
  type EnemyPart,
  type EnemyResistEntry,
} from '../../domain/Enemy';
import { Property } from '../../domain/Property';
import type {
  AbyssBattleEntry,
  AbyssSeason,
  BattleEffectEntry,
  ClanBattleBossEntry,
  ClanBattlePeriod,
  ClanBattlePhase,
  ClanBattlePreviewBoss,
  DeepQuestArea,
  DeepQuestEntry,
  DungeonEntry,
  HatsuneBattleWaveRef,
  HatsuneEvent,
  LabyrinthQuestType,
  LabyrinthWaveEntry,
  SecretDungeonFloor,
  SecretDungeonSchedule,
  SpEventEntry,
} from '../../domain/PveModes';
import {
  SkillClass,
  buildSkill,
  type RawSkillActionRow,
  type RawSkillRow,
  type Skill,
} from '../../domain/Skill';

function asNum(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function asStr(v: unknown, fallback = ''): string {
  return v === null || v === undefined ? fallback : String(v);
}

function chunkArray<T>(arr: T[], size = 400): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

interface UnDebuffableDefSpec {
  slot: number;
  detail1: 1020 | 1040;
  v2: number;
  v3: number;
}

let cachedTables: Set<string> | null = null;
const cachedColumns = new Map<string, Set<string>>();
let cachedAilmentNames: Map<number, string> | null = null;
let cachedUnDebuffableSpecs: Map<number, UnDebuffableDefSpec[]> | null = null;

export function clearPveQueryCache(): void {
  cachedTables = null;
  cachedColumns.clear();
  cachedAilmentNames = null;
  cachedUnDebuffableSpecs = null;
}

async function getTables(): Promise<Set<string>> {
  if (cachedTables) return cachedTables;
  const list = await dbClient.listTables();
  cachedTables = new Set(list);
  return cachedTables;
}

async function getTableColumns(tableName: string): Promise<Set<string>> {
  const hit = cachedColumns.get(tableName);
  if (hit) return hit;
  const rows = await dbClient.query(`PRAGMA table_info(${tableName})`);
  const cols = new Set<string>();
  for (const r of rows) {
    if (r.name) cols.add(String(r.name));
  }
  cachedColumns.set(tableName, cols);
  return cols;
}

function buildRawSkillRow(row: Record<string, unknown>): RawSkillRow {
  const actionIds: { actionId: number; dependActionId: number }[] = [];
  for (let i = 1; i <= 20; i++) {
    const aKey = `action_${i}`;
    if (!(aKey in row)) break;
    const actionId = asNum(row[aKey]);
    const dependActionId = asNum(row[`depend_action_${i}`]);
    if (actionId > 0) {
      actionIds.push({ actionId, dependActionId });
    }
  }
  return {
    skill_id: asNum(row.skill_id),
    name: asStr(row.name),
    skill_type: asNum(row.skill_type),
    skill_area_width: asNum(row.skill_area_width),
    skill_cast_time: asNum(row.skill_cast_time),
    boss_ub_cool_time: asNum(row.boss_ub_cool_time),
    description: asStr(row.description),
    icon_type: asNum(row.icon_type),
    actionIds,
  };
}

function buildRawActionRow(row: Record<string, unknown>): RawSkillActionRow {
  return {
    action_id: asNum(row.action_id),
    class_id: asNum(row.class_id),
    action_type: asNum(row.action_type),
    action_detail_1: asNum(row.action_detail_1),
    action_detail_2: asNum(row.action_detail_2),
    action_detail_3: asNum(row.action_detail_3),
    action_value_1: asNum(row.action_value_1),
    action_value_2: asNum(row.action_value_2),
    action_value_3: asNum(row.action_value_3),
    action_value_4: asNum(row.action_value_4),
    action_value_5: asNum(row.action_value_5),
    action_value_6: asNum(row.action_value_6),
    action_value_7: asNum(row.action_value_7),
    target_assignment: asNum(row.target_assignment),
    target_area: asNum(row.target_area),
    target_range: asNum(row.target_range),
    target_type: asNum(row.target_type),
    target_number: asNum(row.target_number),
    target_count: asNum(row.target_count),
  };
}

const ENEMY_SKILL_SLOTS: { idCol: string; lvCol: string | null; sc: SkillClass }[] = [
  { idCol: 'union_burst', lvCol: 'union_burst_level', sc: SkillClass.UB },
  { idCol: 'union_burst_evolution', lvCol: null, sc: SkillClass.UB_EVO },
  { idCol: 'main_skill_1', lvCol: 'main_skill_lv_1', sc: SkillClass.MAIN1 },
  { idCol: 'main_skill_evolution_1', lvCol: null, sc: SkillClass.MAIN1_EVO },
  { idCol: 'main_skill_2', lvCol: 'main_skill_lv_2', sc: SkillClass.MAIN2 },
  { idCol: 'main_skill_evolution_2', lvCol: null, sc: SkillClass.MAIN2_EVO },
  { idCol: 'main_skill_3', lvCol: 'main_skill_lv_3', sc: SkillClass.MAIN3 },
  { idCol: 'main_skill_4', lvCol: 'main_skill_lv_4', sc: SkillClass.MAIN4 },
  { idCol: 'main_skill_5', lvCol: 'main_skill_lv_5', sc: SkillClass.MAIN5 },
  { idCol: 'main_skill_6', lvCol: 'main_skill_lv_6', sc: SkillClass.MAIN6 },
  { idCol: 'main_skill_7', lvCol: 'main_skill_lv_7', sc: SkillClass.MAIN7 },
  { idCol: 'main_skill_8', lvCol: 'main_skill_lv_8', sc: SkillClass.MAIN8 },
  { idCol: 'main_skill_9', lvCol: 'main_skill_lv_9', sc: SkillClass.MAIN9 },
  { idCol: 'main_skill_10', lvCol: 'main_skill_lv_10', sc: SkillClass.MAIN10 },
  { idCol: 'sp_skill_1', lvCol: null, sc: SkillClass.SP1 },
  { idCol: 'sp_skill_2', lvCol: null, sc: SkillClass.SP2 },
  { idCol: 'sp_skill_3', lvCol: null, sc: SkillClass.SP3 },
  { idCol: 'sp_skill_4', lvCol: null, sc: SkillClass.SP4 },
  { idCol: 'sp_skill_5', lvCol: null, sc: SkillClass.SP5 },
  { idCol: 'ex_skill_1', lvCol: 'ex_skill_lv_1', sc: SkillClass.EX1 },
  { idCol: 'ex_skill_evolution_1', lvCol: null, sc: SkillClass.EX1_EVO },
  { idCol: 'ex_skill_2', lvCol: 'ex_skill_lv_2', sc: SkillClass.EX2 },
  { idCol: 'ex_skill_evolution_2', lvCol: null, sc: SkillClass.EX2_EVO },
  { idCol: 'ex_skill_3', lvCol: 'ex_skill_lv_3', sc: SkillClass.EX3 },
  { idCol: 'ex_skill_evolution_3', lvCol: null, sc: SkillClass.EX3_EVO },
  { idCol: 'ex_skill_4', lvCol: 'ex_skill_lv_4', sc: SkillClass.EX4 },
  { idCol: 'ex_skill_evolution_4', lvCol: null, sc: SkillClass.EX4_EVO },
  { idCol: 'ex_skill_5', lvCol: 'ex_skill_lv_5', sc: SkillClass.EX5 },
  { idCol: 'ex_skill_evolution_5', lvCol: null, sc: SkillClass.EX5_EVO },
];

async function loadAilmentNameMap(tables: Set<string>): Promise<Map<number, string>> {
  if (cachedAilmentNames) return cachedAilmentNames;
  const map = new Map<number, string>();
  if (!tables.has('ailment_data')) {
    cachedAilmentNames = map;
    return map;
  }
  const cols = await getTableColumns('ailment_data');
  // JP Ninon uses 'unknown_3' instead of 'ailment_name'
  const labelCol = cols.has('ailment_name')
    ? 'ailment_name'
    : cols.has('unknown_3')
      ? 'unknown_3'
      : null;
  const sql = labelCol
    ? `SELECT ailment_id, ${labelCol} AS label FROM ailment_data`
    : 'SELECT ailment_id FROM ailment_data';
  const rows = await dbClient.query(sql);
  for (const r of rows) {
    const id = asNum(r.ailment_id);
    if (id <= 0) continue;
    const label = asStr(r.label).trim();
    map.set(id, label || `Ailment #${id}`);
  }
  cachedAilmentNames = map;
  return map;
}

async function loadResistMap(
  tables: Set<string>,
  resistIds: number[],
): Promise<Map<number, EnemyResistEntry[]>> {
  const result = new Map<number, EnemyResistEntry[]>();
  const uniqueIds = [...new Set(resistIds.filter((id) => id > 0))];
  if (uniqueIds.length === 0 || !tables.has('resist_data')) return result;

  const ailmentNames = await loadAilmentNameMap(tables);
  for (const chunk of chunkArray(uniqueIds, 400)) {
    const rows = await dbClient.query(
      `SELECT * FROM resist_data WHERE resist_status_id IN (${chunk.join(',')})`,
    );
    for (const r of rows) {
      const resistId = asNum(r.resist_status_id);
      const entries: EnemyResistEntry[] = [];
      for (const key of Object.keys(r)) {
        const m = /^ailment_(\d+)$/.exec(key);
        if (!m) continue;
        const ailmentId = Number(m[1]);
        const value = asNum(r[key]);
        const name = ailmentNames.get(ailmentId) ?? `Ailment #${ailmentId}`;
        entries.push({ ailmentId, name, value });
      }
      entries.sort((a, b) => a.ailmentId - b.ailmentId);
      result.set(resistId, entries);
    }
  }
  return result;
}

async function fetchEnemyParamRows(
  tables: Set<string>,
  enemyIds: number[],
): Promise<Map<number, Record<string, unknown>>> {
  const map = new Map<number, Record<string, unknown>>();
  const uniqueIds = [...new Set(enemyIds.filter((id) => id > 0))];
  if (uniqueIds.length === 0) return map;

  const paramTables = [
    'enemy_parameter',
    'sre_enemy_parameter',
    'talent_quest_enemy_parameter',
    'abyss_enemy_parameter',
    'labyrinth_enemy_parameter',
  ];

  for (const tbl of paramTables) {
    if (!tables.has(tbl)) continue;
    const missing = uniqueIds.filter((id) => !map.has(id));
    if (missing.length === 0) break;
    for (const chunk of chunkArray(missing, 400)) {
      const rows = await dbClient.query(
        `SELECT * FROM ${tbl} WHERE enemy_id IN (${chunk.join(',')})`,
      );
      for (const r of rows) {
        map.set(asNum(r.enemy_id), r);
      }
    }
  }

  return map;
}

async function loadTalentWeaknessMap(
  tables: Set<string>,
  enemyIds: number[],
): Promise<Map<number, [number, number, number, number, number]>> {
  const out = new Map<number, [number, number, number, number, number]>();
  const uniqueIds = [...new Set(enemyIds.filter((id) => id > 0))];
  if (
    uniqueIds.length === 0 ||
    !tables.has('enemy_talent_weakness') ||
    !tables.has('talent_weakness')
  ) {
    return out;
  }

  for (const chunk of chunkArray(uniqueIds, 400)) {
    const rows = await dbClient.query(
      `SELECT etw.enemy_id, tw.talent_1, tw.talent_2, tw.talent_3, tw.talent_4, tw.talent_5
       FROM enemy_talent_weakness etw
       JOIN talent_weakness tw ON etw.resist_id = tw.resist_id
       WHERE etw.enemy_id IN (${chunk.join(',')})`,
    );
    for (const r of rows) {
      out.set(asNum(r.enemy_id), [
        asNum(r.talent_1, 100),
        asNum(r.talent_2, 100),
        asNum(r.talent_3, 100),
        asNum(r.talent_4, 100),
        asNum(r.talent_5, 100),
      ]);
    }
  }
  return out;
}

async function loadUnDebuffableSkillSpecs(
  tables: Set<string>,
): Promise<Map<number, UnDebuffableDefSpec[]>> {
  if (cachedUnDebuffableSpecs) return cachedUnDebuffableSpecs;
  const specMap = new Map<number, UnDebuffableDefSpec[]>();
  if (!tables.has('skill_action') || !tables.has('skill_data') || !tables.has('unit_skill_data')) {
    cachedUnDebuffableSpecs = specMap;
    return specMap;
  }

  const actionRows = await dbClient.query(
    `SELECT action_id, action_detail_1, action_value_2, action_value_3
     FROM skill_action
     WHERE action_type = 10 AND action_detail_1 IN (1020, 1040)`,
  );
  if (actionRows.length === 0) {
    cachedUnDebuffableSpecs = specMap;
    return specMap;
  }

  const actionInfo = new Map<number, { detail1: 1020 | 1040; v2: number; v3: number }>();
  for (const r of actionRows) {
    const d1 = asNum(r.action_detail_1);
    if (d1 !== 1020 && d1 !== 1040) continue;
    actionInfo.set(asNum(r.action_id), {
      detail1: d1,
      v2: asNum(r.action_value_2),
      v3: asNum(r.action_value_3),
    });
  }

  const actionIdCsv = [...actionInfo.keys()].join(',');
  const skillCols = await getTableColumns('skill_data');
  const maxActSlot = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((i) => skillCols.has(`action_${i}`));
  if (maxActSlot.length === 0) {
    cachedUnDebuffableSpecs = specMap;
    return specMap;
  }

  const actWhere = maxActSlot.map((i) => `action_${i} IN (${actionIdCsv})`).join(' OR ');
  const actSelect = maxActSlot.map((i) => `action_${i}`).join(', ');
  const skillRows = await dbClient.query(
    `SELECT skill_id, ${actSelect} FROM skill_data WHERE ${actWhere}`,
  );
  const skillToSpecs = new Map<number, { detail1: 1020 | 1040; v2: number; v3: number }[]>();
  for (const r of skillRows) {
    const sid = asNum(r.skill_id);
    const list: { detail1: 1020 | 1040; v2: number; v3: number }[] = [];
    for (const i of maxActSlot) {
      const info = actionInfo.get(asNum(r[`action_${i}`]));
      if (info) list.push(info);
    }
    if (list.length > 0) skillToSpecs.set(sid, list);
  }
  if (skillToSpecs.size === 0) {
    cachedUnDebuffableSpecs = specMap;
    return specMap;
  }

  const skillIdCsv = [...skillToSpecs.keys()].join(',');
  const unitSkillCols = await getTableColumns('unit_skill_data');
  const mainSlots = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((i) =>
    unitSkillCols.has(`main_skill_${i}`),
  );
  if (mainSlots.length > 0) {
    const msSelect = mainSlots.map((i) => `main_skill_${i}`).join(', ');
    const msWhere = mainSlots.map((i) => `main_skill_${i} IN (${skillIdCsv})`).join(' OR ');
    const unitSkillRows = await dbClient.query(
      `SELECT unit_id, ${msSelect} FROM unit_skill_data WHERE ${msWhere}`,
    );
    for (const r of unitSkillRows) {
      const uid = asNum(r.unit_id);
      const specs: UnDebuffableDefSpec[] = specMap.get(uid) ?? [];
      for (const slot of mainSlots) {
        const sList = skillToSpecs.get(asNum(r[`main_skill_${slot}`]));
        if (!sList) continue;
        for (const item of sList) {
          specs.push({ slot, detail1: item.detail1, v2: item.v2, v3: item.v3 });
        }
      }
      if (specs.length > 0) specMap.set(uid, specs);
    }
  }

  cachedUnDebuffableSpecs = specMap;
  return specMap;
}

async function loadUnDebuffableDefMap(
  tables: Set<string>,
  enemyIds: number[],
): Promise<Map<number, { pDef: number; mDef: number }>> {
  const out = new Map<number, { pDef: number; mDef: number }>();
  const uniqueIds = [...new Set(enemyIds.filter((id) => id > 0))];
  if (uniqueIds.length === 0 || !tables.has('extra_effect_data')) return out;

  const targetToEnemies = new Map<number, Set<number>>();
  const addTarget = (targetVal: number, enemyId: number) => {
    if (targetVal <= 0) return;
    const set = targetToEnemies.get(targetVal) ?? new Set<number>();
    set.add(enemyId);
    targetToEnemies.set(targetVal, set);
  };

  // Clan Battle (content_type = 9) keys extra_effect_data.target_value_1 by enemy_id
  for (const eid of uniqueIds) {
    addTarget(eid, eid);
  }

  // Deep Quest (43), Abyss Raid (46/47), Secret Dungeon / Dungeon Pattern (2), etc. key by wave_group_id
  const waveTables = [
    'wave_group_data',
    'talent_quest_wave_group_data',
    'abyss_wave_group_data',
    'labyrinth_wave_group_data',
  ];
  for (const tbl of waveTables) {
    if (!tables.has(tbl)) continue;
    for (const chunk of chunkArray(uniqueIds, 200)) {
      const csv = chunk.join(',');
      const rows = await dbClient.query(
        `SELECT wave_group_id, enemy_id_1, enemy_id_2, enemy_id_3, enemy_id_4, enemy_id_5
         FROM ${tbl}
         WHERE enemy_id_1 IN (${csv}) OR enemy_id_2 IN (${csv}) OR enemy_id_3 IN (${csv}) OR enemy_id_4 IN (${csv}) OR enemy_id_5 IN (${csv})`,
      );
      const idSet = new Set(chunk);
      for (const r of rows) {
        const wid = asNum(r.wave_group_id);
        for (let i = 1; i <= 5; i++) {
          const eid = asNum(r[`enemy_id_${i}`]);
          if (idSet.has(eid)) addTarget(wid, eid);
        }
      }
    }
  }

  const allTargets = [...targetToEnemies.keys()];
  const enemyToDummies = new Map<number, Set<number>>();
  const allDummyIds = new Set<number>();

  for (const chunk of chunkArray(allTargets, 400)) {
    const rows = await dbClient.query(
      `SELECT target_value_1, enemy_id_1, enemy_id_2, enemy_id_3, enemy_id_4, enemy_id_5
       FROM extra_effect_data
       WHERE target_value_1 IN (${chunk.join(',')})`,
    );
    for (const r of rows) {
      const tv1 = asNum(r.target_value_1);
      const linkedEnemies = targetToEnemies.get(tv1);
      if (!linkedEnemies) continue;
      for (let i = 1; i <= 5; i++) {
        const did = asNum(r[`enemy_id_${i}`]);
        if (did <= 0) continue;
        allDummyIds.add(did);
        for (const eid of linkedEnemies) {
          const dSet = enemyToDummies.get(eid) ?? new Set<number>();
          dSet.add(did);
          enemyToDummies.set(eid, dSet);
        }
      }
    }
  }

  if (allDummyIds.size === 0) return out;

  const [specMap, dummyParams] = await Promise.all([
    loadUnDebuffableSkillSpecs(tables),
    fetchEnemyParamRows(tables, [...allDummyIds]),
  ]);

  for (const [eid, dummySet] of enemyToDummies.entries()) {
    let pDef = 0;
    let mDef = 0;
    for (const did of dummySet) {
      const dRow = dummyParams.get(did);
      if (!dRow) continue;
      const specs = specMap.get(asNum(dRow.unit_id));
      if (!specs) continue;
      for (const sp of specs) {
        const lv = asNum(dRow[`main_skill_lv_${sp.slot}`]);
        if (lv <= 0) continue;
        const val = Math.round(sp.v2 + sp.v3 * lv);
        if (val <= 0) continue;
        if (sp.detail1 === 1020) pDef += val;
        else if (sp.detail1 === 1040) mDef += val;
      }
    }
    if (pDef > 0 || mDef > 0) {
      out.set(eid, { pDef, mDef });
    }
  }

  return out;
}

/**
 * Loads full Enemy objects including 64-bit safe HP, multi-target child parts
 * from enemy_m_parts, attack patterns, enemy skills (with 90 ActionParameter engine),
 * and dynamically mapped ailment resistances (1..100).
 */
export async function loadEnemiesByIds(enemyIds: number[]): Promise<Map<number, Enemy>> {
  const uniqueIds = [...new Set(enemyIds.filter((id) => id > 0))];
  const out = new Map<number, Enemy>();
  if (uniqueIds.length === 0) return out;

  const tables = await getTables();
  if (!tables.has('enemy_parameter')) return out;

  // 1. Fetch parent enemy parameter rows
  const paramMap = await fetchEnemyParamRows(tables, uniqueIds);

  // 2. Fetch enemy_m_parts for multi-target bosses and batch-load child rows
  const partsIdMap = new Map<number, number[]>();
  const childIdSet = new Set<number>();
  if (tables.has('enemy_m_parts')) {
    for (const chunk of chunkArray(uniqueIds, 400)) {
      const rows = await dbClient.query(
        `SELECT * FROM enemy_m_parts WHERE enemy_id IN (${chunk.join(',')})`,
      );
      for (const r of rows) {
        const parentId = asNum(r.enemy_id);
        const kids: number[] = [];
        for (let i = 1; i <= 5; i++) {
          const cid = asNum(r[`child_enemy_parameter_${i}`]);
          if (cid > 0) {
            kids.push(cid);
            if (!paramMap.has(cid)) childIdSet.add(cid);
          }
        }
        if (kids.length > 0) partsIdMap.set(parentId, kids);
      }
    }
  }

  if (childIdSet.size > 0) {
    const childParams = await fetchEnemyParamRows(tables, [...childIdSet]);
    for (const [k, v] of childParams.entries()) {
      paramMap.set(k, v);
    }
  }

  // 3. Collect all unit_ids & resist_status_ids
  const unitIdSet = new Set<number>();
  const resistIdSet = new Set<number>();
  for (const row of paramMap.values()) {
    const uid = asNum(row.unit_id);
    if (uid > 0) unitIdSet.add(uid);
    const rid = asNum(row.resist_status_id);
    if (rid > 0) resistIdSet.add(rid);
  }
  const unitIds = [...unitIdSet];

  // 4. Fetch unit_enemy_data, unit_skill_data, unit_attack_pattern
  const unitEnemyMap = new Map<number, Record<string, unknown>>();
  const unitSkillMap = new Map<number, Record<string, unknown>>();
  const unitPatternMap = new Map<number, Record<string, unknown>[]>();

  if (tables.has('unit_enemy_data')) {
    for (const chunk of chunkArray(unitIds, 400)) {
      const rows = await dbClient.query(
        `SELECT * FROM unit_enemy_data WHERE unit_id IN (${chunk.join(',')})`,
      );
      for (const r of rows) unitEnemyMap.set(asNum(r.unit_id), r);
    }
  }

  if (tables.has('unit_skill_data')) {
    for (const chunk of chunkArray(unitIds, 400)) {
      const rows = await dbClient.query(
        `SELECT * FROM unit_skill_data WHERE unit_id IN (${chunk.join(',')})`,
      );
      for (const r of rows) unitSkillMap.set(asNum(r.unit_id), r);
    }
  }

  if (tables.has('unit_attack_pattern')) {
    for (const chunk of chunkArray(unitIds, 400)) {
      const rows = await dbClient.query(
        `SELECT * FROM unit_attack_pattern WHERE unit_id IN (${chunk.join(',')}) ORDER BY pattern_id ASC`,
      );
      for (const r of rows) {
        const uid = asNum(r.unit_id);
        const list = unitPatternMap.get(uid) ?? [];
        list.push(r);
        unitPatternMap.set(uid, list);
      }
    }
  }

  // 5. Collect referenced skill IDs and fetch skill_data + skill_action
  const skillIdSet = new Set<number>();
  for (const sRow of unitSkillMap.values()) {
    for (const slot of ENEMY_SKILL_SLOTS) {
      const sid = asNum(sRow[slot.idCol]);
      if (sid > 0) skillIdSet.add(sid);
    }
  }

  const rawSkillMap = new Map<number, RawSkillRow>();
  const actionIdSet = new Set<number>();
  if (skillIdSet.size > 0 && tables.has('skill_data')) {
    for (const chunk of chunkArray([...skillIdSet], 400)) {
      const rows = await dbClient.query(
        `SELECT * FROM skill_data WHERE skill_id IN (${chunk.join(',')})`,
      );
      for (const r of rows) {
        const raw = buildRawSkillRow(r);
        rawSkillMap.set(raw.skill_id, raw);
        for (const ref of raw.actionIds) {
          if (ref.actionId > 0) actionIdSet.add(ref.actionId);
        }
      }
    }
  }

  const rawActionMap = new Map<number, RawSkillActionRow>();
  if (actionIdSet.size > 0 && tables.has('skill_action')) {
    for (const chunk of chunkArray([...actionIdSet], 400)) {
      const rows = await dbClient.query(
        `SELECT * FROM skill_action WHERE action_id IN (${chunk.join(',')})`,
      );
      for (const r of rows) {
        const act = buildRawActionRow(r);
        rawActionMap.set(act.action_id, act);
      }
    }
  }

  // 6. Fetch ailment resistances, elemental weaknesses & un-debuffable DEF
  const allParamIds = [...paramMap.keys()];
  const [resistMap, weaknessMap, unDebuffableMap] = await Promise.all([
    loadResistMap(tables, [...resistIdSet]),
    loadTalentWeaknessMap(tables, allParamIds),
    loadUnDebuffableDefMap(tables, allParamIds),
  ]);

  // 7. Build Enemy objects (with memoization so parent links to built parts)
  const built = new Map<number, Enemy>();
  const buildOne = (enemyId: number, visiting = new Set<number>()): Enemy | null => {
    const existing = built.get(enemyId);
    if (existing) return existing;
    if (visiting.has(enemyId)) return null;
    const row = paramMap.get(enemyId);
    if (!row) return null;

    visiting.add(enemyId);
    const unitId = asNum(row.unit_id);
    const unitRow = unitEnemyMap.get(unitId);
    const skillRow = unitSkillMap.get(unitId);
    const level = asNum(row.level, 1);
    const atkType = asNum(unitRow?.atk_type, 1);
    const prefabId = asNum(unitRow?.prefab_id, unitId);
    const resistStatusId = asNum(row.resist_status_id);

    // Property.fromRawRow uses Number(...) -> full float64 precision (no 32-bit HP overflow!)
    const property = Property.fromRawRow(row);
    const virtualHp = asNum(row.virtual_hp, 0);

    const skills: Skill[] = [];
    const summonEnemyIdSet = new Set<number>();
    if (skillRow) {
      for (const slot of ENEMY_SKILL_SLOTS) {
        const sid = asNum(skillRow[slot.idCol]);
        if (sid <= 0) continue;
        const explicitLv = slot.lvCol ? asNum(row[slot.lvCol]) : 0;
        const skillLv = explicitLv > 0 ? explicitLv : Math.max(1, level);
        const skill = buildSkill(sid, slot.sc, rawSkillMap, rawActionMap, skillLv);
        if (skill) {
          skills.push(skill);
          for (const mid of skill.summonMinionIds) {
            if (mid > 0) summonEnemyIdSet.add(mid);
          }
        }
      }
    }

    const attackPatterns: AttackPattern[] = [];
    const patternRows = unitPatternMap.get(unitId) ?? [];
    for (const pRow of patternRows) {
      const rawPatterns: number[] = [];
      for (let i = 1; i <= 20; i++) {
        rawPatterns.push(asNum(pRow[`atk_pattern_${i}`]));
      }
      attackPatterns.push(
        buildAttackPattern(
          asNum(pRow.pattern_id),
          unitId,
          asNum(pRow.loop_start),
          asNum(pRow.loop_end),
          rawPatterns,
          skills,
          atkType,
        ),
      );
    }

    const name = asStr(row.name) || asStr(unitRow?.unit_name) || `Enemy #${enemyId}`;
    const childIds = partsIdMap.get(enemyId) ?? [];
    const parts: EnemyPart[] = [];
    childIds.forEach((cid, idx) => {
      const child = buildOne(cid, visiting);
      if (child) {
        parts.push({
          partIndex: idx + 1,
          label: buildPartLabel(name, child.name, idx + 1),
          enemy: child,
        });
      }
    });

    const enemy: Enemy = {
      enemyId,
      unitId,
      name,
      comment: cleanEnemyComment(asStr(unitRow?.comment)),
      level,
      prefabId,
      atkType,
      searchAreaWidth: asNum(unitRow?.search_area_width),
      normalAtkCastTime: asNum(unitRow?.normal_atk_cast_time),
      resistStatusId,
      virtualHp,
      property,
      isMultiTarget: parts.length > 0,
      parts,
      attackPatterns,
      skills,
      resistList: resistStatusId > 0 ? (resistMap.get(resistStatusId) ?? []) : [],
      talentWeakness: weaknessMap.get(enemyId) ?? null,
      unDebuffableDef: unDebuffableMap.get(enemyId)?.pDef ?? 0,
      unDebuffableMagicDef: unDebuffableMap.get(enemyId)?.mDef ?? 0,
      summonEnemyIds: [...summonEnemyIdSet],
    };

    built.set(enemyId, enemy);
    visiting.delete(enemyId);
    return enemy;
  };

  for (const id of uniqueIds) {
    const e = buildOne(id);
    if (e) out.set(id, e);
  }
  return out;
}

async function fetchWaveGroupMap(
  waveGroupIds: number[],
): Promise<Map<number, number[]>> {
  const map = new Map<number, number[]>();
  const uniqueIds = [...new Set(waveGroupIds.filter((id) => id > 0))];
  if (uniqueIds.length === 0) return map;

  const tables = await getTables();
  if (!tables.has('wave_group_data')) return map;

  for (const chunk of chunkArray(uniqueIds, 400)) {
    const rows = await dbClient.query(
      `SELECT wave_group_id, enemy_id_1, enemy_id_2, enemy_id_3, enemy_id_4, enemy_id_5 FROM wave_group_data WHERE wave_group_id IN (${chunk.join(',')})`,
    );
    for (const r of rows) {
      const wid = asNum(r.wave_group_id);
      const ids: number[] = [];
      for (let i = 1; i <= 5; i++) {
        const eid = asNum(r[`enemy_id_${i}`]);
        if (eid > 0) ids.push(eid);
      }
      map.set(wid, ids);
    }
  }
  return map;
}

export async function loadClanBattlePeriods(limit: boolean): Promise<ClanBattlePeriod[]> {
  const tables = await getTables();
  if (!tables.has('clan_battle_period')) return [];

  const hasMap2 = tables.has('clan_battle_2_map_data');
  const hasMap1 = tables.has('clan_battle_map_data');
  if (!hasMap2 && !hasMap1) return [];

  const mapTable = hasMap2 ? 'clan_battle_2_map_data' : 'clan_battle_map_data';
  const rows = await dbClient.query(
    `SELECT * FROM clan_battle_period
     WHERE clan_battle_id IN (SELECT DISTINCT clan_battle_id FROM ${mapTable})
     ORDER BY clan_battle_id DESC
     ${limit ? 'LIMIT 13' : ''}`,
  );
  if (rows.length === 0) return [];

  const cbIds = rows.map((r) => asNum(r.clan_battle_id)).filter((id) => id > 0);
  const phaseCountMap = new Map<number, number>();
  const previewWaveIdsMap = new Map<number, number[]>();

  if (hasMap2) {
    const phaseRows = await dbClient.query(
      `SELECT clan_battle_id, phase, wave_group_id_1, wave_group_id_2, wave_group_id_3, wave_group_id_4, wave_group_id_5
       FROM clan_battle_2_map_data
       WHERE clan_battle_id IN (${cbIds.join(',')})
       ORDER BY clan_battle_id DESC, phase DESC`,
    );
    const seenPhases = new Map<number, Set<number>>();
    for (const r of phaseRows) {
      const cbid = asNum(r.clan_battle_id);
      const ph = asNum(r.phase);
      const set = seenPhases.get(cbid) ?? new Set<number>();
      set.add(ph);
      seenPhases.set(cbid, set);
      if (!previewWaveIdsMap.has(cbid)) {
        previewWaveIdsMap.set(
          cbid,
          [1, 2, 3, 4, 5].map((i) => asNum(r[`wave_group_id_${i}`])).filter((w) => w > 0),
        );
      }
    }
    for (const [cbid, set] of seenPhases.entries()) {
      phaseCountMap.set(cbid, set.size);
    }
  }

  // Batch-resolve preview boss icons (lightweight query without loading skills)
  const allPreviewWaveIds = [...previewWaveIdsMap.values()].flat();
  const waveMap = await fetchWaveGroupMap(allPreviewWaveIds);
  const firstEnemyIds: number[] = [];
  for (const wids of previewWaveIdsMap.values()) {
    for (const wid of wids) {
      const eids = waveMap.get(wid);
      if (eids && eids[0]) firstEnemyIds.push(eids[0]);
    }
  }

  const enemyPreviewMap = new Map<number, ClanBattlePreviewBoss>();
  const uniqueFirstIds = [...new Set(firstEnemyIds)];
  if (uniqueFirstIds.length > 0 && tables.has('enemy_parameter')) {
    const hasUnitEnemy = tables.has('unit_enemy_data');
    for (const chunk of chunkArray(uniqueFirstIds, 400)) {
      const sql = hasUnitEnemy
        ? `SELECT e.enemy_id, e.unit_id, e.name, u.prefab_id
           FROM enemy_parameter e
           LEFT JOIN unit_enemy_data u ON e.unit_id = u.unit_id
           WHERE e.enemy_id IN (${chunk.join(',')})`
        : `SELECT enemy_id, unit_id, name, unit_id AS prefab_id
           FROM enemy_parameter
           WHERE enemy_id IN (${chunk.join(',')})`;
      const eRows = await dbClient.query(sql);
      for (const r of eRows) {
        const eid = asNum(r.enemy_id);
        enemyPreviewMap.set(eid, {
          enemyId: eid,
          name: asStr(r.name),
          prefabId: asNum(r.prefab_id, asNum(r.unit_id)),
        });
      }
    }
  }

  return rows.map((r) => {
    const cbid = asNum(r.clan_battle_id);
    const startTimeStr = asStr(r.start_time);
    const endTimeStr = asStr(r.end_time);
    const wids = previewWaveIdsMap.get(cbid) ?? [];
    const previewBosses: ClanBattlePreviewBoss[] = [];
    for (const wid of wids) {
      const eid = waveMap.get(wid)?.[0];
      const info = eid ? enemyPreviewMap.get(eid) : undefined;
      if (info) previewBosses.push(info);
    }
    return {
      clanBattleId: cbid,
      startTimeStr,
      endTimeStr,
      startTime: parsePcrDateTime(startTimeStr),
      endTime: parsePcrDateTime(endTimeStr),
      previewBosses,
      phaseCount: phaseCountMap.get(cbid) ?? 0,
    };
  });
}

export async function loadClanBattlePhases(clanBattleId: number): Promise<ClanBattlePhase[]> {
  const tables = await getTables();
  if (tables.has('clan_battle_2_map_data')) {
    const rows = await dbClient.query(
      `SELECT * FROM clan_battle_2_map_data WHERE clan_battle_id = ${clanBattleId} ORDER BY phase DESC, lap_num_from ASC`,
    );
    if (rows.length === 0) return [];

    // Merge duplicate rows with identical (phase, wave_group_id_1..5)
    interface RawPhaseMerged {
      phase: number;
      lapFrom: number;
      lapTo: number;
      waveIds: number[];
      coeffs: number[];
    }
    const mergedMap = new Map<string, RawPhaseMerged>();
    for (const r of rows) {
      const phase = asNum(r.phase);
      const lapFrom = asNum(r.lap_num_from);
      const lapTo = asNum(r.lap_num_to);
      const waveIds = [1, 2, 3, 4, 5].map((i) => asNum(r[`wave_group_id_${i}`]));
      const coeffs = [1, 2, 3, 4, 5].map((i) => asNum(r[`score_coefficient_${i}`], 1));
      const key = `${phase}:${waveIds.join(',')}`;
      const existing = mergedMap.get(key);
      if (existing) {
        if (lapFrom > 0 && (existing.lapFrom <= 0 || lapFrom < existing.lapFrom)) {
          existing.lapFrom = lapFrom;
        }
        if (lapTo === -1 || existing.lapTo === -1) {
          existing.lapTo = -1;
        } else if (lapTo > existing.lapTo) {
          existing.lapTo = lapTo;
        }
      } else {
        mergedMap.set(key, { phase, lapFrom, lapTo, waveIds, coeffs });
      }
    }

    const mergedList = [...mergedMap.values()].sort((a, b) => b.phase - a.phase);
    const allWaveIds = mergedList.flatMap((m) => m.waveIds).filter((w) => w > 0);
    const waveMap = await fetchWaveGroupMap(allWaveIds);
    const allEnemyIds = [...waveMap.values()].flat();
    const enemyMap = await loadEnemiesByIds(allEnemyIds);

    return mergedList.map((m) => {
      const bosses: ClanBattleBossEntry[] = [];
      m.waveIds.forEach((wid, idx) => {
        if (wid <= 0) return;
        const eids = waveMap.get(wid) ?? [];
        const allWaveEnemies = eids
          .map((id) => enemyMap.get(id))
          .filter((e): e is Enemy => Boolean(e));
        if (allWaveEnemies.length === 0) return;
        bosses.push({
          order: idx + 1,
          waveGroupId: wid,
          scoreCoefficient: m.coeffs[idx] ?? 1,
          enemy: allWaveEnemies[0],
          allWaveEnemies,
        });
      });
      return {
        clanBattleId,
        phase: m.phase,
        lapFrom: m.lapFrom,
        lapTo: m.lapTo,
        bosses,
      };
    });
  }

  // Legacy CN fallback: clan_battle_map_data + clan_battle_boss_group
  if (tables.has('clan_battle_map_data') && tables.has('clan_battle_boss_group')) {
    const rows = await dbClient.query(
      `SELECT a.lap_num_from, a.lap_num_to,
              b1.wave_group_id AS wave_group_id_1, b2.wave_group_id AS wave_group_id_2,
              b3.wave_group_id AS wave_group_id_3, b4.wave_group_id AS wave_group_id_4,
              b5.wave_group_id AS wave_group_id_5
       FROM clan_battle_map_data a
       LEFT JOIN clan_battle_boss_group b1 ON a.clan_battle_boss_group_id = b1.clan_battle_boss_group_id AND b1.order_num = 1
       LEFT JOIN clan_battle_boss_group b2 ON a.clan_battle_boss_group_id = b2.clan_battle_boss_group_id AND b2.order_num = 2
       LEFT JOIN clan_battle_boss_group b3 ON a.clan_battle_boss_group_id = b3.clan_battle_boss_group_id AND b3.order_num = 3
       LEFT JOIN clan_battle_boss_group b4 ON a.clan_battle_boss_group_id = b4.clan_battle_boss_group_id AND b4.order_num = 4
       LEFT JOIN clan_battle_boss_group b5 ON a.clan_battle_boss_group_id = b5.clan_battle_boss_group_id AND b5.order_num = 5
       WHERE a.clan_battle_id = ${clanBattleId}
       ORDER BY a.lap_num_from DESC`,
    );
    const waveIds = rows.flatMap((r) => [1, 2, 3, 4, 5].map((i) => asNum(r[`wave_group_id_${i}`])));
    const waveMap = await fetchWaveGroupMap(waveIds);
    const enemyMap = await loadEnemiesByIds([...waveMap.values()].flat());
    return rows.map((r, i) => {
      const bosses: ClanBattleBossEntry[] = [];
      for (let slot = 1; slot <= 5; slot++) {
        const wid = asNum(r[`wave_group_id_${slot}`]);
        const eids = waveMap.get(wid) ?? [];
        const list = eids.map((id) => enemyMap.get(id)).filter((e): e is Enemy => Boolean(e));
        if (list.length > 0) {
          bosses.push({
            order: slot,
            waveGroupId: wid,
            scoreCoefficient: 1,
            enemy: list[0],
            allWaveEnemies: list,
          });
        }
      }
      return {
        clanBattleId,
        phase: rows.length - i,
        lapFrom: asNum(r.lap_num_from),
        lapTo: asNum(r.lap_num_to),
        bosses,
      };
    });
  }

  return [];
}

export async function loadDungeons(): Promise<DungeonEntry[]> {
  const tables = await getTables();
  if (!tables.has('wave_group_data')) return [];

  let rows: Record<string, unknown>[] = [];
  if (tables.has('dungeon_area') && tables.has('dungeon_quest_data')) {
    const hasSp = tables.has('dungeon_special_battle');
    const hasPattern = tables.has('dungeon_pattern_battle');
    const branches: string[] = [];

    if (hasPattern) {
      branches.push(
        `SELECT a.dungeon_area_id AS dungeon_area_id, a.dungeon_name AS dungeon_name, a.description AS description,
                0 AS mode, p.pattern AS pattern, b.floor_num AS floor_num, 1 AS is_main_boss,
                w.wave_group_id AS wave_group_id, w.enemy_id_1, w.enemy_id_2, w.enemy_id_3, w.enemy_id_4, w.enemy_id_5
         FROM dungeon_area a
         JOIN dungeon_quest_data b ON a.dungeon_area_id = b.dungeon_area_id AND b.quest_type = 6
         JOIN dungeon_pattern_battle p ON b.quest_id = p.quest_id
         JOIN wave_group_data w ON p.wave_group_id = w.wave_group_id`,
      );
    }

    if (hasSp) {
      branches.push(
        `SELECT a.dungeon_area_id AS dungeon_area_id, a.dungeon_name AS dungeon_name, a.description AS description,
                sp.mode AS mode, 0 AS pattern, b.floor_num AS floor_num, 1 AS is_main_boss,
                w.wave_group_id AS wave_group_id, w.enemy_id_1, w.enemy_id_2, w.enemy_id_3, w.enemy_id_4, w.enemy_id_5
         FROM dungeon_area a
         JOIN dungeon_quest_data b ON a.dungeon_area_id = b.dungeon_area_id AND b.quest_type = 4
         JOIN dungeon_special_battle sp ON b.quest_id = sp.quest_id
         JOIN wave_group_data w ON sp.wave_group_id = w.wave_group_id`,
      );
    }

    branches.push(
      `SELECT a.dungeon_area_id AS dungeon_area_id, a.dungeon_name AS dungeon_name, a.description AS description,
              0 AS mode, 0 AS pattern, b.floor_num AS floor_num, 0 AS is_main_boss,
              w.wave_group_id AS wave_group_id, w.enemy_id_1, w.enemy_id_2, w.enemy_id_3, w.enemy_id_4, w.enemy_id_5
       FROM dungeon_area a
       JOIN dungeon_quest_data b ON a.dungeon_area_id = b.dungeon_area_id AND b.quest_type = 3
       JOIN wave_group_data w ON b.wave_group_id = w.wave_group_id`,
    );

    rows = await dbClient.query(
      `SELECT * FROM (
         ${branches.join('\nUNION ALL\n')}
       ) ORDER BY dungeon_area_id DESC, is_main_boss DESC, pattern ASC, mode DESC, floor_num DESC`,
    );
  } else if (tables.has('dungeon_area_data')) {
    rows = await dbClient.query(
      `SELECT a.dungeon_area_id, a.dungeon_name, a.description, 0 AS mode, 0 AS pattern, 0 AS floor_num,
              b.wave_group_id, b.enemy_id_1, b.enemy_id_2, b.enemy_id_3, b.enemy_id_4, b.enemy_id_5
       FROM dungeon_area_data a
       JOIN wave_group_data b ON a.wave_group_id = b.wave_group_id
       ORDER BY a.dungeon_area_id DESC`,
    );
  }

  if (rows.length === 0) return [];
  const enemyIds = rows.flatMap((r) => [1, 2, 3, 4, 5].map((i) => asNum(r[`enemy_id_${i}`]))).filter((x) => x > 0);
  const enemyMap = await loadEnemiesByIds(enemyIds);

  const entries: DungeonEntry[] = [];
  for (const r of rows) {
    const enemies = [1, 2, 3, 4, 5]
      .map((i) => enemyMap.get(asNum(r[`enemy_id_${i}`])))
      .filter((e): e is Enemy => Boolean(e));
    if (enemies.length === 0) continue;
    entries.push({
      dungeonAreaId: asNum(r.dungeon_area_id),
      dungeonName: asStr(r.dungeon_name),
      description: asStr(r.description).replace(/\\n/g, ' '),
      mode: asNum(r.mode),
      pattern: asNum(r.pattern),
      floorNum: asNum(r.floor_num),
      waveGroupId: asNum(r.wave_group_id),
      enemies,
    });
  }
  return entries;
}

export async function loadSecretDungeons(): Promise<SecretDungeonSchedule[]> {
  const tables = await getTables();
  if (
    !tables.has('secret_dungeon_schedule') ||
    !tables.has('secret_dungeon_quest_data') ||
    !tables.has('wave_group_data')
  ) {
    return [];
  }

  const schedRows = await dbClient.query(
    'SELECT * FROM secret_dungeon_schedule ORDER BY start_time DESC',
  );
  if (schedRows.length === 0) return [];

  const questRows = await dbClient.query(
    `SELECT a.quest_id, a.dungeon_area_id, a.difficulty, a.floor_num, a.wave_group_id,
            b.enemy_id_1, b.enemy_id_2, b.enemy_id_3, b.enemy_id_4, b.enemy_id_5
     FROM secret_dungeon_quest_data a
     JOIN wave_group_data b ON a.wave_group_id = b.wave_group_id
     WHERE a.wave_group_id <> 0
     ORDER BY a.difficulty DESC, a.floor_num DESC`,
  );

  const enemyIds = questRows
    .flatMap((r) => [1, 2, 3, 4, 5].map((i) => asNum(r[`enemy_id_${i}`])))
    .filter((x) => x > 0);
  const enemyMap = await loadEnemiesByIds(enemyIds);

  const floorByArea = new Map<number, SecretDungeonFloor[]>();
  for (const r of questRows) {
    const enemies = [1, 2, 3, 4, 5]
      .map((i) => enemyMap.get(asNum(r[`enemy_id_${i}`])))
      .filter((e): e is Enemy => Boolean(e));
    if (enemies.length === 0) continue;
    const areaId = asNum(r.dungeon_area_id);
    const list = floorByArea.get(areaId) ?? [];
    list.push({
      questId: asNum(r.quest_id),
      dungeonAreaId: areaId,
      difficulty: asNum(r.difficulty),
      floorNum: asNum(r.floor_num),
      waveGroupId: asNum(r.wave_group_id),
      enemies,
    });
    floorByArea.set(areaId, list);
  }

  return schedRows.map((s) => {
    const areaId = asNum(s.dungeon_area_id);
    const startTimeStr = asStr(s.start_time);
    const endTimeStr = asStr(s.end_time);
    return {
      dungeonAreaId: areaId,
      startTimeStr,
      endTimeStr,
      startTime: parsePcrDateTime(startTimeStr),
      endTime: parsePcrDateTime(endTimeStr),
      floors: floorByArea.get(areaId) ?? [],
    };
  });
}

async function loadHatsuneScheduleTitles(
  tables: Set<string>,
): Promise<Map<number, { eventId: number; title: string; startTimeStr: string; endTimeStr: string }>> {
  const result = new Map<
    number,
    { eventId: number; title: string; startTimeStr: string; endTimeStr: string }
  >();
  if (!tables.has('hatsune_schedule')) return result;

  const schedCols = await getTableColumns('hatsune_schedule');
  const hasOriginal = schedCols.has('original_event_id');
  const schedRows = await dbClient.query(
    `SELECT event_id, start_time, end_time${hasOriginal ? ', original_event_id' : ''}
     FROM hatsune_schedule ORDER BY event_id DESC`,
  );

  const storyTitleMap = new Map<number, string>();
  if (tables.has('event_story_data')) {
    const storyRows = await dbClient.query('SELECT value, title FROM event_story_data');
    for (const r of storyRows) {
      const val = asNum(r.value);
      const title = asStr(r.title).replace(/\\n/g, ' ').trim();
      if (val > 0 && title) {
        storyTitleMap.set(val, title);
      }
    }
  }

  for (const r of schedRows) {
    const eventId = asNum(r.event_id);
    const origId = hasOriginal ? asNum(r.original_event_id) : 0;
    // Match event_id, event_id+10000, original_event_id, original_event_id+10000
    const title =
      storyTitleMap.get(eventId) ??
      storyTitleMap.get(eventId + 10000) ??
      (origId > 0 ? storyTitleMap.get(origId) : undefined) ??
      (origId > 0 ? storyTitleMap.get(origId + 10000) : undefined) ??
      `Event #${eventId}`;
    result.set(eventId, {
      eventId,
      title,
      startTimeStr: asStr(r.start_time),
      endTimeStr: asStr(r.end_time),
    });
  }
  return result;
}

export async function loadHatsuneEvents(): Promise<HatsuneEvent[]> {
  const tables = await getTables();
  if (!tables.has('hatsune_schedule')) return [];

  const schedMap = await loadHatsuneScheduleTitles(tables);
  if (schedMap.size === 0) return [];

  const bossWavesByEvent = new Map<number, HatsuneBattleWaveRef[]>();
  const allWaveIds: number[] = [];

  if (tables.has('hatsune_boss')) {
    const bRows = await dbClient.query(
      'SELECT event_id, difficulty, quest_name, wave_group_id_1 FROM hatsune_boss WHERE area_id <> 0 ORDER BY event_id DESC, difficulty ASC',
    );
    for (const r of bRows) {
      const eid = asNum(r.event_id);
      const wid = asNum(r.wave_group_id_1);
      if (wid <= 0) continue;
      allWaveIds.push(wid);
      const list = bossWavesByEvent.get(eid) ?? [];
      list.push({
        label: asStr(r.quest_name) || `Difficulty ${asNum(r.difficulty)}`,
        isSpecial: false,
        difficulty: asNum(r.difficulty),
        waveGroupId: wid,
        enemyIds: [],
      });
      bossWavesByEvent.set(eid, list);
    }
  }

  if (tables.has('hatsune_special_battle')) {
    const spRows = await dbClient.query(
      'SELECT event_id, mode, recommended_level, wave_group_id FROM hatsune_special_battle ORDER BY event_id DESC, mode ASC',
    );
    for (const r of spRows) {
      const eid = asNum(r.event_id);
      const wid = asNum(r.wave_group_id);
      if (wid <= 0) continue;
      allWaveIds.push(wid);
      const list = bossWavesByEvent.get(eid) ?? [];
      list.push({
        label: `SP Mode ${asNum(r.mode)}`,
        isSpecial: true,
        mode: asNum(r.mode),
        recommendedLevel: asNum(r.recommended_level),
        waveGroupId: wid,
        enemyIds: [],
      });
      bossWavesByEvent.set(eid, list);
    }
  }

  const waveMap = await fetchWaveGroupMap(allWaveIds);
  const firstEnemyIdSet = new Set<number>();
  for (const list of bossWavesByEvent.values()) {
    for (const ref of list) {
      const ids = waveMap.get(ref.waveGroupId) ?? [];
      ref.enemyIds = ids;
      if (ids[0]) firstEnemyIdSet.add(ids[0]);
    }
  }

  // Lightweight prefab lookup for event list icons
  const prefabByEnemyId = new Map<number, number>();
  if (firstEnemyIdSet.size > 0 && tables.has('enemy_parameter')) {
    const hasUnitEnemy = tables.has('unit_enemy_data');
    for (const chunk of chunkArray([...firstEnemyIdSet], 400)) {
      const sql = hasUnitEnemy
        ? `SELECT e.enemy_id, COALESCE(u.prefab_id, e.unit_id) AS prefab_id
           FROM enemy_parameter e LEFT JOIN unit_enemy_data u ON e.unit_id = u.unit_id
           WHERE e.enemy_id IN (${chunk.join(',')})`
        : `SELECT enemy_id, unit_id AS prefab_id FROM enemy_parameter WHERE enemy_id IN (${chunk.join(',')})`;
      const rows = await dbClient.query(sql);
      for (const r of rows) {
        prefabByEnemyId.set(asNum(r.enemy_id), asNum(r.prefab_id));
      }
    }
  }

  const events: HatsuneEvent[] = [];
  for (const s of schedMap.values()) {
    const waveRefs = bossWavesByEvent.get(s.eventId) ?? [];
    const firstEid = waveRefs.find((w) => w.enemyIds.length > 0)?.enemyIds[0];
    events.push({
      eventId: s.eventId,
      title: s.title,
      startTimeStr: s.startTimeStr,
      endTimeStr: s.endTimeStr,
      startTime: parsePcrDateTime(s.startTimeStr),
      endTime: parsePcrDateTime(s.endTimeStr),
      iconPrefabId: firstEid ? (prefabByEnemyId.get(firstEid) ?? 0) : 0,
      waveRefs,
    });
  }
  return events;
}

export async function loadSpEvents(): Promise<SpEventEntry[]> {
  const tables = await getTables();
  interface RawSpRow {
    source: 'sre' | 'legion' | 'kaiser';
    bossId: number;
    name: string;
    waveGroupId: number;
    enemyIds: number[];
  }
  const rawRows: RawSpRow[] = [];

  if (
    tables.has('sre_quest_difficulty_data') &&
    tables.has('sre_boss_data') &&
    tables.has('sre_wave_group_data')
  ) {
    const rows = await dbClient.query(
      `SELECT a.sre_boss_id AS boss_id,
              a.difficulty || '-' || b.phase || ' ' || b.name AS name,
              c.wave_group_id, c.enemy_id_1, c.enemy_id_2, c.enemy_id_3, c.enemy_id_4, c.enemy_id_5
       FROM sre_quest_difficulty_data a
       JOIN sre_boss_data b ON a.sre_boss_id = b.sre_boss_id
       JOIN sre_wave_group_data c ON a.wave_group_id = c.wave_group_id`,
    );
    for (const r of rows) {
      rawRows.push({
        source: 'sre',
        bossId: asNum(r.boss_id),
        name: asStr(r.name),
        waveGroupId: asNum(r.wave_group_id),
        enemyIds: [1, 2, 3, 4, 5].map((i) => asNum(r[`enemy_id_${i}`])).filter((x) => x > 0),
      });
    }
  }

  if (tables.has('legion_quest_data') && tables.has('wave_group_data')) {
    const hasSp = tables.has('legion_special_battle');
    const sql = hasSp
      ? `SELECT a.legion_boss_id AS boss_id, a.name, b.wave_group_id,
                b.enemy_id_1, b.enemy_id_2, b.enemy_id_3, b.enemy_id_4, b.enemy_id_5
         FROM legion_quest_data a
         JOIN wave_group_data b ON a.wave_group_id = b.wave_group_id
         WHERE NOT EXISTS (SELECT 1 FROM legion_special_battle WHERE wave_group_id = a.wave_group_id)
         UNION ALL
         SELECT 0 AS boss_id, 'Main Boss MODE ' || a.mode AS name, b.wave_group_id,
                b.enemy_id_1, b.enemy_id_2, b.enemy_id_3, b.enemy_id_4, b.enemy_id_5
         FROM legion_special_battle a
         JOIN wave_group_data b ON a.wave_group_id = b.wave_group_id`
      : `SELECT a.legion_boss_id AS boss_id, a.name, b.wave_group_id,
                b.enemy_id_1, b.enemy_id_2, b.enemy_id_3, b.enemy_id_4, b.enemy_id_5
         FROM legion_quest_data a
         JOIN wave_group_data b ON a.wave_group_id = b.wave_group_id`;
    const rows = await dbClient.query(sql);
    for (const r of rows) {
      rawRows.push({
        source: 'legion',
        bossId: asNum(r.boss_id),
        name: asStr(r.name),
        waveGroupId: asNum(r.wave_group_id),
        enemyIds: [1, 2, 3, 4, 5].map((i) => asNum(r[`enemy_id_${i}`])).filter((x) => x > 0),
      });
    }
  }

  if (tables.has('kaiser_quest_data') && tables.has('wave_group_data')) {
    const hasSp = tables.has('kaiser_special_battle');
    const sql = hasSp
      ? `SELECT a.kaiser_boss_id AS boss_id, a.name, b.wave_group_id,
                b.enemy_id_1, b.enemy_id_2, b.enemy_id_3, b.enemy_id_4, b.enemy_id_5
         FROM kaiser_quest_data a
         JOIN wave_group_data b ON a.wave_group_id = b.wave_group_id
         WHERE NOT EXISTS (SELECT 1 FROM kaiser_special_battle WHERE wave_group_id = a.wave_group_id)
         UNION ALL
         SELECT 0 AS boss_id, 'Main Boss MODE ' || a.mode AS name, b.wave_group_id,
                b.enemy_id_1, b.enemy_id_2, b.enemy_id_3, b.enemy_id_4, b.enemy_id_5
         FROM kaiser_special_battle a
         JOIN wave_group_data b ON a.wave_group_id = b.wave_group_id`
      : `SELECT a.kaiser_boss_id AS boss_id, a.name, b.wave_group_id,
                b.enemy_id_1, b.enemy_id_2, b.enemy_id_3, b.enemy_id_4, b.enemy_id_5
         FROM kaiser_quest_data a
         JOIN wave_group_data b ON a.wave_group_id = b.wave_group_id`;
    const rows = await dbClient.query(sql);
    for (const r of rows) {
      rawRows.push({
        source: 'kaiser',
        bossId: asNum(r.boss_id),
        name: asStr(r.name),
        waveGroupId: asNum(r.wave_group_id),
        enemyIds: [1, 2, 3, 4, 5].map((i) => asNum(r[`enemy_id_${i}`])).filter((x) => x > 0),
      });
    }
  }

  if (rawRows.length === 0) return [];
  const allEnemyIds = rawRows.flatMap((r) => r.enemyIds);
  const enemyMap = await loadEnemiesByIds(allEnemyIds);

  const entries: SpEventEntry[] = [];
  for (const r of rawRows) {
    const enemies = r.enemyIds
      .map((id) => enemyMap.get(id))
      .filter((e): e is Enemy => Boolean(e));
    if (enemies.length === 0) continue;
    entries.push({
      source: r.source,
      bossId: r.bossId,
      name: r.name,
      waveGroupId: r.waveGroupId,
      enemies,
    });
  }
  return entries;
}

export async function loadCalendarEvents(): Promise<CalendarEvent[]> {
  const tables = await getTables();
  const events: CalendarEvent[] = [];

  if (tables.has('campaign_schedule')) {
    const campCols = await getTableColumns('campaign_schedule');
    const selectExtra = [
      campCols.has('system_id') ? 'system_id' : '0 AS system_id',
      campCols.has('icon_image') ? 'icon_image' : '0 AS icon_image',
    ].join(', ');
    const rows = await dbClient.query(
      `SELECT id, campaign_category, value, ${selectExtra}, start_time, end_time FROM campaign_schedule WHERE id < 5000`,
    );
    for (const r of rows) {
      const ev = buildCalendarEvent({
        id: asNum(r.id),
        type: 'campaign',
        campaignCategory: asNum(r.campaign_category),
        value: asNum(r.value),
        systemId: asNum(r.system_id),
        iconImage: asNum(r.icon_image),
        startTimeStr: asStr(r.start_time),
        endTimeStr: asStr(r.end_time),
      });
      if (ev) events.push(ev);
    }
  }

  if (tables.has('campaign_freegacha')) {
    const rows = await dbClient.query(
      'SELECT campaign_id, start_time, end_time FROM campaign_freegacha',
    );
    for (const r of rows) {
      const ev = buildCalendarEvent({
        id: asNum(r.campaign_id),
        type: 'gacha',
        startTimeStr: asStr(r.start_time),
        endTimeStr: asStr(r.end_time),
      });
      if (ev) events.push(ev);
    }
  }

  if (tables.has('hatsune_schedule')) {
    const schedMap = await loadHatsuneScheduleTitles(tables);
    for (const s of schedMap.values()) {
      const ev = buildCalendarEvent({
        id: s.eventId,
        type: 'hatsune',
        name: s.title,
        startTimeStr: s.startTimeStr,
        endTimeStr: s.endTimeStr,
      });
      if (ev) events.push(ev);
    }
  }

  if (tables.has('tower_schedule')) {
    const rows = await dbClient.query(
      'SELECT tower_schedule_id, start_time, end_time FROM tower_schedule',
    );
    for (const r of rows) {
      const ev = buildCalendarEvent({
        id: asNum(r.tower_schedule_id),
        type: 'tower',
        startTimeStr: asStr(r.start_time),
        endTimeStr: asStr(r.end_time),
      });
      if (ev) events.push(ev);
    }
  }

  if (tables.has('clan_battle_period')) {
    const rows = await dbClient.query(
      'SELECT clan_battle_id, start_time, end_time FROM clan_battle_period',
    );
    for (const r of rows) {
      const ev = buildCalendarEvent({
        id: asNum(r.clan_battle_id),
        type: 'clan_battle',
        startTimeStr: asStr(r.start_time),
        endTimeStr: asStr(r.end_time),
      });
      if (ev) events.push(ev);
    }
  }

  if (tables.has('secret_dungeon_schedule')) {
    const rows = await dbClient.query(
      'SELECT dungeon_area_id, start_time, end_time FROM secret_dungeon_schedule',
    );
    for (const r of rows) {
      const ev = buildCalendarEvent({
        id: asNum(r.dungeon_area_id),
        type: 'secret_dungeon',
        name: `#${asNum(r.dungeon_area_id)}`,
        startTimeStr: asStr(r.start_time),
        endTimeStr: asStr(r.end_time),
      });
      if (ev) events.push(ev);
    }
  }

  return events;
}

async function fetchWaveGroupFromTable(
  tables: Set<string>,
  tableName: string,
  waveGroupIds: number[],
): Promise<Map<number, number[]>> {
  const map = new Map<number, number[]>();
  const uniqueIds = [...new Set(waveGroupIds.filter((id) => id > 0))];
  if (uniqueIds.length === 0 || !tables.has(tableName)) return map;

  for (const chunk of chunkArray(uniqueIds, 400)) {
    const rows = await dbClient.query(
      `SELECT wave_group_id, enemy_id_1, enemy_id_2, enemy_id_3, enemy_id_4, enemy_id_5 FROM ${tableName} WHERE wave_group_id IN (${chunk.join(',')})`,
    );
    for (const r of rows) {
      const wid = asNum(r.wave_group_id);
      const ids: number[] = [];
      for (let i = 1; i <= 5; i++) {
        const eid = asNum(r[`enemy_id_${i}`]);
        if (eid > 0) ids.push(eid);
      }
      map.set(wid, ids);
    }
  }
  return map;
}

async function fetchBattleEffects(
  tables: Set<string>,
  tableName: string,
  questIds: number[],
): Promise<Map<number, BattleEffectEntry[]>> {
  const map = new Map<number, BattleEffectEntry[]>();
  const uniqueIds = [...new Set(questIds.filter((id) => id > 0))];
  if (uniqueIds.length === 0 || !tables.has(tableName)) return map;

  for (const chunk of chunkArray(uniqueIds, 400)) {
    const rows = await dbClient.query(
      `SELECT quest_id, id, effect_name, description, icon_name FROM ${tableName} WHERE quest_id IN (${chunk.join(',')}) ORDER BY quest_id ASC, id ASC`,
    );
    for (const r of rows) {
      const qid = asNum(r.quest_id);
      const list = map.get(qid) ?? [];
      list.push({
        id: asNum(r.id),
        name: asStr(r.effect_name),
        description: asStr(r.description).replace(/\\n/g, '\n'),
        iconName: asStr(r.icon_name),
      });
      map.set(qid, list);
    }
  }
  return map;
}

export async function loadDeepQuestAreas(): Promise<DeepQuestArea[]> {
  const tables = await getTables();
  if (!tables.has('talent_quest_area_data')) return [];

  const countMap = new Map<number, number>();
  if (tables.has('talent_quest_data')) {
    const cRows = await dbClient.query(
      'SELECT area_id, COUNT(*) AS cnt FROM talent_quest_data GROUP BY area_id',
    );
    for (const r of cRows) {
      countMap.set(asNum(r.area_id), asNum(r.cnt));
    }
  }

  const rows = await dbClient.query(
    'SELECT area_id, talent_id, area_display_name, area_name FROM talent_quest_area_data ORDER BY talent_id ASC, area_id ASC',
  );
  return rows.map((r) => {
    const areaId = asNum(r.area_id);
    return {
      areaId,
      talentId: asNum(r.talent_id),
      areaName: asStr(r.area_display_name) || asStr(r.area_name) || `Area #${areaId}`,
      questCount: countMap.get(areaId) ?? 0,
    };
  });
}

export async function loadDeepQuestsByArea(areaId: number): Promise<DeepQuestEntry[]> {
  const tables = await getTables();
  if (!tables.has('talent_quest_data')) return [];

  const qRows = await dbClient.query(
    `SELECT quest_id, area_id, quest_name, recommended_knight_rank, limit_time, wave_group_id_1, wave_group_id_2, wave_group_id_3
     FROM talent_quest_data
     WHERE area_id = ${Math.trunc(areaId)}
     ORDER BY quest_id ASC`,
  );
  if (qRows.length === 0) return [];

  const allWaveIds: number[] = [];
  const questIds: number[] = [];
  for (const r of qRows) {
    questIds.push(asNum(r.quest_id));
    for (let i = 1; i <= 3; i++) {
      const wid = asNum(r[`wave_group_id_${i}`]);
      if (wid > 0) allWaveIds.push(wid);
    }
  }

  const [waveMap, effectMap] = await Promise.all([
    fetchWaveGroupFromTable(tables, 'talent_quest_wave_group_data', allWaveIds),
    fetchBattleEffects(tables, 'talent_quest_battle_effect', questIds),
  ]);

  const allEnemyIds = new Set<number>();
  for (const ids of waveMap.values()) {
    for (const eid of ids) allEnemyIds.add(eid);
  }
  const enemyMap = await loadEnemiesByIds([...allEnemyIds]);

  const entries: DeepQuestEntry[] = [];
  for (const r of qRows) {
    const questId = asNum(r.quest_id);
    const waveGroupIds: number[] = [];
    const enemyIds: number[] = [];
    const seen = new Set<number>();
    for (let i = 1; i <= 3; i++) {
      const wid = asNum(r[`wave_group_id_${i}`]);
      if (wid <= 0) continue;
      waveGroupIds.push(wid);
      for (const eid of waveMap.get(wid) ?? []) {
        if (!seen.has(eid)) {
          seen.add(eid);
          enemyIds.push(eid);
        }
      }
    }
    const enemies = enemyIds
      .map((eid) => enemyMap.get(eid))
      .filter((e): e is Enemy => Boolean(e));
    entries.push({
      questId,
      areaId: asNum(r.area_id),
      questName: asStr(r.quest_name) || `Quest #${questId}`,
      recommendedKnightRank: asNum(r.recommended_knight_rank),
      limitTime: asNum(r.limit_time, 90),
      waveGroupIds,
      enemyIds,
      enemies,
      effects: effectMap.get(questId) ?? [],
    });
  }
  return entries;
}

export async function loadAbyssSeasons(): Promise<AbyssSeason[]> {
  const tables = await getTables();
  if (!tables.has('abyss_schedule')) return [];

  const rows = await dbClient.query(
    'SELECT abyss_id, title, talent_id, start_time, end_time FROM abyss_schedule ORDER BY abyss_id DESC',
  );
  return rows.map((r) => {
    const startTimeStr = asStr(r.start_time);
    const endTimeStr = asStr(r.end_time);
    return {
      abyssId: asNum(r.abyss_id),
      title: asStr(r.title) || `Abyss #${asNum(r.abyss_id)}`,
      talentId: asNum(r.talent_id),
      startTimeStr,
      endTimeStr,
      startTime: parsePcrDateTime(startTimeStr),
      endTime: parsePcrDateTime(endTimeStr),
    };
  });
}

export async function loadAbyssSeasonDetail(abyssId: number): Promise<AbyssBattleEntry[]> {
  const tables = await getTables();
  const id = Math.trunc(abyssId);
  const bossRows = tables.has('abyss_boss_data')
    ? await dbClient.query(
        `SELECT abyss_id, boss_id, difficulty, wave_group_id, limit_time, score_rate
         FROM abyss_boss_data
         WHERE abyss_id = ${id}
         ORDER BY difficulty ASC, boss_id ASC`,
      )
    : [];
  const questRows = tables.has('abyss_quest_data')
    ? await dbClient.query(
        `SELECT abyss_id, quest_id, quest_name, difficulty, wave_group_id, limit_time
         FROM abyss_quest_data
         WHERE abyss_id = ${id}
         ORDER BY difficulty ASC, quest_id ASC`,
      )
    : [];

  const allWaveIds: number[] = [];
  const effectIds: number[] = [];
  for (const r of bossRows) {
    const wid = asNum(r.wave_group_id);
    if (wid > 0) allWaveIds.push(wid);
    effectIds.push(asNum(r.boss_id));
  }
  for (const r of questRows) {
    const wid = asNum(r.wave_group_id);
    if (wid > 0) allWaveIds.push(wid);
    effectIds.push(asNum(r.quest_id));
  }

  const [waveMap, effectMap] = await Promise.all([
    fetchWaveGroupFromTable(tables, 'abyss_wave_group_data', allWaveIds),
    fetchBattleEffects(tables, 'abyss_battle_effect', effectIds),
  ]);

  const allEnemyIds = new Set<number>();
  for (const ids of waveMap.values()) {
    for (const eid of ids) allEnemyIds.add(eid);
  }
  const enemyMap = await loadEnemiesByIds([...allEnemyIds]);

  const entries: AbyssBattleEntry[] = [];
  for (const r of bossRows) {
    const bossId = asNum(r.boss_id);
    const waveGroupId = asNum(r.wave_group_id);
    const enemies = (waveMap.get(waveGroupId) ?? [])
      .map((eid) => enemyMap.get(eid))
      .filter((e): e is Enemy => Boolean(e));
    if (enemies.length === 0) continue;
    entries.push({
      id: bossId,
      abyssId: id,
      kind: 'boss',
      title: enemies[0].name,
      difficulty: asNum(r.difficulty),
      scoreRate: asNum(r.score_rate, 1),
      limitTime: asNum(r.limit_time, 90),
      waveGroupId,
      enemies,
      effects: effectMap.get(bossId) ?? [],
    });
  }
  for (const r of questRows) {
    const questId = asNum(r.quest_id);
    const waveGroupId = asNum(r.wave_group_id);
    const enemies = (waveMap.get(waveGroupId) ?? [])
      .map((eid) => enemyMap.get(eid))
      .filter((e): e is Enemy => Boolean(e));
    if (enemies.length === 0) continue;
    entries.push({
      id: questId,
      abyssId: id,
      kind: 'quest',
      title: asStr(r.quest_name) || enemies[0].name,
      difficulty: asNum(r.difficulty),
      scoreRate: 0,
      limitTime: asNum(r.limit_time, 90),
      waveGroupId,
      enemies,
      effects: effectMap.get(questId) ?? [],
    });
  }
  return entries;
}

export async function loadLabyrinthWavesByType(
  questType: LabyrinthQuestType,
): Promise<LabyrinthWaveEntry[]> {
  const tables = await getTables();
  if (!tables.has('labyrinth_quest_data') || !tables.has('labyrinth_wave_group_data')) return [];

  const hasDisplay = tables.has('labyrinth_quest_data_display');
  const hasExDisplay = tables.has('labyrinth_ex_quest_data_display');

  const joinParts = [
    'FROM labyrinth_quest_data q',
    hasDisplay ? 'LEFT JOIN labyrinth_quest_data_display d ON q.quest_id = d.quest_id' : '',
    hasExDisplay ? 'LEFT JOIN labyrinth_ex_quest_data_display ex ON q.quest_id = ex.quest_id' : '',
  ].filter(Boolean);

  const nameExpr =
    hasDisplay && hasExDisplay
      ? "COALESCE(MAX(ex.quest_name), MAX(d.quest_name), '')"
      : hasExDisplay
        ? "COALESCE(MAX(ex.quest_name), '')"
        : hasDisplay
          ? "COALESCE(MAX(d.quest_name), '')"
          : "''";

  const rows = await dbClient.query(
    `SELECT
       q.wave_group_id,
       MIN(q.quest_id) AS sample_quest_id,
       COUNT(*) AS quest_count,
       MAX(q.limit_time) AS limit_time,
       ${nameExpr} AS quest_name
     ${joinParts.join(' ')}
     WHERE q.quest_type = ${Math.trunc(questType)}
     GROUP BY q.wave_group_id
     ORDER BY sample_quest_id DESC`,
  );
  if (rows.length === 0) return [];

  const waveIds = rows.map((r) => asNum(r.wave_group_id)).filter((id) => id > 0);
  const waveMap = await fetchWaveGroupFromTable(tables, 'labyrinth_wave_group_data', waveIds);

  const allEnemyIds = new Set<number>();
  for (const ids of waveMap.values()) {
    for (const eid of ids) allEnemyIds.add(eid);
  }
  const enemyMap = await loadEnemiesByIds([...allEnemyIds]);

  const out: LabyrinthWaveEntry[] = [];
  for (const r of rows) {
    const waveGroupId = asNum(r.wave_group_id);
    const enemies = (waveMap.get(waveGroupId) ?? [])
      .map((eid) => enemyMap.get(eid))
      .filter((e): e is Enemy => Boolean(e));
    if (enemies.length === 0) continue;
    out.push({
      questType,
      waveGroupId,
      sampleQuestId: asNum(r.sample_quest_id),
      questCount: asNum(r.quest_count, 1),
      questName: asStr(r.quest_name) || enemies[0].name,
      limitTime: asNum(r.limit_time, 90),
      enemies,
    });
  }
  return out;
}
