import type { ServerKey } from './constants';

export interface CachedDbRecord {
  server: ServerKey;
  bytes: ArrayBuffer;
  version: number;
  sizeBytes: number;
  updatedAt: number;
  source: string;
}

export interface CachedDbMeta {
  server: ServerKey;
  version: number;
  sizeBytes: number;
  updatedAt: number;
  source: string;
}

const DB_NAME = 'kuruminote_web_db';
const DB_VERSION = 1;
const STORE_NAME = 'databases';

function openIdb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'server' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB.'));
    request.onblocked = () =>
      reject(new Error('IndexedDB is blocked by another open tab. Please close other tabs and retry.'));
  });
}

export async function saveCachedDb(record: CachedDbRecord): Promise<void> {
  const db = await openIdb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(record);
      req.onerror = () => reject(req.error ?? new Error('Failed to write DB record to IndexedDB.'));
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted.'));
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed.'));
    });
  } finally {
    db.close();
  }
}

export async function loadCachedDb(server: ServerKey): Promise<CachedDbRecord | null> {
  const db = await openIdb();
  try {
    return await new Promise<CachedDbRecord | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(server);
      req.onsuccess = () => resolve((req.result as CachedDbRecord | undefined) ?? null);
      req.onerror = () => reject(req.error ?? new Error('Failed to read DB record from IndexedDB.'));
    });
  } finally {
    db.close();
  }
}

export async function deleteCachedDb(server: ServerKey): Promise<void> {
  const db = await openIdb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(server);
      req.onerror = () => reject(req.error ?? new Error('Failed to delete DB record from IndexedDB.'));
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error ?? new Error('IndexedDB delete transaction aborted.'));
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB delete transaction failed.'));
    });
  } finally {
    db.close();
  }
}

export async function listCachedDbMeta(): Promise<CachedDbMeta[]> {
  const db = await openIdb();
  try {
    return await new Promise<CachedDbMeta[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.openCursor();
      const results: CachedDbMeta[] = [];
      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) {
          resolve(results);
          return;
        }
        const val = cursor.value as CachedDbRecord;
        results.push({
          server: val.server,
          version: val.version,
          sizeBytes: val.sizeBytes,
          updatedAt: val.updatedAt,
          source: val.source,
        });
        cursor.continue();
      };
      req.onerror = () => reject(req.error ?? new Error('Failed to list cached databases.'));
    });
  } finally {
    db.close();
  }
}
