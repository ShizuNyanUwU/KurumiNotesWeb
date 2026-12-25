import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const outDir = resolve(root, 'public', 'wasm');

mkdirSync(outDir, { recursive: true });

const candidates = [
  {
    src: resolve(root, 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm'),
    dest: resolve(outDir, 'sql-wasm.wasm'),
    required: true,
  },
  {
    src: resolve(root, 'node_modules', 'sql.js', 'dist', 'sql-wasm-browser.wasm'),
    dest: resolve(outDir, 'sql-wasm-browser.wasm'),
    required: false,
  },
  {
    src: resolve(root, 'node_modules', 'brotli-wasm', 'pkg.web', 'brotli_wasm_bg.wasm'),
    dest: resolve(outDir, 'brotli_wasm_bg.wasm'),
    required: false,
  },
  {
    src: resolve(root, 'node_modules', 'brotli-dec-wasm', 'pkg', 'brotli_dec_wasm_bg.wasm'),
    dest: resolve(outDir, 'brotli_dec_wasm_bg.wasm'),
    required: false,
  },
];

let copied = 0;
for (const item of candidates) {
  if (existsSync(item.src)) {
    copyFileSync(item.src, item.dest);
    console.log(`[copy-wasm] Copied ${item.src} -> ${item.dest}`);
    copied++;
  } else if (item.required) {
    console.warn(`[copy-wasm] Required file not found yet: ${item.src}`);
  }
}

if (copied === 0) {
  console.log('[copy-wasm] No wasm files found to copy.');
}
