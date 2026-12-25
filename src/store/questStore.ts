import { create } from 'zustand';
import { loadAllQuests } from '../db/queries/quest';
import type { Quest } from '../domain/Quest';
import { useSettingsStore } from './settingsStore';

interface QuestStoreState {
  loadedForKey: string | null;
  loading: boolean;
  error: string | null;
  quests: Quest[];

  ensureLoaded: (dbKey: string) => Promise<void>;
  reset: () => void;
}

export const useQuestStore = create<QuestStoreState>((set, get) => ({
  loadedForKey: null,
  loading: false,
  error: null,
  quests: [],

  ensureLoaded: async (dbKey: string) => {
    if (get().loadedForKey === dbKey || get().loading) return;
    set({ loading: true, error: null });
    const t0 = performance.now();
    try {
      const quests = await loadAllQuests();
      const ms = Math.round(performance.now() - t0);
      useSettingsStore
        .getState()
        .addLog('I', 'Quest', `Loaded ${quests.length} quests with drop tables in ${ms}ms.`);
      set({ loadedForKey: dbKey, loading: false, error: null, quests });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      useSettingsStore.getState().addLog('E', 'Quest', `Failed to load quests: ${msg}`);
      set({ loading: false, error: msg });
    }
  },

  reset: () => {
    set({ loadedForKey: null, loading: false, error: null, quests: [] });
  },
}));
