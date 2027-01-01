export class Palma {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * `apagadas` y `propias`: una por línea.
     * `solo_ingles`: la persona no quiere corregir español.
     * `variedad`: `ES`, `MX`, `RP` (Argentina, Paraguay y Uruguay) o `AM` (el resto de América).
     * `inglesas`: las comillas que se prefieren son “estas” y no «estas».
     */
    ajusta(apagadas: string, propias: string, solo_ingles: boolean, variedad: string, inglesas: boolean): void;
    /**
     * Lo que sale de la respuesta del modelo a la frase `i`, en el mismo JSON.
     */
    avisos_hondos(i: number, respuesta: Float32Array | number[]): string;
    /**
     * `datos`: el contenido de `languagetool.dat`. Si no se puede leer, Palma sigue sin él y lo dice.
     */
    completa(datos: Uint8Array | number[]): void;
    /**
     * Tras `revisa_a_fondo`, lo que hay que enseñarle al modelo pequeño: una frase por línea.
     */
    frases_hondas(): string;
    /**
     * Las palabras que se dan por buenas en ese trozo, una por línea.
     */
    ingles_buenas(i: number): string;
    ingles_sitios(i: number): Uint32Array;
    ingles_texto(i: number): string;
    ingleses(): number;
    /**
     * `datos`: el contenido de `palma.dat`.
     */
    constructor(datos: Uint8Array | number[]);
    /**
     * `[{ini, fin, regla, clase, mensaje, escrito, propuestas}]`, con las posiciones en unidades UTF-16.
     * Los trozos en inglés quedan apartados hasta la próxima revisión: `ingleses`, `ingles_texto`, `ingles_sitios` e `ingles_buenas`.
     */
    revisa(texto: string, markdown: boolean): string;
    /**
     * Como `revisa`, y además lo que se calla por no estar segura, con `dudoso: true`.
     */
    revisa_a_fondo(texto: string, markdown: boolean): string;
    /**
     * Los sinónimos de la palabra que hay en `sitio`, en la forma que pide la frase: `{ini, fin, escrito, grupos: [[{ini, fin, texto}]]}`, o nada si ahí no hay una palabra.
     */
    sinonimos(texto: string, markdown: boolean, sitio: number): string | undefined;
    /**
     * `grupos`: el contenido de `sinonimos.txt`. Solo hace falta para `sinonimos`.
     */
    tesauro(grupos: string): void;
}

/**
 * `[{id, clase, titulo, ejemplo, encendida}]`, para la página de ajustes.
 */
export function reglas(): string;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_palma_free: (a: number, b: number) => void;
    readonly palma_ajusta: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number) => void;
    readonly palma_avisos_hondos: (a: number, b: number, c: number, d: number) => [number, number];
    readonly palma_completa: (a: number, b: number, c: number) => [number, number];
    readonly palma_frases_hondas: (a: number) => [number, number];
    readonly palma_ingles_buenas: (a: number, b: number) => [number, number];
    readonly palma_ingles_sitios: (a: number, b: number) => [number, number];
    readonly palma_ingles_texto: (a: number, b: number) => [number, number];
    readonly palma_ingleses: (a: number) => number;
    readonly palma_nuevo: (a: number, b: number) => [number, number, number];
    readonly palma_revisa: (a: number, b: number, c: number, d: number) => [number, number];
    readonly palma_revisa_a_fondo: (a: number, b: number, c: number, d: number) => [number, number];
    readonly palma_sinonimos: (a: number, b: number, c: number, d: number, e: number) => [number, number];
    readonly palma_tesauro: (a: number, b: number, c: number) => void;
    readonly reglas: () => [number, number];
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

