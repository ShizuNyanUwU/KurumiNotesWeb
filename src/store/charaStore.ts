import { create } from 'zustand';
import { loadCharaBundle, type EquipmentPieceInfo, type LoadedCharaBundle } from '../db/queries/chara';
import type { Chara, Minion } from '../domain/Chara';
import type { Equipment } from '../domain/Equipment';
import { buildEquipmentUsageMap, type EquipmentUsageEntry } from '../domain/EquipmentCraft';
import { useSettingsStore } from './settingsStore';

interface CharaStoreState {
  loadedForKey: string | null;
  loading: boolean;
  error: string | null;
  charas: Chara[];
  charaMap: Record<number, Chara>;
  minionMap: Record<number, Minion>;
  equipmentMap: Record<number, Equipment>;
  equipmentList: Equipment[];
  equipmentPieces: Record<number, EquipmentPieceInfo>;
  equipmentUsageMap: Record<number, EquipmentUsageEntry[]>;
  hasTalentTable: boolean;
  hasRoleTable: boolean;
  hasLimitedColumn: boolean;
  maxCharaLevel: number;
  maxCharaRank: number;
  maxUniqueEquipmentLevel: number;
  maxEnemyLevel: number;

  loadForDb: (dbKey: string) => Promise<void>;
  reset: () => void;
}

export const useCharaStore = create<CharaStoreState>((set, get) => ({
  loadedForKey: null,
  loading: false,
  error: null,
  charas: [],
  charaMap: {},
  minionMap: {},
  equipmentMap: {},
  equipmentList: [],
  equipmentPieces: {},
  equipmentUsageMap: {},
  hasTalentTable: false,
  hasRoleTable: false,
  hasLimitedColumn: false,
  maxCharaLevel: 100,
  maxCharaRank: 30,
  maxUniqueEquipmentLevel: 300,
  maxEnemyLevel: 100,

  loadForDb: async (dbKey: string) => {
    if (get().loadedForKey === dbKey || get().loading) return;
    set({ loading: true, error: null });
    const t0 = performance.now();
    try {
      const bundle: LoadedCharaBundle = await loadCharaBundle();
      const equipmentList = Object.values(bundle.equipmentMap).sort(
        (a, b) =>
          b.rarity - a.rarity ||
          b.requireLevel - a.requireLevel ||
          a.equipmentId - b.equipmentId,
      );
      const equipmentUsageMap = buildEquipmentUsageMap(bundle.charas);
      const ms = Math.round(performance.now() - t0);
      useSettingsStore
        .getState()
        .addLog(
          'I',
          'Chara',
          `Loaded ${bundle.charas.length} playable characters, ${Object.keys(bundle.minionMap).length} minions, ${equipmentList.length} equipments in ${ms}ms.`,
        );
      set({
        loadedForKey: dbKey,
        loading: false,
        error: null,
        charas: bundle.charas,
        charaMap: bundle.charaMap,
        minionMap: bundle.minionMap,
        equipmentMap: bundle.equipmentMap,
        equipmentList,
        equipmentPieces: bundle.equipmentPieces,
        equipmentUsageMap,
        hasTalentTable: bundle.hasTalentTable,
        hasRoleTable: bundle.hasRoleTable,
        hasLimitedColumn: bundle.hasLimitedColumn,
        maxCharaLevel: bundle.maxCharaLevel,
        maxCharaRank: bundle.maxCharaRank,
        maxUniqueEquipmentLevel: bundle.maxUniqueEquipmentLevel,
        maxEnemyLevel: bundle.maxEnemyLevel,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      useSettingsStore.getState().addLog('E', 'Chara', `Failed to load characters: ${msg}`);
      set({ loading: false, error: msg });
    }
  },

  reset: () => {
    set({
      loadedForKey: null,
      loading: false,
      error: null,
      charas: [],
      charaMap: {},
      minionMap: {},
      equipmentMap: {},
      equipmentList: [],
      hasRoleTable: false,
      hasLimitedColumn: false,
      equipmentPieces: {},
      equipmentUsageMap: {},
      hasTalentTable: false,
    });
  },
}));
