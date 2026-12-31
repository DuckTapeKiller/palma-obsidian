// Los modelos pequeños no caben dentro del plugin. Se descargan cuando la persona pulsa el botón, una sola vez, y siempre son exactamente los publicados.
import type { Lengua } from './palma/modelo';

interface Archivo {
  url: string;
  bytes: number;
  sha256: string;
}

const CASA = 'https://raw.githubusercontent.com/DuckTapeKiller/palma-obsidian/main/modelos/';
/** Si un modelo cambia, cambian su nombre y su huella, y el viejo no vale. */
export const MODELOS: Record<Lengua, Archivo> = {
  es: { url: `${CASA}palma-modelo-es-1.bin`, bytes: 67538363, sha256: '2d0ec5e667e3ddc702a644de96ef74df6b0dab652aa57f20c5ec606294f1c544' },
  en: { url: `${CASA}palma-modelo-en-1.bin`, bytes: 65995529, sha256: '49ee561e2f9b7d0e92285189d6686c10f72e9a5562f8f5f3c9ae4f77e03eeb92' },
};
export const LENGUAS: Lengua[] = ['es', 'en'];
export const megas = (ls: Lengua[]): number => Math.round(ls.reduce((n, l) => n + MODELOS[l].bytes, 0) / 1e6);

// ─── dónde se guardan ───
// En la base de datos de Obsidian, y no en un archivo: así no viajan con la bóveda ni con los ajustes sincronizados.

const CAJON = 'modelo';
function abre(): Promise<IDBDatabase> {
  return new Promise((bien, mal) => {
    const p = indexedDB.open('palma', 1);
    p.onupgradeneeded = () => {
      p.result.createObjectStore(CAJON);
    };
    p.onsuccess = () => {
      bien(p.result);
    };
    p.onerror = () => {
      mal(p.error ?? new Error('indexedDB'));
    };
  });
}

async function hace<T>(modo: IDBTransactionMode, f: (c: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await abre();
  try {
    return await new Promise<T>((bien, mal) => {
      const t = d.transaction(CAJON, modo);
      const p = f(t.objectStore(CAJON));
      // Lo escrito no está guardado hasta que acaba la transacción.
      t.oncomplete = () => {
        bien(p.result);
      };
      t.onabort = () => {
        mal(t.error ?? new Error('indexedDB'));
      };
    });
  } finally {
    d.close();
  }
}

/** De qué lenguas está el modelo. */
export async function losQueHay(): Promise<Lengua[]> {
  const claves = await hace('readonly', (c) => c.getAllKeys());
  return LENGUAS.filter((l) => claves.includes(MODELOS[l].sha256));
}
export const pesos = (l: Lengua): Promise<ArrayBuffer | undefined> => hace('readonly', (c) => c.get(MODELOS[l].sha256) as IDBRequest<ArrayBuffer | undefined>);
export const quitaModelos = (): Promise<undefined> => hace('readwrite', (c) => c.clear());

/** El archivo no es el que tiene que ser: está cortado, es de otra versión o es otra cosa. */
export class OtroArchivo extends Error {}

/** Guarda un modelo si es exactamente uno de los publicados. */
export async function guardaModelo(datos: ArrayBuffer): Promise<void> {
  const huella = [...new Uint8Array(await crypto.subtle.digest('SHA-256', datos))].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (!LENGUAS.some((l) => MODELOS[l].sha256 === huella)) throw new OtroArchivo(`${String(datos.byteLength)} bytes`);
  // Los de otras versiones ya no sirven.
  const valen = LENGUAS.map((l) => MODELOS[l].sha256);
  for (const k of await hace('readonly', (c) => c.getAllKeys())) if (typeof k !== 'string' || !valen.includes(k)) await hace('readwrite', (c) => c.delete(k));
  await hace('readwrite', (c) => c.put(datos, huella));
}
