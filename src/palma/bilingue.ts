import type { Ingles } from '../../motor/palma_ingles.js';
import type { Palma } from '../../motor/palma_wasm.js';
import { inglesasApagadas, type Aviso, type Comillas, type Dialecto, type Variedad } from './tipos';

/** Lo que las dos lenguas necesitan saber de los ajustes. */
export interface Lenguas {
  es: boolean;
  en: boolean;
  dialecto: Dialecto;
  variedad: Variedad;
  comillas: Comillas;
}

/** Lo que se apaga: los grupos y, sueltas, las reglas inglesas. */
export const todasLasApagadas = (grupos: string[], reglas: Record<string, boolean>): string => [...grupos, ...inglesasApagadas(reglas)].join('\n');

/** Lo que está en inglés de lo último que ha revisado Palma. */
export const trozosIngleses = (palma: Palma): { texto: string; sitios: Uint32Array; buenas: string }[] =>
  Array.from({ length: palma.ingleses() }, (_, i) => ({ texto: palma.ingles_texto(i), sitios: palma.ingles_sitios(i), buenas: palma.ingles_buenas(i) }));

/**
 * Revisa un texto en las dos lenguas. El motor de Palma decide qué está en inglés; el del inglés, que pesa, solo se pide si hace falta.
 * Si `ingles` da `null` o falla a mitad (`falla`), se queda sin revisar el inglés, no el español.
 * A `fondo`, trae también lo dudoso.
 */
export async function revisa(palma: Palma, texto: string, markdown: boolean, l: Lenguas, ingles: () => Promise<Ingles | null>, falla: (e: unknown) => void, fondo = false): Promise<Aviso[]> {
  const avisos = JSON.parse(fondo ? palma.revisa_a_fondo(texto, markdown) : palma.revisa(texto, markdown)) as Aviso[];
  // Se recogen antes de esperar a nada: otra revisión los cambiaría.
  const trozos = l.en ? trozosIngleses(palma) : [];
  const o = l.es ? avisos : [];
  const m = trozos.length ? await ingles() : null;
  if (!m) return o;
  try {
    let u = performance.now();
    for (const t of trozos) {
      o.push(...(JSON.parse(m.revisa(t.texto, t.sitios, t.buenas)) as Aviso[]));
      // Un libro entero en inglés lleva muchos segundos: de vez en cuando se deja sitio a las demás páginas.
      if (performance.now() - u > 200) {
        await new Promise((r) => self.setTimeout(r, 0));
        u = performance.now();
      }
    }
    m.acaba();
  } catch (e) {
    falla(e);
  }
  return o.sort((a, b) => a.ini - b.ini);
}
