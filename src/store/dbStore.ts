import { create } from 'zustand';
import { dbClient } from '../db/client';
import type { ServerKey } from '../db/constants';
import type { CachedDbMeta } from '../db/indexedDb';
import {
  checkServerVersion,
  downloadServerDb,
  importLocalDbFile,
  type LoadProgress,
} from '../db/loader';
import type { DbStatusInfo } from '../db/protocol';
import { useSettingsStore } from './settingsStore';

export type DbLoadStatus =
  | 'idle'
  | 'initializing'
  | 'checking'
  | 'downloading'
  | 'decompressing'
  | 'opening'
  | 'ready'
  | 'error';

export interface UpdatePromptState {
  visible: boolean;
  currentVersion: number;
  latestVersion: number;
  server: ServerKey;
}

interface DbState {
  status: DbLoadStatus;
  info: DbStatusInfo | null;
  progress: LoadProgress | null;
  error: string | null;
  cachedMeta: CachedDbMeta[];
  updatePrompt: UpdatePromptState | null;
  updateInfo: {
    checking: boolean;
    latestVersion: number | null;
    hasUpdate: boolean | null;
    error: string | null;
  };

  refreshCachedMeta: () => Promise<void>;
  bootstrap: (server?: ServerKey) => Promise<void>;
  downloadCurrentServer: (serverOverride?: ServerKey) => Promise<void>;
  importFile: (file: File, serverOverride?: ServerKey) => Promise<void>;
  checkUpdate: (silent?: boolean) => Promise<void>;
  dismissUpdatePrompt: () => void;
  clearServerCache: (server: ServerKey) => Promise<void>;
}

const log = (level: 'I' | 'W' | 'E', tag: string, msg: string) => {
  useSettingsStore.getState().addLog(level, tag, msg);
};

