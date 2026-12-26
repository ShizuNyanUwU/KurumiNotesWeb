import { dbClient } from '../client';
import { buildAttackPattern } from '../../domain/AttackPattern';
import { computeCharaProperty, type Chara, type Minion, type StoryStatusEntry } from '../../domain/Chara';
import { Equipment, type CraftRequirement } from '../../domain/Equipment';
import { Property } from '../../domain/Property';
import { statusTypeToPropertyKey } from '../../domain/PropertyKey';
import {
  SkillClass,
  buildSkill,
  type RawSkillActionRow,
  type RawSkillRow,
  type RfSkillVariant,
  type Skill,
} from '../../domain/Skill';

interface RawRfSkillRef {
  minLv: number;
  maxLv: number;
  rfSkillId: number;
}

export interface EquipmentPieceInfo {
  equipmentId: number;
  equipmentName: string;
}

export interface LoadedCharaBundle {
  charas: Chara[];
  charaMap: Record<number, Chara>;
  minionMap: Record<number, Minion>;
  equipmentMap: Record<number, Equipment>;
  equipmentPieces: Record<number, EquipmentPieceInfo>;
  hasTalentTable: boolean;
  hasRoleTable: boolean;
  hasLimitedColumn: boolean;
  maxCharaLevel: number;
  maxCharaRank: number;
  maxUniqueEquipmentLevel: number;
  maxEnemyLevel: number;
}

