import { create } from 'zustand';
import {
  clearPveQueryCache,
  loadAbyssSeasonDetail,
  loadAbyssSeasons,
  loadCalendarEvents,
  loadClanBattlePeriods,
  loadClanBattlePhases,
  loadDeepQuestAreas,
  loadDeepQuestsByArea,
  loadDungeons,
  loadHatsuneEvents,
  loadLabyrinthWavesByType,
  loadSecretDungeons,
  loadSpEvents,
} from '../db/queries/pve';
import type { CalendarEvent } from '../domain/CalendarBuilder';
import type {
  AbyssBattleEntry,
  AbyssSeason,
  ClanBattlePeriod,
  ClanBattlePhase,
  DeepQuestArea,
  DeepQuestEntry,
  DungeonEntry,
  HatsuneEvent,
  LabyrinthQuestType,
  LabyrinthWaveEntry,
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
  deepQuestAreas: DeepQuestArea[] | null;
  deepQuestsByArea: Record<number, DeepQuestEntry[]>;
  abyssSeasons: AbyssSeason[] | null;
  abyssDetailsBySeason: Record<number, AbyssBattleEntry[]>;
  labyrinthByType: Partial<Record<LabyrinthQuestType, LabyrinthWaveEntry[]>>;

  loadingKey: string | null;
  error: string | null;

  ensureClanBattlePeriods: (limit: boolean) => Promise<void>;
  ensureClanBattlePhases: (clanBattleId: number) => Promise<ClanBattlePhase[]>;
  ensureDungeons: () => Promise<void>;
  ensureSecretDungeons: () => Promise<void>;
  ensureHatsuneEvents: () => Promise<void>;
  ensureSpEvents: () => Promise<void>;
  ensureCalendarEvents: () => Promise<void>;
  ensureDeepQuestAreas: () => Promise<DeepQuestArea[]>;
  ensureDeepQuestsByArea: (areaId: number) => Promise<DeepQuestEntry[]>;
  ensureAbyssSeasons: () => Promise<AbyssSeason[]>;
  ensureAbyssSeasonDetail: (abyssId: number) => Promise<AbyssBattleEntry[]>;
  ensureLabyrinthByType: (questType: LabyrinthQuestType) => Promise<LabyrinthWaveEntry[]>;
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
  deepQuestAreas: null,
  deepQuestsByArea: {},
  abyssSeasons: null,
  abyssDetailsBySeason: {},
  labyrinthByType: {},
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

  ensureDeepQuestAreas: async () => {
    const cached = get().deepQuestAreas;
    if (cached) return cached;
    set({ loadingKey: 'deep-areas', error: null });
    try {
      const areas = await loadDeepQuestAreas();
      set({ deepQuestAreas: areas, loadingKey: null });
      return areas;
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e), loadingKey: null });
      return [];
    }
  },

  ensureDeepQuestsByArea: async (areaId) => {
    const cached = get().deepQuestsByArea[areaId];
    if (cached) return cached;
    set({ loadingKey: `deep-${areaId}`, error: null });
    try {
      const quests = await loadDeepQuestsByArea(areaId);
      set((s) => ({
        deepQuestsByArea: { ...s.deepQuestsByArea, [areaId]: quests },
        loadingKey: null,
      }));
      return quests;
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e), loadingKey: null });
      return [];
    }
  },

  ensureAbyssSeasons: async () => {
    const cached = get().abyssSeasons;
    if (cached) return cached;
    set({ loadingKey: 'abyss-seasons', error: null });
    try {
      const seasons = await loadAbyssSeasons();
      set({ abyssSeasons: seasons, loadingKey: null });
      return seasons;
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e), loadingKey: null });
      return [];
    }
  },

  ensureAbyssSeasonDetail: async (abyssId) => {
    const cached = get().abyssDetailsBySeason[abyssId];
    if (cached) return cached;
    set({ loadingKey: `abyss-${abyssId}`, error: null });
    try {
      const entries = await loadAbyssSeasonDetail(abyssId);
      set((s) => ({
        abyssDetailsBySeason: { ...s.abyssDetailsBySeason, [abyssId]: entries },
        loadingKey: null,
      }));
      return entries;
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e), loadingKey: null });
      return [];
    }
  },

  ensureLabyrinthByType: async (questType) => {
    const cached = get().labyrinthByType[questType];
    if (cached) return cached;
    set({ loadingKey: `lab-${questType}`, error: null });
    try {
      const waves = await loadLabyrinthWavesByType(questType);
      set((s) => ({
        labyrinthByType: { ...s.labyrinthByType, [questType]: waves },
        loadingKey: null,
      }));
      return waves;
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e), loadingKey: null });
      return [];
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
      deepQuestAreas: null,
      deepQuestsByArea: {},
      abyssSeasons: null,
      abyssDetailsBySeason: {},
      labyrinthByType: {},
      loadingKey: null,
      error: null,
    });
  },
}));
