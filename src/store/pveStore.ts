import { create } from 'zustand';
import {
  clearPveQueryCache,
  loadCalendarEvents,
  loadClanBattlePeriods,
  loadClanBattlePhases,
  loadDungeons,
  loadHatsuneEvents,
  loadSecretDungeons,
  loadSpEvents,
} from '../db/queries/pve';
import type { CalendarEvent } from '../domain/CalendarBuilder';
import type {
  ClanBattlePeriod,
  ClanBattlePhase,
  DungeonEntry,
  HatsuneEvent,
  SecretDungeonSchedule,
  SpEventEntry,
} from '../domain/PveModes';

interface PveState {
  clanBattlePeriods: ClanBattlePeriod[] | null;
  clanBattleLimitApplied: boolean | null;
  clanBattlePhasesById: Record<number, ClanBattlePhase[]>;
  dungeons: DungeonEntry[] | null;
  secretDungeons: SecretDungeonSchedule[] | null;
  hatsuneEvents: HatsuneEvent[] | null;
  spEvents: SpEventEntry[] | null;
  calendarEvents: CalendarEvent[] | null;

  loadingKey: string | null;
  error: string | null;

  ensureClanBattlePeriods: (limit: boolean) => Promise<void>;
  ensureClanBattlePhases: (clanBattleId: number) => Promise<ClanBattlePhase[]>;
  ensureDungeons: () => Promise<void>;
  ensureSecretDungeons: () => Promise<void>;
  ensureHatsuneEvents: () => Promise<void>;
  ensureSpEvents: () => Promise<void>;
  ensureCalendarEvents: () => Promise<void>;
  reset: () => void;
}

export const usePveStore = create<PveState>((set, get) => ({
  clanBattlePeriods: null,
  clanBattleLimitApplied: null,
  clanBattlePhasesById: {},
  dungeons: null,
  secretDungeons: null,
  hatsuneEvents: null,
  spEvents: null,
  calendarEvents: null,
  loadingKey: null,
  error: null,

  ensureClanBattlePeriods: async (limit) => {
    const state = get();
    if (state.clanBattlePeriods && state.clanBattleLimitApplied === limit) return;
    set({ loadingKey: 'cb-periods', error: null });
    try {
      const periods = await loadClanBattlePeriods(limit);
      set({
        clanBattlePeriods: periods,
        clanBattleLimitApplied: limit,
        loadingKey: null,
      });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : String(e),
        loadingKey: null,
      });
    }
  },

  ensureClanBattlePhases: async (clanBattleId) => {
    const cached = get().clanBattlePhasesById[clanBattleId];
    if (cached) return cached;
    set({ loadingKey: `cb-${clanBattleId}`, error: null });
    try {
      const phases = await loadClanBattlePhases(clanBattleId);
      set((s) => ({
        clanBattlePhasesById: { ...s.clanBattlePhasesById, [clanBattleId]: phases },
        loadingKey: null,
      }));
      return phases;
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : String(e),
        loadingKey: null,
      });
      return [];
    }
  },

  ensureDungeons: async () => {
    if (get().dungeons) return;
    set({ loadingKey: 'dungeons', error: null });
    try {
      const data = await loadDungeons();
      set({ dungeons: data, loadingKey: null });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e), loadingKey: null });
    }
  },

  ensureSecretDungeons: async () => {
    if (get().secretDungeons) return;
    set({ loadingKey: 'secret-dungeons', error: null });
    try {
      const data = await loadSecretDungeons();
      set({ secretDungeons: data, loadingKey: null });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e), loadingKey: null });
    }
  },

  ensureHatsuneEvents: async () => {
    if (get().hatsuneEvents) return;
    set({ loadingKey: 'hatsune', error: null });
    try {
      const data = await loadHatsuneEvents();
      set({ hatsuneEvents: data, loadingKey: null });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e), loadingKey: null });
    }
  },

  ensureSpEvents: async () => {
    if (get().spEvents) return;
    set({ loadingKey: 'sp-events', error: null });
    try {
      const data = await loadSpEvents();
      set({ spEvents: data, loadingKey: null });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e), loadingKey: null });
    }
  },

  ensureCalendarEvents: async () => {
    if (get().calendarEvents) return;
    set({ loadingKey: 'calendar', error: null });
    try {
      const data = await loadCalendarEvents();
      set({ calendarEvents: data, loadingKey: null });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e), loadingKey: null });
    }
  },

  reset: () => {
    clearPveQueryCache();
    set({
      clanBattlePeriods: null,
      clanBattleLimitApplied: null,
      clanBattlePhasesById: {},
      dungeons: null,
      secretDungeons: null,
      hatsuneEvents: null,
      spEvents: null,
      calendarEvents: null,
      loadingKey: null,
      error: null,
    });
  },
}));
