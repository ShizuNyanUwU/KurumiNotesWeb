declare module 'brotli-wasm-web' {
  export default function init(
    moduleOrPath?: RequestInfo | URL | Response | BufferSource | WebAssembly.Module,
  ): Promise<unknown>;
  export function decompress(buf: Uint8Array): Uint8Array;
  export function compress(buf: Uint8Array, options?: { quality?: number }): Uint8Array;
}
