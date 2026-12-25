import type { Chara } from './Chara';
import type { Equipment } from './Equipment';

export interface PieceLookup {
  equipmentId: number;
  equipmentName: string;
}

export interface CraftNode {
  itemId: number;
  name: string;
  count: number;
  isEquipment: boolean;
  children: CraftNode[];
}

export interface LeafMaterial {
  itemId: number;
  name: string;
  count: number;
  isEquipment: boolean;
}

export interface EquipmentUsageEntry {
  chara: Chara;
  count: number;
  ranks: number[];
}

export function getCraftItemName(
  itemId: number,
  equipmentMap: Record<number, Equipment>,
  pieceMap: Record<number, PieceLookup>,
): string {
  return (
    equipmentMap[itemId]?.equipmentName ||
    pieceMap[itemId]?.equipmentName ||
    `#${itemId}`
  );
}

export function buildCraftTree(
  equipmentId: number,
  equipmentMap: Record<number, Equipment>,
  pieceMap: Record<number, PieceLookup>,
  count = 1,
  visited = new Set<number>(),
): CraftNode {
  const eq = equipmentMap[equipmentId];
  const isEquipment = Boolean(eq);
  const name = getCraftItemName(equipmentId, equipmentMap, pieceMap);

  if (!eq || eq.craftFlg !== 1 || eq.craftRequirements.length === 0 || visited.has(equipmentId)) {
    return {
      itemId: equipmentId,
      name,
      count,
      isEquipment,
      children: [],
    };
  }

  const nextVisited = new Set(visited);
  nextVisited.add(equipmentId);

  const children = eq.craftRequirements.map((req) =>
    buildCraftTree(req.itemId, equipmentMap, pieceMap, req.consumeNum * count, nextVisited),
  );

  return {
    itemId: equipmentId,
    name,
    count,
    isEquipment,
    children,
  };
}

/**
 * Aggregates all base leaf materials needed to craft 1 copy of equipmentId.
 * Properly multiplies quantities across nested craft sub-trees (fixing the bug in Android Equipment.kt).
 */
export function getLeafMaterials(
  equipmentId: number,
  equipmentMap: Record<number, Equipment>,
  pieceMap: Record<number, PieceLookup>,
): LeafMaterial[] {
  const eq = equipmentMap[equipmentId];
  if (!eq || eq.craftFlg !== 1 || eq.craftRequirements.length === 0) {
    return [];
  }

  const totals = new Map<number, LeafMaterial>();

  const collect = (itemId: number, qty: number, visited: Set<number>) => {
    const curEq = equipmentMap[itemId];
    if (
      !curEq ||
      curEq.craftFlg !== 1 ||
      curEq.craftRequirements.length === 0 ||
      visited.has(itemId)
    ) {
      const existing = totals.get(itemId);
      if (existing) {
        existing.count += qty;
      } else {
        totals.set(itemId, {
          itemId,
          name: getCraftItemName(itemId, equipmentMap, pieceMap),
          count: qty,
          isEquipment: Boolean(curEq),
        });
      }
      return;
    }

    const nextVisited = new Set(visited);
    nextVisited.add(itemId);
    for (const req of curEq.craftRequirements) {
      collect(req.itemId, qty * req.consumeNum, nextVisited);
    }
  };

  const rootVisited = new Set<number>([equipmentId]);
  for (const req of eq.craftRequirements) {
    collect(req.itemId, req.consumeNum, rootVisited);
  }

  return [...totals.values()].sort((a, b) => b.count - a.count || a.itemId - b.itemId);
}

/** Builds reverse index: equipmentId -> playable characters using it, total count & rank list. */
export function buildEquipmentUsageMap(charas: Chara[]): Record<number, EquipmentUsageEntry[]> {
  const map = new Map<number, Map<number, { chara: Chara; count: number; ranks: Set<number> }>>();

  for (const chara of charas) {
    for (const [rankStr, equips] of Object.entries(chara.rankEquipments)) {
      const rank = Number(rankStr);
      for (const eq of equips) {
        if (!eq || eq.equipmentId === 999999) continue;
        let byChara = map.get(eq.equipmentId);
        if (!byChara) {
          byChara = new Map();
          map.set(eq.equipmentId, byChara);
        }
        let entry = byChara.get(chara.unitId);
        if (!entry) {
          entry = { chara, count: 0, ranks: new Set() };
          byChara.set(chara.unitId, entry);
        }
        entry.count += 1;
        entry.ranks.add(rank);
      }
    }
  }

  const out: Record<number, EquipmentUsageEntry[]> = {};
  for (const [eqId, byChara] of map.entries()) {
    out[eqId] = [...byChara.values()]
      .map((e) => ({
        chara: e.chara,
        count: e.count,
        ranks: [...e.ranks].sort((a, b) => b - a),
      }))
      .sort((a, b) => b.count - a.count || a.chara.unitId - b.chara.unitId);
  }
  return out;
}
