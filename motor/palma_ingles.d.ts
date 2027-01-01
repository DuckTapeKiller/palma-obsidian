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
     * Lo que se saca de la respuesta del modelo a la frase `i`, en el mismo JSON que `revisa`.
     */
    avisos_hondos(i: number, respuesta: Float32Array | number[]): string;
    /**
     * `datos`: el contenido de `languagetool-en.dat`. Si no se puede leer, el inglés sigue sin él y lo dice.
     */
    completa(datos: Uint8Array | number[]): void;
    /**
     * Las frases que esperan, una por línea, con las palabras separadas por un espacio.
     */
    frases_hondas(): string;
    /**
     * Empieza una revisión a fondo.
     */
    hondo_empieza(): void;
    /**
     * Prepara para el modelo las frases de un trozo, con los mismos datos que `revisa`.
     */
    hondo_prepara(texto: string, sitios: Uint32Array | number[], buenas: string): void;
    /**
     * `d`: GB, US, CA, AU o IN.
     */
    constructor(d: string);
    /**
     * Los avisos de un trozo, en el mismo JSON que los de Palma y con las posiciones del texto original.
     * `buenas`: palabras que se dan por buenas, una por línea.
     */
    revisa(texto: string, sitios: Uint32Array | number[], buenas: string): string;
    /**
     * Los sinónimos de la palabra que hay en `sitio`, en la forma que pide la frase, con el mismo JSON que los españoles.
     */
    sinonimos(texto: string, sitios: Uint32Array | number[], sitio: number): string | undefined;
    /**
     * `grupos`: el contenido de `sinonimos-en.txt`. Solo hace falta para `sinonimos`.
     */
    tesauro(grupos: string): void;
}

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_ingles_free: (a: number, b: number) => void;
    readonly ingles_acaba: (a: number) => void;
    readonly ingles_ajusta: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly ingles_avisos_hondos: (a: number, b: number, c: number, d: number) => [number, number];
    readonly ingles_completa: (a: number, b: number, c: number) => [number, number];
    readonly ingles_frases_hondas: (a: number) => [number, number];
    readonly ingles_hondo_empieza: (a: number) => void;
    readonly ingles_hondo_prepara: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly ingles_nuevo: (a: number, b: number) => number;
    readonly ingles_revisa: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => [number, number];
    readonly ingles_sinonimos: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number];
    readonly ingles_tesauro: (a: number, b: number, c: number) => void;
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