export const useDbStore = create<DbState>((set, get) => ({
  status: 'idle',
  info: null,
  progress: null,
  error: null,
  cachedMeta: [],
  updatePrompt: null,
  updateInfo: {
    checking: false,
    latestVersion: null,
    hasUpdate: null,
    error: null,
  },

  refreshCachedMeta: async () => {
    try {
      const cachedMeta = await dbClient.listCachedMeta();
      set({ cachedMeta });
    } catch (err) {
      log('W', 'IndexedDB', err instanceof Error ? err.message : String(err));
    }
  },

  bootstrap: async (serverOverride) => {
    const server = serverOverride ?? useSettingsStore.getState().server;
    set({ status: 'initializing', error: null, progress: null });
    try {
      const result = await dbClient.initFromCache(server);
      await get().refreshCachedMeta();
      if (result.ready) {
        log(
          'I',
          'DB',
          `Loaded ${server} from IndexedDB cache (ver=${result.version || 'local'}, ${(result.sizeBytes / (1024 * 1024)).toFixed(1)} MB, ${result.tableCount} tables, ${result.unitCount} units).`,
        );
        set({ status: 'ready', info: result, error: null });
        // Non-blocking background update check on startup
        if (result.version > 0) {
          void get().checkUpdate(true);
        }
      } else {
        log('I', 'DB', `No cached database found for ${server}.`);
        set({ status: 'idle', info: null, error: null });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      log('E', 'DB', `Failed to initialize cache for ${server}: ${msg}`);
      set({ status: 'error', info: null, error: msg });
    }
  },

  downloadCurrentServer: async (serverOverride) => {
    const settings = useSettingsStore.getState();
    const server = serverOverride ?? settings.server;
    if (serverOverride && serverOverride !== settings.server) {
      settings.setServer(serverOverride);
    }

    set({
      status: 'checking',
      error: null,
      progress: { phase: 'checking', loadedBytes: 0, totalBytes: 0, percent: null },
    });
    log('I', 'Download', `Starting database download for ${server}...`);

    try {
      const info = await downloadServerDb(server, settings.corsProxyUrl, (progress) => {
        set({ status: progress.phase, progress });
      });
      await get().refreshCachedMeta();
      log(
        'I',
        'Download',
        `Downloaded & cached ${server} (ver=${info.version || 'latest'}, ${(info.sizeBytes / (1024 * 1024)).toFixed(1)} MB, ${info.tableCount} tables, ${info.unitCount} units).`,
      );
      set({
        status: 'ready',
        info,
        progress: null,
        error: null,
        updatePrompt: null,
        updateInfo: { checking: false, latestVersion: info.version || null, hasUpdate: false, error: null },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      log('E', 'Download', `Download failed for ${server}: ${msg}`);
      set({ status: 'error', progress: null, error: msg });
    }
  },

  importFile: async (file, serverOverride) => {
    const settings = useSettingsStore.getState();
    const server = serverOverride ?? settings.server;
    if (serverOverride && serverOverride !== settings.server) {
      settings.setServer(serverOverride);
    }

    set({
      status: 'opening',
      error: null,
      progress: { phase: 'opening', loadedBytes: 0, totalBytes: file.size, percent: null },
    });
    log('I', 'Import', `Importing local file "${file.name}" (${(file.size / (1024 * 1024)).toFixed(1)} MB) for ${server}...`);

    try {
      const info = await importLocalDbFile(server, file, (progress) => {
        set({ status: progress.phase, progress });
      });
      await get().refreshCachedMeta();
      log(
        'I',
        'Import',
        `Imported "${file.name}" (compressed=${Boolean(info.wasCompressed)}, ${(info.sizeBytes / (1024 * 1024)).toFixed(1)} MB, ${info.tableCount} tables, ${info.unitCount} units).`,
      );
      set({ status: 'ready', info, progress: null, error: null });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      log('E', 'Import', `Import failed for "${file.name}": ${msg}`);
      set({ status: 'error', progress: null, error: msg });
    }
  },

  checkUpdate: async (silent = false) => {
    const settings = useSettingsStore.getState();
    const server = settings.server;
    const canFetch = server === 'jp_ninon' || settings.corsProxyUrl.trim().length > 0;
    if (!canFetch) {
      if (!silent) {
        set({
          updateInfo: {
            checking: false,
            latestVersion: null,
            hasUpdate: null,
            error: 'CORS Proxy URL is required to check updates for this server.',
          },
        });
      }
      return;
    }

    if (!silent) {
      set({
        updateInfo: { checking: true, latestVersion: null, hasUpdate: null, error: null },
      });
    }
    try {
      const { truthVersion } = await checkServerVersion(server, settings.corsProxyUrl);
      const currentVersion = get().info?.server === server ? get().info?.version ?? 0 : 0;
      const hasUpdate = currentVersion === 0 ? true : truthVersion !== currentVersion;
      log(
        'I',
        'Update',
        `Checked ${server}: latest=${truthVersion}, current=${currentVersion}, hasUpdate=${hasUpdate}.`,
      );
      set({
        updateInfo: {
          checking: false,
          latestVersion: truthVersion,
          hasUpdate,
          error: null,
        },
        ...(silent && hasUpdate && currentVersion > 0
          ? {
              updatePrompt: {
                visible: true,
                currentVersion,
                latestVersion: truthVersion,
                server,
              },
            }
          : {}),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      log(silent ? 'W' : 'E', 'Update', `Version check failed for ${server}: ${msg}`);
      if (!silent) {
        set({
          updateInfo: {
            checking: false,
            latestVersion: null,
            hasUpdate: null,
            error: msg,
          },
        });
      }
    }
  },

  dismissUpdatePrompt: () => {
    set({ updatePrompt: null });
  },

  clearServerCache: async (server) => {
    try {
      await dbClient.clearCache(server);
      await get().refreshCachedMeta();
      log('I', 'Cache', `Cleared cached DB for ${server}.`);
      const current = get().info;
      if (current && current.server === server) {
        set({ status: 'idle', info: null, error: null, progress: null });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      log('E', 'Cache', `Failed to clear cache for ${server}: ${msg}`);
      set({ error: msg });
    }
  },
}));
