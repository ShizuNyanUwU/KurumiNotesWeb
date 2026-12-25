import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ServerKey } from '../db/constants';
import { API_URL } from '../db/constants';
import type { Locale } from '../i18n/webStrings';

export type ThemeMode = 'system' | 'light' | 'dark';

/** Default app icon: Kurumi (Stage) — unit_id 121301, rarity 3..5 => 121331. */
export const DEFAULT_APP_ICON_ID = 121331;

export interface LogEntry {
  id: string;
  time: string;
  level: 'I' | 'W' | 'E';
  tag: string;
  message: string;
}

interface SettingsState {
  server: ServerKey;
  language: Locale;
  expressionStyle: 0 | 1 | 2;
  limitClanBattleNum: boolean;
  theme: ThemeMode;
  corsProxyUrl: string;
  imageCdnBase: string;
  appIconId: number;
  lastEquipmentIds: number[];
  logs: LogEntry[];

  setServer: (server: ServerKey) => void;
  setLanguage: (language: Locale) => void;
  setExpressionStyle: (style: 0 | 1 | 2) => void;
  setLimitClanBattleNum: (limit: boolean) => void;
  setTheme: (theme: ThemeMode) => void;
  setCorsProxyUrl: (url: string) => void;
  setImageCdnBase: (url: string) => void;
  setAppIconId: (iconId: number) => void;
  setLastEquipmentIds: (ids: number[]) => void;
  addLog: (level: 'I' | 'W' | 'E', tag: string, message: string) => void;
  clearLogs: () => void;
}

const MAX_LOGS = 200;

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      server: 'jp_ninon',
      language: 'en',
      expressionStyle: 0,
      limitClanBattleNum: true,
      theme: 'system',
      corsProxyUrl: '',
      imageCdnBase: API_URL,
      appIconId: DEFAULT_APP_ICON_ID,
      lastEquipmentIds: [],
      logs: [],

      setServer: (server) => set({ server }),
      setLanguage: (language) => set({ language }),
      setExpressionStyle: (expressionStyle) => set({ expressionStyle }),
      setLimitClanBattleNum: (limitClanBattleNum) => set({ limitClanBattleNum }),
      setTheme: (theme) => set({ theme }),
      setCorsProxyUrl: (corsProxyUrl) => set({ corsProxyUrl }),
      setImageCdnBase: (imageCdnBase) => set({ imageCdnBase }),
      setAppIconId: (appIconId) => set({ appIconId }),
      setLastEquipmentIds: (lastEquipmentIds) => set({ lastEquipmentIds }),
      addLog: (level, tag, message) =>
        set((state) => {
          const entry: LogEntry = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            time: new Date().toISOString(),
            level,
            tag,
            message,
          };
          const next = [entry, ...state.logs];
          if (next.length > MAX_LOGS) {
            next.length = MAX_LOGS;
          }
          return { logs: next };
        }),
      clearLogs: () => set({ logs: [] }),
    }),
    {
      name: 'kuruminote_web_settings_v1',
    },
  ),
);
