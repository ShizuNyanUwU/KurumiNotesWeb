import { SERVER_CONFIGS, type ServerKey } from './constants';
import { dbClient } from './client';
import type { DbStatusInfo } from './protocol';

export interface LoadProgress {
  phase: 'checking' | 'downloading' | 'decompressing' | 'opening';
  loadedBytes: number;
  totalBytes: number;
  percent: number | null;
}

export type ProgressCallback = (progress: LoadProgress) => void;

export function buildProxyUrl(targetUrl: string, corsProxyUrl: string): string {
  const proxy = corsProxyUrl.trim();
  if (!proxy) return targetUrl;

  if (proxy.includes('{url}')) {
    return proxy.replace('{url}', encodeURIComponent(targetUrl));
  }
  if (proxy.endsWith('?url=') || proxy.endsWith('&url=')) {
    return `${proxy}${encodeURIComponent(targetUrl)}`;
  }
  if (proxy.includes('?')) {
    return `${proxy}${encodeURIComponent(targetUrl)}`;
  }
  return `${proxy.replace(/\/+$/, '')}/?url=${encodeURIComponent(targetUrl)}`;
}

function resolveFetchUrl(targetUrl: string, server: ServerKey, corsProxyUrl: string): string {
  const cfg = SERVER_CONFIGS[server];
  if (cfg.supportsDirectCors && !corsProxyUrl.trim()) {
    return targetUrl;
  }
  if (corsProxyUrl.trim()) {
    return buildProxyUrl(targetUrl, corsProxyUrl);
  }
  return targetUrl;
}

function parseVersionJson(raw: unknown): number {
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    // roboninon.win and redive.estertion.win/last_version_*.json
    if (obj.TruthVersion !== undefined) {
      const n = Number(obj.TruthVersion);
      if (Number.isFinite(n) && n > 0) return n;
    }
    // wthee.xyz /pcr/api/v1/db/info/v2
    if (obj.data && typeof obj.data === 'object') {
      const data = obj.data as Record<string, unknown>;
      if (data.truthVersion !== undefined) {
        const n = Number(data.truthVersion);
        if (Number.isFinite(n) && n > 0) return n;
      }
      if (data.TruthVersion !== undefined) {
        const n = Number(data.TruthVersion);
        if (Number.isFinite(n) && n > 0) return n;
      }
    }
  }
  throw new Error('Could not parse TruthVersion from server response.');
}

export async function checkServerVersion(
  server: ServerKey,
  corsProxyUrl: string,
): Promise<{ truthVersion: number; raw: unknown }> {
  const cfg = SERVER_CONFIGS[server];
  const url = resolveFetchUrl(cfg.versionUrl, server, corsProxyUrl);

  const res = await fetch(url, { method: 'GET' });
  if (!res.ok) {
    throw new Error(`Version check failed (HTTP ${res.status}) for ${server}.`);
  }
  const json = await res.json();
  return { truthVersion: parseVersionJson(json), raw: json };
}

async function fetchBufferWithProgress(
  url: string,
  onProgress?: ProgressCallback,
): Promise<ArrayBuffer> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Database download failed (HTTP ${res.status}).`);
  }

  const contentLengthHeader = res.headers.get('Content-Length');
  const totalBytes = contentLengthHeader ? parseInt(contentLengthHeader, 10) || 0 : 0;

  if (!res.body) {
    const buf = await res.arrayBuffer();
    onProgress?.({
      phase: 'downloading',
      loadedBytes: buf.byteLength,
      totalBytes: buf.byteLength,
      percent: 100,
    });
    return buf;
  }

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let loadedBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      loadedBytes += value.byteLength;
      const percent = totalBytes > 0 ? Math.min(100, Math.round((loadedBytes / totalBytes) * 100)) : null;
      onProgress?.({
        phase: 'downloading',
        loadedBytes,
        totalBytes,
        percent,
      });
    }
  }

  const combined = new Uint8Array(loadedBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return combined.buffer;
}

export async function downloadServerDb(
  server: ServerKey,
  corsProxyUrl: string,
  onProgress?: ProgressCallback,
): Promise<DbStatusInfo> {
  const cfg = SERVER_CONFIGS[server];

  let version = 0;
  if (server === 'jp_ninon') {
    onProgress?.({ phase: 'checking', loadedBytes: 0, totalBytes: 0, percent: null });
    try {
      const info = await checkServerVersion(server, corsProxyUrl);
      version = info.truthVersion;
    } catch {
      // Fallback to downloading latest without ?version param
      version = 0;
    }
  } else {
    // Try fetching version metadata when proxy is set (non-fatal)
    if (corsProxyUrl.trim()) {
      onProgress?.({ phase: 'checking', loadedBytes: 0, totalBytes: 0, percent: null });
      try {
        const info = await checkServerVersion(server, corsProxyUrl);
        version = info.truthVersion;
      } catch {
        version = 0;
      }
    }
  }

  const targetUrl =
    server === 'jp_ninon' && version > 0
      ? `${cfg.dbDownloadUrl}?version=${version}&compressed=true`
      : cfg.dbDownloadUrl;

  const fetchUrl = resolveFetchUrl(targetUrl, server, corsProxyUrl);
  const sourceLabel = server === 'jp_ninon' ? 'roboninon.win' : new URL(cfg.dbDownloadUrl).hostname;

  let buffer: ArrayBuffer;
  try {
    buffer = await fetchBufferWithProgress(fetchUrl, onProgress);
  } catch (err) {
    // Fallback for jp_ninon: try plain download URL without compressed=true
    if (server === 'jp_ninon' && version > 0) {
      const fallbackUrl = resolveFetchUrl(cfg.dbDownloadUrl, server, corsProxyUrl);
      buffer = await fetchBufferWithProgress(fallbackUrl, onProgress);
    } else {
      throw err;
    }
  }

  const totalByteLength = buffer.byteLength;
  const result = await dbClient.loadBuffer(server, buffer, version, sourceLabel, (phase) => {
    onProgress?.({
      phase,
      loadedBytes: totalByteLength,
      totalBytes: totalByteLength,
      percent: null,
    });
  });

  if (!result.ready) {
    throw new Error('Failed to open downloaded database.');
  }
  return result;
}

export async function importLocalDbFile(
  server: ServerKey,
  file: File,
  onProgress?: ProgressCallback,
): Promise<DbStatusInfo> {
  onProgress?.({
    phase: 'opening',
    loadedBytes: 0,
    totalBytes: file.size,
    percent: null,
  });

  const buffer = await file.arrayBuffer();
  const totalByteLength = buffer.byteLength;
  const result = await dbClient.loadBuffer(server, buffer, 0, `local:${file.name}`, (phase) => {
    onProgress?.({
      phase,
      loadedBytes: totalByteLength,
      totalBytes: totalByteLength,
      percent: null,
    });
  });

  if (!result.ready) {
    throw new Error('Failed to open local database file.');
  }
  return result;
}
