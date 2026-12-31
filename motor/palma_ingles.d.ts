export class Ingles {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Se llama al acabar con todos los trozos de un texto: si hay demasiado guardado, se olvida lo que ese texto no ha usado.
     */
    acaba(): void;
    /**
     * `apagadas`: grupos («en-estilo») y reglas sueltas («en:AnA»), una por línea.
     */
    ajusta(apagadas: string, d: string): void;
    /**
     * `datos`: el contenido de `languagetool-en.dat`. Si no se puede leer, el inglés sigue sin él y lo dice.
     */
    completa(datos: Uint8Array | number[]): void;
    /**
     * `d`: GB, US, CA, AU o IN.
     */
    constructor(d: string);
    /**
     * Los avisos de un trozo, en el mismo JSON que los de Palma y con las posiciones del texto original.
     * `buenas`: palabras que se dan por buenas, una por línea.
     */
    revisa(texto: string, sitios: Uint32Array | number[], buenas: string): string;
}

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_ingles_free: (a: number, b: number) => void;
    readonly ingles_acaba: (a: number) => void;
    readonly ingles_ajusta: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly ingles_completa: (a: number, b: number, c: number) => [number, number];
    readonly ingles_nuevo: (a: number, b: number) => number;
    readonly ingles_revisa: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => [number, number];
    readonly __wbindgen_exn_store: (a: number) => void;
    readonly __externref_table_alloc: () => number;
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

