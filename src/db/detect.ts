// ASCII bytes of "SQLite format 3\0"
const SQLITE_MAGIC = new Uint8Array([
  0x53, 0x51, 0x4c, 0x69, 0x74, 0x65, 0x20, 0x66,
  0x6f, 0x72, 0x6d, 0x61, 0x74, 0x20, 0x33, 0x00,
]);

export function isSqliteBuffer(bytes: Uint8Array): boolean {
  if (bytes.byteLength < SQLITE_MAGIC.length) {
    return false;
  }
  for (let i = 0; i < SQLITE_MAGIC.length; i++) {
    if (bytes[i] !== SQLITE_MAGIC[i]) {
      return false;
    }
  }
  return true;
}

export function decompressIfNeeded(
  bytes: Uint8Array,
  brotliDecode: (compressed: Uint8Array) => Uint8Array,
): { sqliteBytes: Uint8Array; wasCompressed: boolean } {
  if (bytes.byteLength === 0) {
    throw new Error('Database buffer is empty.');
  }

  if (isSqliteBuffer(bytes)) {
    return { sqliteBytes: bytes, wasCompressed: false };
  }

  let decoded: Uint8Array;
  try {
    decoded = brotliDecode(bytes);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Failed to decompress Brotli database: ${msg}`);
  }

  if (!isSqliteBuffer(decoded)) {
    throw new Error('Decompressed data is not a valid SQLite 3 database file.');
  }

  return { sqliteBytes: decoded, wasCompressed: true };
}