function asNum(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function asStr(v: unknown, fallback = ''): string {
  return v === null || v === undefined ? fallback : String(v);
}

function parseStartTimeMs(s: string): number {
  const m = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/.exec(
    s.trim(),
  );
  if (!m) return 0;
  return Date.UTC(
    Number(m[1]),
    Number(m[2]) - 1,
    Number(m[3]),
    Number(m[4] ?? 0),
    Number(m[5] ?? 0),
    Number(m[6] ?? 0),
  );
}

function mapRawSkillList(
  row: Record<string, unknown>,
  rawSkillMap: Map<number, RawSkillRow>,
  rawActionMap: Map<number, RawSkillActionRow>,
  rfMap?: Map<number, RawRfSkillRef[]>,
): Skill[] {
  const entries: [string, SkillClass][] = [
    ['union_burst', SkillClass.UB],
    ['union_burst_evolution', SkillClass.UB_EVO],
    ['main_skill_1', SkillClass.MAIN1],
    ['main_skill_evolution_1', SkillClass.MAIN1_EVO],
    ['main_skill_revolution_1', SkillClass.MAIN1_REVO],
    ['main_skill_evolution_1_pro', SkillClass.MAIN1_EVO_PRO],
    ['main_skill_2', SkillClass.MAIN2],
    ['main_skill_evolution_2', SkillClass.MAIN2_EVO],
    ['main_skill_revolution_2', SkillClass.MAIN2_REVO],
    ['main_skill_3', SkillClass.MAIN3],
    ['main_skill_4', SkillClass.MAIN4],
    ['main_skill_5', SkillClass.MAIN5],
    ['main_skill_6', SkillClass.MAIN6],
    ['main_skill_7', SkillClass.MAIN7],
    ['main_skill_8', SkillClass.MAIN8],
    ['main_skill_9', SkillClass.MAIN9],
    ['main_skill_10', SkillClass.MAIN10],
    ['sp_union_burst', SkillClass.SP_UB],
    ['sp_skill_1', SkillClass.SP1],
    ['sp_skill_evolution_1', SkillClass.SP1_EVO],
    ['sp_skill_revolution_1', SkillClass.SP1_REVO],
    ['sp_skill_evolution_1_pro', SkillClass.SP1_EVO_PRO],
    ['sp_skill_2', SkillClass.SP2],
    ['sp_skill_evolution_2', SkillClass.SP2_EVO],
    ['sp_skill_revolution_2', SkillClass.SP2_REVO],
    ['sp_skill_3', SkillClass.SP3],
    ['sp_skill_4', SkillClass.SP4],
    ['sp_skill_5', SkillClass.SP5],
    ['ex_skill_1', SkillClass.EX1],
    ['ex_skill_evolution_1', SkillClass.EX1_EVO],
    ['ex_skill_2', SkillClass.EX2],
    ['ex_skill_evolution_2', SkillClass.EX2_EVO],
    ['ex_skill_3', SkillClass.EX3],
    ['ex_skill_evolution_3', SkillClass.EX3_EVO],
    ['ex_skill_4', SkillClass.EX4],
    ['ex_skill_evolution_4', SkillClass.EX4_EVO],
    ['ex_skill_5', SkillClass.EX5],
    ['ex_skill_evolution_5', SkillClass.EX5_EVO],
  ];
  const result: Skill[] = [];
  for (const [col, sc] of entries) {
    const id = asNum(row[col]);
    if (id > 0) {
      const skill = buildSkill(id, sc, rawSkillMap, rawActionMap, 0);
      if (skill) {
        const rfRefs = rfMap?.get(id);
        if (rfRefs && rfRefs.length > 0) {
          const rfVariants: RfSkillVariant[] = [];
          for (const ref of rfRefs) {
            const rfSkill = buildSkill(ref.rfSkillId, sc, rawSkillMap, rawActionMap, 0);
            if (rfSkill) {
              rfVariants.push({ minLv: ref.minLv, maxLv: ref.maxLv, skill: rfSkill });
            }
          }
          rfVariants.sort((a, b) => a.minLv - b.minLv);
          if (rfVariants.length > 0) {
            skill.rfVariants = rfVariants;
          }
        }
        result.push(skill);
      }
    }
  }
  return result;
}

function extractAttackPatternValues(row: Record<string, unknown>): number[] {
  const vals: number[] = [];
  for (let i = 1; i <= 20; i++) {
    const v = asNum(row[`atk_pattern_${i}`]);
    vals.push(v);
  }
  return vals;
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

export async function loadCharaBundle(): Promise<LoadedCharaBundle> {
  const tableList = await dbClient.listTables();
  const tables = new Set(tableList);
  const has = (name: string) => tables.has(name);

  // Max values
  let maxCharaLevel = 100;
  let maxCharaRank = 30;
  let maxUniqueEquipmentLevel = 300;
  let maxEnemyLevel = 100;

  if (has('experience_team')) {
    const r = await dbClient.queryOne<{ v: number }>('SELECT MAX(team_level) AS v FROM experience_team');
    if (r?.v) maxCharaLevel = Math.max(1, asNum(r.v) - 1);
  }
  if (has('unit_promotion')) {
    const r = await dbClient.queryOne<{ v: number }>('SELECT MAX(promotion_level) AS v FROM unit_promotion');
    if (r?.v) maxCharaRank = asNum(r.v);
  }
  if (has('unique_equipment_enhance_data')) {
    const r = await dbClient.queryOne<{ v: number }>(
      'SELECT MAX(enhance_level) AS v FROM unique_equipment_enhance_data',
    );
    if (r?.v) maxUniqueEquipmentLevel = asNum(r.v);
  }
  if (has('enemy_parameter')) {
    const r = await dbClient.queryOne<{ v: number }>('SELECT MAX(level) AS v FROM enemy_parameter');
    if (r?.v) maxEnemyLevel = asNum(r.v);
  }

  const hasTalentTable = has('unit_talent');
  const hasConversionTable = has('unit_conversion');
  const hasActualBg = has('actual_unit_background');
  const hasRoleTable = has('unit_role_data');
  const hasRfTable = has('unit_skill_data_rf');

  const unitDataCols = new Set<string>();
  if (has('unit_data')) {
    const colRows = await dbClient.query('PRAGMA table_info(unit_data)');
    for (const r of colRows) {
      if (r.name) unitDataCols.add(String(r.name));
    }
  }
  const hasLimitedColumn = unitDataCols.has('is_limited');
  const hasUnitNameJpColumn = unitDataCols.has('unit_name_jp');

  // 1. Load basic charas
  const selectParts = [
    'ud.unit_id',
    'ud.unit_name',
    hasUnitNameJpColumn ? 'ud.unit_name_jp' : "'' AS unit_name_jp",
    hasLimitedColumn ? 'IFNULL(ud.is_limited, 0) AS is_limited' : '0 AS is_limited',
    'ud.kana',
    'ud.prefab_id',
    'ud.move_speed',
    'ud.search_area_width',
    'ud.atk_type',
    'ud.normal_atk_cast_time',
    'ud.guild_id',
    'ud.comment',
    'ud.start_time',
    'up.age',
    'up.guild',
    'up.race',
    'up.height',
    'up.weight',
    'up.birth_month',
    'up.birth_day',
    'up.blood_type',
    'up.favorite',
    'up.voice',
    'up.catch_copy',
    'up.self_text',
    hasActualBg ? "IFNULL(au.unit_name, ud.unit_name) AS actual_name" : 'ud.unit_name AS actual_name',
    hasTalentTable ? 'IFNULL(ut.talent_id, 0) AS talent_id' : '0 AS talent_id',
    hasConversionTable ? 'IFNULL(uc.unit_id, 0) AS unit_conversion_id' : '0 AS unit_conversion_id',
    hasRoleTable ? 'IFNULL(ur.unit_role_id, 0) AS unit_role_id' : '0 AS unit_role_id',
  ];

  const joins = [
    'FROM unit_data AS ud',
    'JOIN unit_profile AS up ON ud.unit_id = up.unit_id',
    hasTalentTable ? 'LEFT JOIN unit_talent AS ut ON ud.unit_id = ut.unit_id' : '',
    hasActualBg
      ? 'LEFT JOIN actual_unit_background AS au ON substr(ud.unit_id,1,4) = substr(au.unit_id,1,4)'
      : '',
    hasConversionTable
      ? 'LEFT JOIN unit_conversion AS uc ON ud.unit_id = uc.original_unit_id'
      : '',
    hasRoleTable ? 'LEFT JOIN unit_role_data AS ur ON ud.unit_id = ur.unit_id' : '',
  ].filter(Boolean);

  const basicSql = `SELECT ${selectParts.join(', ')} ${joins.join(' ')} WHERE ud.comment <> '' AND ud.unit_id < 400000`;
  const basicRows = await dbClient.query(basicSql);

  // 2. Load Equipments + enhance rates
  const equipEnhanceMap = new Map<number, Property[]>();
  if (has('equipment_enhance_rate')) {
    const enhRows = await dbClient.query('SELECT * FROM equipment_enhance_rate');
    for (const row of enhRows) {
      const id = asNum(row.equipment_id);
      const list = equipEnhanceMap.get(id) ?? [];
      list.push(Property.fromRawRow(row));
      equipEnhanceMap.set(id, list);
    }
  }

  const equipmentMapObj: Record<number, Equipment> = {};
  if (has('equipment_data')) {
    const hasEnhData = has('equipment_enhance_data');
    const hasCraft = has('equipment_craft');
    const eqSql = `
      SELECT a.*
        ${hasEnhData ? ', IFNULL(b.max_equipment_enhance_level, 0) AS max_equipment_enhance_level' : ', 0 AS max_equipment_enhance_level'}
        ${
          hasCraft
            ? `, f.condition_equipment_id_1, f.consume_num_1, f.condition_equipment_id_2, f.consume_num_2,
               f.condition_equipment_id_3, f.consume_num_3, f.condition_equipment_id_4, f.consume_num_4,
               f.condition_equipment_id_5, f.consume_num_5, f.condition_equipment_id_6, f.consume_num_6,
               f.condition_equipment_id_7, f.consume_num_7, f.condition_equipment_id_8, f.consume_num_8,
               f.condition_equipment_id_9, f.consume_num_9, f.condition_equipment_id_10, f.consume_num_10`
            : ''
        }
        , CASE WHEN a.equipment_id > 10000000
            THEN 63 + substr(a.equipment_id,7,2)
            ELSE substr(a.equipment_id,3,1) * 10 + substr(a.equipment_id,6,1) END AS rarity
      FROM equipment_data a
      ${
        hasEnhData
          ? 'LEFT JOIN (SELECT promotion_level, MAX(equipment_enhance_level) AS max_equipment_enhance_level FROM equipment_enhance_data GROUP BY promotion_level) b ON a.promotion_level = b.promotion_level'
          : ''
      }
      ${hasCraft ? 'LEFT JOIN equipment_craft f ON a.equipment_id = f.equipment_id' : ''}
      WHERE a.equipment_id < 113000 OR (a.equipment_id BETWEEN 10000000 AND 11000000)
      ORDER BY rarity DESC, a.require_level DESC, a.equipment_id ASC
    `;
    const eqRows = await dbClient.query(eqSql);
    for (const row of eqRows) {
      const id = asNum(row.equipment_id);
      const craftReqs: CraftRequirement[] = [];
      for (let i = 1; i <= 10; i++) {
        const cid = asNum(row[`condition_equipment_id_${i}`]);
        const cnum = asNum(row[`consume_num_${i}`]);
        if (cid > 0 && cnum > 0) {
          craftReqs.push({ itemId: cid, consumeNum: cnum, isEquipment: cid < 113000 || cid >= 10000000 });
        }
      }
      equipmentMapObj[id] = new Equipment(
        id,
        asStr(row.equipment_name),
        asStr(row.description).replace(/\\n/g, ''),
        asNum(row.promotion_level),
        asNum(row.craft_flg),
        asNum(row.equipment_enhance_point),
        asNum(row.sale_price),
        asNum(row.require_level),
        asNum(row.max_equipment_enhance_level),
        Property.fromRawRow(row),
        equipEnhanceMap.get(id) ?? [],
        '',
        asNum(row.rarity),
        craftReqs,
      );
    }
  }

  const equipmentPieces: Record<number, EquipmentPieceInfo> = {};
  if (has('equipment_data')) {
    const pieceRows = await dbClient.query(
      'SELECT equipment_id, equipment_name FROM equipment_data WHERE (equipment_id BETWEEN 113000 AND 139999) OR equipment_id > 11000000',
    );
    for (const row of pieceRows) {
      const id = asNum(row.equipment_id);
      equipmentPieces[id] = {
        equipmentId: id,
        equipmentName: asStr(row.equipment_name),
      };
    }
  }

  // 3. Load Unique Equipment 1 & 2 + enhance rates
  const ueEnhanceTable = has('unique_equip_enhance_rate')
    ? 'unique_equip_enhance_rate'
    : has('unique_equipment_enhance_rate')
      ? 'unique_equipment_enhance_rate'
      : '';
  const unitUeTable = has('unit_unique_equipment')
    ? 'unit_unique_equipment'
    : has('unit_unique_equip')
      ? 'unit_unique_equip'
      : '';

  const ueEnhanceMap = new Map<number, Property[]>();
  if (ueEnhanceTable) {
    const ueEnhRows = await dbClient.query(`SELECT * FROM ${ueEnhanceTable} ORDER BY min_lv ASC`).catch(() =>
      dbClient.query(`SELECT * FROM ${ueEnhanceTable}`),
    );
    for (const row of ueEnhRows) {
      const id = asNum(row.equipment_id);
      const list = ueEnhanceMap.get(id) ?? [];
      list.push(Property.fromRawRow(row));
      ueEnhanceMap.set(id, list);
    }
  }

  const ue1Map = new Map<number, Equipment>();
  const ue2Map = new Map<number, Equipment>();
  if (has('unique_equipment_data') && unitUeTable) {
    const hasEquipSlot = unitUeTable === 'unit_unique_equipment';
    const ueRows = await dbClient.query(`
      SELECT u.unit_id, ${hasEquipSlot ? 'u.equip_slot' : '1 AS equip_slot'}, e.*
      FROM unique_equipment_data AS e
      JOIN ${unitUeTable} AS u ON e.equipment_id = u.equip_id
    `);
    for (const row of ueRows) {
      const unitId = asNum(row.unit_id);
      const slot = asNum(row.equip_slot, 1);
      const eqId = asNum(row.equipment_id);
      const isUe1 = eqId % 10 === 1 || slot === 1;
      const eq = new Equipment(
        eqId,
        asStr(row.equipment_name),
        asStr(row.description).replace(/\\n/g, ''),
        asNum(row.promotion_level),
        asNum(row.craft_flg),
        asNum(row.equipment_enhance_point),
        asNum(row.sale_price),
        asNum(row.require_level),
        isUe1 ? maxUniqueEquipmentLevel : 5,
        Property.fromRawRow(row),
        ueEnhanceMap.get(eqId) ?? [],
        '',
        0,
      );
      if (slot === 2) {
        ue2Map.set(unitId, eq);
      } else {
        ue1Map.set(unitId, eq);
      }
    }
  }

  // 4. Load Rarity, Story, Promotion Status, Promotion Bonus, Unit Promotion
  const rarityMap = new Map<number, { rarity: number; prop: Property; growth: Property }[]>();
  if (has('unit_rarity')) {
    const rows = await dbClient.query('SELECT * FROM unit_rarity WHERE unit_id < 500000');
    for (const row of rows) {
      const unitId = asNum(row.unit_id);
      const list = rarityMap.get(unitId) ?? [];
      const g = new Property();
      g.hp = asNum(row.hp_growth);
      g.atk = asNum(row.atk_growth);
      g.magicStr = asNum(row.magic_str_growth);
      g.def = asNum(row.def_growth);
      g.magicDef = asNum(row.magic_def_growth);
      g.physicalCritical = asNum(row.physical_critical_growth);
      g.magicCritical = asNum(row.magic_critical_growth);
      g.waveHpRecovery = asNum(row.wave_hp_recovery_growth);
      g.waveEnergyRecovery = asNum(row.wave_energy_recovery_growth);
      g.dodge = asNum(row.dodge_growth);
      g.physicalPenetrate = asNum(row.physical_penetrate_growth);
      g.magicPenetrate = asNum(row.magic_penetrate_growth);
      g.lifeSteal = asNum(row.life_steal_growth);
      g.hpRecoveryRate = asNum(row.hp_recovery_rate_growth);
      g.energyRecoveryRate = asNum(row.energy_recovery_rate_growth);
      g.energyReduceRate = asNum(row.energy_reduce_rate_growth);
      g.accuracy = asNum(row.accuracy_growth);
      list.push({
        rarity: asNum(row.rarity),
        prop: Property.fromRawRow(row),
        growth: g,
      });
      rarityMap.set(unitId, list);
    }
  }

  const storyMap = new Map<number, StoryStatusEntry[]>();
  if (has('chara_story_status')) {
    const rows = await dbClient.query('SELECT * FROM chara_story_status');
    for (const row of rows) {
      const storyId = asNum(row.story_id);
      const storyName = asStr(row.unlock_story_name);
      const prop = new Property();
      for (let i = 1; i <= 5; i++) {
        const stType = asNum(row[`status_type_${i}`]);
        const stRate = asNum(row[`status_rate_${i}`]);
        if (stType > 0 && stRate !== 0) {
          Property.withKeyAndValue(prop, statusTypeToPropertyKey(stType), stRate);
        }
      }
      for (let i = 1; i <= 20; i++) {
        const key = `chara_id_${i}`;
        if (!(key in row)) break;
        const cid = asNum(row[key]);
        if (cid > 0) {
          const list = storyMap.get(cid) ?? [];
          list.push({ storyId, storyName, charaId: cid, property: prop });
          storyMap.set(cid, list);
        }
      }
    }
  }

  const promoStatusMap = new Map<number, Record<number, Property>>();
  if (has('unit_promotion_status')) {
    const rows = await dbClient.query('SELECT * FROM unit_promotion_status WHERE unit_id < 500000');
    for (const row of rows) {
      const unitId = asNum(row.unit_id);
      const lvl = asNum(row.promotion_level);
      const rec = promoStatusMap.get(unitId) ?? {};
      rec[lvl] = Property.fromRawRow(row);
      promoStatusMap.set(unitId, rec);
    }
  }

  const promoBonusMap = new Map<number, Record<number, Property>>();
  if (has('promotion_bonus')) {
    const rows = await dbClient.query('SELECT * FROM promotion_bonus');
    for (const row of rows) {
      const unitId = asNum(row.unit_id);
      const lvl = asNum(row.promotion_level);
      const rec = promoBonusMap.get(unitId) ?? {};
      rec[lvl] = Property.fromRawRow(row);
      promoBonusMap.set(unitId, rec);
    }
  }

  const rankEquipMap = new Map<number, Record<number, Equipment[]>>();
  if (has('unit_promotion')) {
    const rows = await dbClient.query('SELECT * FROM unit_promotion ORDER BY promotion_level DESC');
    for (const row of rows) {
      const unitId = asNum(row.unit_id);
      const lvl = asNum(row.promotion_level);
      const slots: Equipment[] = [];
      for (let i = 1; i <= 6; i++) {
        const eqId = asNum(row[`equip_slot_${i}`]);
        slots.push(equipmentMapObj[eqId] ?? Equipment.empty());
      }
      const rec = rankEquipMap.get(unitId) ?? {};
      rec[lvl] = slots;
      rankEquipMap.set(unitId, rec);
    }
  }

  // 5. Load Skills, Skill Actions, Attack Patterns
  const unitSkillRows = has('unit_skill_data')
    ? await dbClient.query('SELECT * FROM unit_skill_data WHERE unit_id < 500000')
    : [];
  const unitSkillRowMap = new Map<number, Record<string, unknown>>();
  for (const row of unitSkillRows) {
    unitSkillRowMap.set(asNum(row.unit_id), row);
  }

  const rfMap = new Map<number, RawRfSkillRef[]>();
  const extraRfSkillIds: number[] = [];
  if (hasRfTable) {
    const rfRows = await dbClient.query(
      'SELECT skill_id, min_lv, max_lv, rf_skill_id FROM unit_skill_data_rf',
    );
    for (const row of rfRows) {
      const baseId = asNum(row.skill_id);
      const rfSkillId = asNum(row.rf_skill_id);
      if (baseId > 0 && rfSkillId > 0) {
        const list = rfMap.get(baseId) ?? [];
        list.push({
          minLv: asNum(row.min_lv),
          maxLv: asNum(row.max_lv, -1),
          rfSkillId,
        });
        rfMap.set(baseId, list);
        extraRfSkillIds.push(rfSkillId);
      }
    }
  }

  const rawSkillMap = new Map<number, RawSkillRow>();
  if (has('skill_data')) {
    const rows = await dbClient.query(
      'SELECT * FROM skill_data WHERE skill_id < 2000000 OR (skill_id BETWEEN 4000000 AND 5000000)',
    );
    for (const row of rows) {
      const s = buildRawSkillRow(row);
      rawSkillMap.set(s.skill_id, s);
    }
    const missingRfIds = [...new Set(extraRfSkillIds.filter((id) => !rawSkillMap.has(id)))];
    if (missingRfIds.length > 0) {
      const extraRows = await dbClient.query(
        `SELECT * FROM skill_data WHERE skill_id IN (${missingRfIds.join(',')})`,
      );
      for (const row of extraRows) {
        const s = buildRawSkillRow(row);
        rawSkillMap.set(s.skill_id, s);
      }
    }
  }

  const rawActionMap = new Map<number, RawSkillActionRow>();
  if (has('skill_action')) {
    const rows = await dbClient.query(
      'SELECT * FROM skill_action WHERE action_id < 200000000 OR (action_id BETWEEN 400000000 AND 500000000)',
    );
    for (const row of rows) {
      const a = buildRawActionRow(row);
      rawActionMap.set(a.action_id, a);
    }
    const missingActionIds = new Set<number>();
    for (const rfId of extraRfSkillIds) {
      const rfRaw = rawSkillMap.get(rfId);
      if (!rfRaw) continue;
      for (const ref of rfRaw.actionIds) {
        if (ref.actionId > 0 && !rawActionMap.has(ref.actionId)) {
          missingActionIds.add(ref.actionId);
        }
      }
    }
    if (missingActionIds.size > 0) {
      const extraActions = await dbClient.query(
        `SELECT * FROM skill_action WHERE action_id IN (${[...missingActionIds].join(',')})`,
      );
      for (const row of extraActions) {
        const a = buildRawActionRow(row);
        rawActionMap.set(a.action_id, a);
      }
    }
  }

  const attackPatternMap = new Map<number, Record<string, unknown>[]>();
  if (has('unit_attack_pattern')) {
    const rows = await dbClient.query(
      'SELECT * FROM unit_attack_pattern WHERE unit_id < 200000 OR (unit_id BETWEEN 400000 AND 500000) ORDER BY pattern_id',
    );
    for (const row of rows) {
      const uid = asNum(row.unit_id);
      const list = attackPatternMap.get(uid) ?? [];
      list.push(row);
      attackPatternMap.set(uid, list);
    }
  }

  // 6. Load Friendly Minions (referenced by SummonAction)
  const minionMap: Record<number, Minion> = {};
  const minionRows = await dbClient.query(`
    SELECT ud.unit_id, ud.unit_name, ud.prefab_id, ud.move_speed, ud.search_area_width, ud.atk_type, ud.normal_atk_cast_time
    FROM unit_data ud
    WHERE ud.unit_id BETWEEN 400000 AND 499999
  `);
  for (const row of minionRows) {
    const uid = asNum(row.unit_id);
    const skillRow = unitSkillRowMap.get(uid);
    const skills = skillRow ? mapRawSkillList(skillRow, rawSkillMap, rawActionMap) : [];
    const atkType = asNum(row.atk_type, 1);
    const rawPatterns = attackPatternMap.get(uid) ?? [];
    const attackPatterns = rawPatterns.map((pr) =>
      buildAttackPattern(
        asNum(pr.pattern_id),
        uid,
        asNum(pr.loop_start),
        asNum(pr.loop_end),
        extractAttackPatternValues(pr),
        skills,
        atkType,
      ),
    );
    const rProp: Record<number, Property> = {};
    const rGrowth: Record<number, Property> = {};
    for (const r of rarityMap.get(uid) ?? []) {
      rProp[r.rarity] = r.prop;
      rGrowth[r.rarity] = r.growth;
    }
    minionMap[uid] = {
      unitId: uid,
      unitName: asStr(row.unit_name),
      prefabId: asNum(row.prefab_id),
      moveSpeed: asNum(row.move_speed),
      searchAreaWidth: asNum(row.search_area_width),
      atkType,
      normalAttackCastTime: asNum(row.normal_atk_cast_time),
      skills,
      attackPatterns,
      rarityProperty: rProp,
      rarityPropertyGrowth: rGrowth,
      promotionStatus: promoStatusMap.get(uid) ?? {},
    };
  }

  // 7. Assemble Charas
  const charas: Chara[] = [];
  const charaMap: Record<number, Chara> = {};

  for (const row of basicRows) {
    const unitId = asNum(row.unit_id);
    const unitConversionId = asNum(row.unit_conversion_id);
    const unitName = asStr(row.unit_name);
    const voice = asStr(row.voice);
    let age = asStr(row.age);
    // Preserve exact age fixes from RawUnitBasic.java
    if (unitName.startsWith('カスミ') && voice === '水瀬いのり') age = '15';
    if (unitName.startsWith('モニカ') && voice === '辻あゆみ') age = '17';
    if (unitId === 109301) age = '16';

    const searchAreaWidth = asNum(row.search_area_width);
    const position: 1 | 2 | 3 = searchAreaWidth < 300 ? 1 : searchAreaWidth < 600 ? 2 : 3;
    const atkType: 1 | 2 = asNum(row.atk_type) === 2 ? 2 : 1;

    const rarityProperty: Record<number, Property> = {};
    const rarityPropertyGrowth: Record<number, Property> = {};
    let maxRarity = 5;
    for (const r of rarityMap.get(unitId) ?? []) {
      if (r.rarity === 6) maxRarity = 6;
      rarityProperty[r.rarity] = r.prop;
      rarityPropertyGrowth[r.rarity] = r.growth;
    }

    const charaId = Math.trunc(unitId / 100);
    const storyStatusList = storyMap.get(charaId) ?? [];
    const storyProperty = new Property();
    for (const s of storyStatusList) {
      storyProperty.plusEqual(s.property);
    }

    const skillLookupId = unitConversionId !== 0 ? unitConversionId : unitId;
    const skillRow = unitSkillRowMap.get(skillLookupId);
    const skills = skillRow ? mapRawSkillList(skillRow, rawSkillMap, rawActionMap, rfMap) : [];

    const rawPatterns = attackPatternMap.get(skillLookupId) ?? [];
    const attackPatterns = rawPatterns.map((pr) =>
      buildAttackPattern(
        asNum(pr.pattern_id),
        skillLookupId,
        asNum(pr.loop_start),
        asNum(pr.loop_end),
        extractAttackPatternValues(pr),
        skills,
        atkType,
      ),
    );

    const minionIds: number[] = [];
    for (const s of skills) {
      for (const mid of s.summonMinionIds) {
        if (minionMap[mid] && !minionIds.includes(mid)) {
          minionIds.push(mid);
        }
      }
    }

    const startTimeStr = asStr(row.start_time);
    const chara: Chara = {
      unitId,
      unitConversionId,
      charaId,
      prefabId: asNum(row.prefab_id),
      unitName,
      unitNameJp: asStr(row.unit_name_jp),
      actualName: asStr(row.actual_name, unitName),
      kana: asStr(row.kana),
      searchAreaWidth,
      position,
      atkType,
      element: asNum(row.talent_id),
      role: asNum(row.unit_role_id),
      isLimited: asNum(row.is_limited) === 1,
      moveSpeed: asNum(row.move_speed),
      guildId: asNum(row.guild_id),
      normalAtkCastTime: asNum(row.normal_atk_cast_time),
      age,
      guild: asStr(row.guild),
      race: asStr(row.race),
      height: asStr(row.height),
      weight: asStr(row.weight),
      birthMonth: asStr(row.birth_month),
      birthDay: asStr(row.birth_day),
      bloodType: asStr(row.blood_type),
      favorite: asStr(row.favorite),
      voice,
      catchCopy: asStr(row.catch_copy),
      selfText: asStr(row.self_text).replace(/\\n/g, '\n'),
      comment: asStr(row.comment),
      startTime: startTimeStr,
      startTimeMs: parseStartTimeMs(startTimeStr),
      maxCharaLevel,
      maxCharaRank,
      maxUniqueEquipmentLevel,
      maxRarity,
      defaultRarity: maxRarity,
      rarityProperty,
      rarityPropertyGrowth,
      storyStatusList,
      storyProperty,
      promotionStatus: promoStatusMap.get(unitId) ?? {},
      promotionBonus: promoBonusMap.get(unitId) ?? {},
      rankEquipments: rankEquipMap.get(unitId) ?? {},
      uniqueEquipment1: ue1Map.get(unitId) ?? null,
      uniqueEquipment2: ue2Map.get(unitId) ?? null,
      skills,
      attackPatterns,
      minionIds,
      charaProperty: new Property(),
    };

    chara.charaProperty = computeCharaProperty(chara);
    charas.push(chara);
    charaMap[unitId] = chara;
  }

  // Sort default newest first (release date desc, unit_id desc)
  charas.sort((a, b) => b.startTimeMs - a.startTimeMs || b.unitId - a.unitId);

  return {
    charas,
    charaMap,
    minionMap,
    equipmentMap: equipmentMapObj,
    equipmentPieces,
    hasTalentTable,
    hasRoleTable,
    hasLimitedColumn,
    maxCharaLevel,
    maxCharaRank,
    maxUniqueEquipmentLevel,
    maxEnemyLevel,
  };
}
