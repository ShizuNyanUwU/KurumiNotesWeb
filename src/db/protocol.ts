import type { ServerKey } from './constants';
import type { CachedDbMeta } from './indexedDb';

export interface DbStatusInfo {
  ready: true;
  server: ServerKey;
  version: number;
  sizeBytes: number;
  tableCount: number;
  unitCount: number;
  updatedAt: number;
  source: string;
  fromCache: boolean;
  wasCompressed?: boolean;
}

export interface DbNotReadyInfo {
  ready: false;
}

export type DbInitResult = DbStatusInfo | DbNotReadyInfo;

export type SqlParam = string | number | Uint8Array | null;

export type WorkerRequest =
  | { id: number; type: 'initFromCache'; payload: { server: ServerKey; wasmBaseUrl: string } }
  | {
      id: number;
      type: 'loadBuffer';
      payload: {
        server: ServerKey;
        buffer: ArrayBuffer;
        version: number;
        source: string;
        wasmBaseUrl: string;
      };
    }
  | { id: number; type: 'query'; payload: { sql: string; params?: SqlParam[] } }
  | { id: number; type: 'queryOne'; payload: { sql: string; params?: SqlParam[] } }
  | { id: number; type: 'listTables'; payload: Record<string, never> }
  | { id: number; type: 'listCachedMeta'; payload: Record<string, never> }
  | { id: number; type: 'clearCache'; payload: { server: ServerKey } }
  | { id: number; type: 'getStatus'; payload: Record<string, never> };

export type WorkerResponse =
  | { id: number; ok: true; data: unknown }
  | { id: number; ok: false; error: string }
  | { id: -1; type: 'progress'; phase: 'decompressing' | 'opening' };

export type CachedMetaList = CachedDbMeta[];
