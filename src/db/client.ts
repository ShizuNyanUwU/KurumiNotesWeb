import type { DbInitResult, SqlParam, WorkerRequest, WorkerResponse } from './protocol';
import type { ServerKey } from './constants';
import type { CachedDbMeta } from './indexedDb';

function getWasmBaseUrl(): string {
  // Resolve safely from origin + pathname (works with Vite `base: './'`, HashRouter, and subpaths).
  return new URL('./wasm/', `${window.location.origin}${window.location.pathname}`).href;
}

interface PendingCall {
  resolve: (value: unknown) => void;
  reject: (err: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

const DEFAULT_RPC_TIMEOUT_MS = 30_000;
const LOAD_BUFFER_TIMEOUT_MS = 120_000;

export type WorkerProgressHandler = (phase: 'decompressing' | 'opening') => void;

class DbClient {
  private worker: Worker | null = null;
  private nextId = 1;
  private pending = new Map<number, PendingCall>();
  private progressHandler: WorkerProgressHandler | null = null;

  private resetWorker(error: Error): void {
    for (const [, call] of this.pending) {
      clearTimeout(call.timer);
      call.reject(error);
    }
    this.pending.clear();
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }

  private ensureWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker(new URL('./worker.ts', import.meta.url), {
        type: 'module',
      });
      this.worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
        const msg = event.data;
        if ('type' in msg) {
          this.progressHandler?.(msg.phase);
          return;
        }
        const entry = this.pending.get(msg.id);
        if (!entry) return;
        clearTimeout(entry.timer);
        this.pending.delete(msg.id);
        if (msg.ok) {
          entry.resolve(msg.data);
        } else {
          entry.reject(new Error(msg.error));
        }
      };
      this.worker.onerror = (err) => {
        const error = new Error(err.message || 'Database worker encountered an unexpected error.');
        this.resetWorker(error);
      };
      this.worker.onmessageerror = () => {
        this.resetWorker(new Error('Failed to deserialize message from database worker.'));
      };
    }
    return this.worker;
  }

  private call<T>(
    type: WorkerRequest['type'],
    payload: WorkerRequest['payload'],
    transfer?: Transferable[],
    timeoutMs = DEFAULT_RPC_TIMEOUT_MS,
  ): Promise<T> {
    const worker = this.ensureWorker();
    const id = this.nextId++;
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        if (!this.pending.has(id)) return;
        this.resetWorker(
          new Error(`Database worker timed out after ${Math.round(timeoutMs / 1000)}s (${type}).`),
        );
      }, timeoutMs);

      this.pending.set(id, {
        resolve: resolve as (v: unknown) => void,
        reject,
        timer,
      });
      const message = { id, type, payload } as WorkerRequest;
      try {
        if (transfer && transfer.length > 0) {
          worker.postMessage(message, transfer);
        } else {
          worker.postMessage(message);
        }
      } catch (err) {
        clearTimeout(timer);
        this.pending.delete(id);
        reject(err instanceof Error ? err : new Error(String(err)));
      }
    });
  }

  setProgressHandler(handler: WorkerProgressHandler | null): void {
    this.progressHandler = handler;
  }

  async initFromCache(server: ServerKey): Promise<DbInitResult> {
    return this.call<DbInitResult>('initFromCache', {
      server,
      wasmBaseUrl: getWasmBaseUrl(),
    });
  }

  async loadBuffer(
    server: ServerKey,
    buffer: ArrayBuffer,
    version: number,
    source: string,
    onProgress?: WorkerProgressHandler,
  ): Promise<DbInitResult> {
    const prev = this.progressHandler;
    if (onProgress) this.progressHandler = onProgress;
    try {
      return await this.call<DbInitResult>(
        'loadBuffer',
        {
          server,
          buffer,
          version,
          source,
          wasmBaseUrl: getWasmBaseUrl(),
        },
        [buffer],
        LOAD_BUFFER_TIMEOUT_MS,
      );
    } finally {
      this.progressHandler = prev;
    }
  }

  async query<T = Record<string, unknown>>(sql: string, params?: SqlParam[]): Promise<T[]> {
    return this.call<T[]>('query', { sql, params });
  }

  async queryOne<T = Record<string, unknown>>(sql: string, params?: SqlParam[]): Promise<T | null> {
    return this.call<T | null>('queryOne', { sql, params });
  }

  async listTables(): Promise<string[]> {
    return this.call<string[]>('listTables', {});
  }

  async listCachedMeta(): Promise<CachedDbMeta[]> {
    return this.call<CachedDbMeta[]>('listCachedMeta', {});
  }

  async clearCache(server: ServerKey): Promise<void> {
    await this.call<void>('clearCache', { server });
  }

  async getStatus(): Promise<DbInitResult> {
    return this.call<DbInitResult>('getStatus', {});
  }
}

export const dbClient = new DbClient();
