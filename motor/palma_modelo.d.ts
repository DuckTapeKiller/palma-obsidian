export class Modelo {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * `frase`: las palabras y los signos, separados por un espacio. Devuelve seis números por cada uno (ver `palabras`).
     */
    mira(frase: string): Float32Array;
    constructor(datos: Uint8Array | number[]);
}

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_modelo_free: (a: number, b: number) => void;
    readonly modelo_mira: (a: number, b: number, c: number) => [number, number];
    readonly modelo_nuevo: (a: number, b: number) => [number, number, number];
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

