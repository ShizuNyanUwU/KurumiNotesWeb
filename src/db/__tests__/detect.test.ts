import { describe, expect, it } from 'vitest';
import { brotliCompressSync, brotliDecompressSync } from 'node:zlib';
import initSqlJs from 'sql.js';
import { decompressIfNeeded, isSqliteBuffer } from '../detect';
import { buildProxyUrl } from '../loader';

function makeSqliteHeaderBytes(): Uint8Array {
  const header = new Uint8Array(64);
  const magic = 'SQLite format 3\0';
  for (let i = 0; i < magic.length; i++) {
    header[i] = magic.charCodeAt(i);
  }
  return header;
}

describe('isSqliteBuffer & decompressIfNeeded', () => {
  it('recognizes raw SQLite 3 header bytes', () => {
    const raw = makeSqliteHeaderBytes();
    expect(isSqliteBuffer(raw)).toBe(true);
    const result = decompressIfNeeded(raw, () => {
      throw new Error('Should not decompress raw SQLite');
    });
    expect(result.wasCompressed).toBe(false);
    expect(result.sqliteBytes).toBe(raw);
  });

  it('decompresses Brotli-compressed SQLite header bytes', () => {
    const raw = makeSqliteHeaderBytes();
    const compressed = new Uint8Array(brotliCompressSync(raw));
    expect(isSqliteBuffer(compressed)).toBe(false);

    const result = decompressIfNeeded(
      compressed,
      (buf) => new Uint8Array(brotliDecompressSync(buf)),
    );
    expect(result.wasCompressed).toBe(true);
    expect(isSqliteBuffer(result.sqliteBytes)).toBe(true);
  });

  it('throws on invalid non-SQLite data after decompression', () => {
    const bad = new Uint8Array(brotliCompressSync(Buffer.from('not a sqlite db')));
    expect(() =>
      decompressIfNeeded(bad, (buf) => new Uint8Array(brotliDecompressSync(buf))),
    ).toThrow(/not a valid SQLite 3 database/i);
  });

  it('builds proxy URLs cleanly for all styles', () => {
    const target = 'https://redive.estertion.win/db/redive_jp.db.br';
    expect(buildProxyUrl(target, '')).toBe(target);
    expect(buildProxyUrl(target, 'https://proxy.example.com/?url=')).toBe(
      `https://proxy.example.com/?url=${encodeURIComponent(target)}`,
    );
    expect(buildProxyUrl(target, 'https://proxy.example.com')).toBe(
      `https://proxy.example.com/?url=${encodeURIComponent(target)}`,
    );
    expect(buildProxyUrl(target, 'https://proxy.example.com/fetch?u={url}')).toBe(
      `https://proxy.example.com/fetch?u=${encodeURIComponent(target)}`,
    );
  });

  it('opens an in-memory SQLite DB with sql.js and queries rows', async () => {
    const SQL = await initSqlJs();
    const db = new SQL.Database();
    db.run('CREATE TABLE unit_data (unit_id INTEGER PRIMARY KEY, unit_name TEXT);');
    db.run('INSERT INTO unit_data VALUES (100101, ?);', ['Hiyori']);
    const stmt = db.prepare('SELECT unit_id, unit_name FROM unit_data WHERE unit_id = ?');
    stmt.bind([100101]);
    expect(stmt.step()).toBe(true);
    expect(stmt.getAsObject()).toEqual({ unit_id: 100101, unit_name: 'Hiyori' });
    stmt.free();
    db.close();
  });
});
