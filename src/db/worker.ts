/// <reference lib="webworker" />
import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
import initBrotli, { decompress as brotliDecompress } from 'brotli-wasm-web';
import { decompressIfNeeded, isSqliteBuffer } from './detect';
import { deleteCachedDb, listCachedDbMeta, loadCachedDb, saveCachedDb } from './indexedDb';
import type { DbInitResult, DbStatusInfo, SqlParam, WorkerRequest } from './protocol';
import type { ServerKey } from './constants';

let sqlModulePromise: Promise<SqlJsStatic> | null = null;
let brotliInitPromise: Promise<void> | null = null;
let activeDb: Database | null = null;
let activeMeta: Omit<DbStatusInfo, 'ready' | 'fromCache' | 'wasCompressed'> | null = null;

function ensureSql(wasmBaseUrl: string): Promise<SqlJsStatic> {
  if (!sqlModulePromise) {
    sqlModulePromise = initSqlJs({
      locateFile: (file: string) => `${wasmBaseUrl}${file}`,
    }).catch((err) => {
      sqlModulePromise = null;
      throw err;
    });
  }
  return sqlModulePromise;
}

function ensureBrotli(wasmBaseUrl: string): Promise<void> {
  if (!brotliInitPromise) {
    brotliInitPromise = initBrotli(`${wasmBaseUrl}brotli_wasm_bg.wasm`)
      .then(() => undefined)
      .catch((err) => {
        brotliInitPromise = null;
        throw err;
      });
  }
  return brotliInitPromise;
}

function inspectDatabase(db: Database): { tableCount: number; unitCount: number } {
  let tableCount = 0;
  let unitCount = 0;

  try {
    const stmt = db.prepare("SELECT COUNT(*) AS cnt FROM sqlite_master WHERE type = 'table'");
    if (stmt.step()) {
      const row = stmt.getAsObject();
      tableCount = Number(row.cnt ?? 0);
    }
    stmt.free();
  } catch {
    tableCount = 0;
  }

  try {
    const stmt = db.prepare('SELECT COUNT(*) AS cnt FROM unit_data');
    if (stmt.step()) {
      const row = stmt.getAsObject();
      unitCount = Number(row.cnt ?? 0);
    }
    stmt.free();
  } catch {
    unitCount = 0;
  }

  return { tableCount, unitCount };
}

function openSqliteBytes(sql: SqlJsStatic, sqliteBytes: Uint8Array): Database {
  if (activeDb) {
    activeDb.close();
    activeDb = null;
  }
  const db = new sql.Database(sqliteBytes);
  activeDb = db;
  return db;
}

function runQuery(sqlText: string, params?: SqlParam[]): Record<string, unknown>[] {
  if (!activeDb) {
    throw new Error('Database is not loaded.');
  }
  const stmt = activeDb.prepare(sqlText);
  try {
    if (params && params.length > 0) {
      stmt.bind(params);
    }
    const rows: Record<string, unknown>[] = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject() as Record<string, unknown>);
    }
    return rows;
  } finally {
    stmt.free();
  }
}

function emitProgress(phase: 'decompressing' | 'opening') {
  self.postMessage({ id: -1, type: 'progress', phase });
}

async function handleRequest(req: WorkerRequest): Promise<unknown> {
  switch (req.type) {
    case 'initFromCache': {
      const { server, wasmBaseUrl } = req.payload;
      const cached = await loadCachedDb(server);
      if (!cached) {
        return { ready: false } satisfies DbInitResult;
      }
      const sql = await ensureSql(wasmBaseUrl);
      // Copy slice before passing to sql.js so cached record buffer stays untouched
      const bytes = new Uint8Array(cached.bytes.slice(0));
      const db = openSqliteBytes(sql, bytes);
      const { tableCount, unitCount } = inspectDatabase(db);
      activeMeta = {
        server,
        version: cached.version,
        sizeBytes: cached.sizeBytes,
        tableCount,
        unitCount,
        updatedAt: cached.updatedAt,
        source: cached.source,
      };
      return {
        ready: true,
        ...activeMeta,
        fromCache: true,
      } satisfies DbStatusInfo;
    }

    case 'loadBuffer': {
      const { server, buffer, version, source, wasmBaseUrl } = req.payload;
      const rawBytes = new Uint8Array(buffer);

      let sqliteBytes: Uint8Array;
      let wasCompressed = false;
      if (isSqliteBuffer(rawBytes)) {
        sqliteBytes = rawBytes;
      } else {
        emitProgress('decompressing');
        await ensureBrotli(wasmBaseUrl);
        const res = decompressIfNeeded(rawBytes, (compressed) => brotliDecompress(compressed));
        sqliteBytes = res.sqliteBytes;
        wasCompressed = res.wasCompressed;
      }

      emitProgress('opening');
      const sql = await ensureSql(wasmBaseUrl);
      // Make an independent copy for IndexedDB storage (sql.js may hold a view)
      const cacheCopy = sqliteBytes.slice().buffer;
      const db = openSqliteBytes(sql, sqliteBytes);
      const { tableCount, unitCount } = inspectDatabase(db);

      if (tableCount === 0) {
        db.close();
        activeDb = null;
        throw new Error('The SQLite file contains no tables.');
      }

      const updatedAt = Date.now();
      await saveCachedDb({
        server,
        bytes: cacheCopy,
        version,
        sizeBytes: cacheCopy.byteLength,
        updatedAt,
        source,
      });

      activeMeta = {
        server,
        version,
        sizeBytes: cacheCopy.byteLength,
        tableCount,
        unitCount,
        updatedAt,
        source,
      };

      return {
        ready: true,
        ...activeMeta,
        fromCache: false,
        wasCompressed,
      } satisfies DbStatusInfo;
    }

    case 'query': {
      return runQuery(req.payload.sql, req.payload.params);
    }

    case 'queryOne': {
      const rows = runQuery(req.payload.sql, req.payload.params);
      return rows.length > 0 ? rows[0] : null;
    }

    case 'listTables': {
      if (!activeDb) return [];
      const rows = runQuery(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
      );
      return rows.map((r) => String(r.name ?? ''));
    }

    case 'listCachedMeta': {
      return listCachedDbMeta();
    }

    case 'clearCache': {
      const server: ServerKey = req.payload.server;
      await deleteCachedDb(server);
      if (activeMeta && activeMeta.server === server) {
        if (activeDb) {
          activeDb.close();
          activeDb = null;
        }
        activeMeta = null;
      }
      return true;
    }

    case 'getStatus': {
      if (!activeDb || !activeMeta) {
        return { ready: false } satisfies DbInitResult;
      }
      return {
        ready: true,
        ...activeMeta,
        fromCache: true,
      } satisfies DbStatusInfo;
    }

    default: {
      throw new Error(`Unknown worker request type.`);
    }
  }
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const req = event.data;
  try {
    const data = await handleRequest(req);
    self.postMessage({ id: req.id, ok: true, data });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    self.postMessage({ id: req.id, ok: false, error: message });
  }
};
