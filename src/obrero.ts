// El motor corre aquí, en su propio hilo: por larga que sea la nota, Obsidian no se para.
import { revisa, type Lenguas } from './palma/bilingue';
import type { Aviso } from './palma/tipos';
import { Ingles, initSync as abreIngles } from '../motor/palma_ingles.js';
import { initSync, Palma } from '../motor/palma_wasm.js';

export type Orden = { tipo: 'arranca'; wasm: string; datos: string; languagetool: string; ingles: string; reglasIngles: string } | { tipo: 'ajusta'; apagadas: string; propias: string; lenguas: Lenguas } | { tipo: 'revisa'; n: number; texto: string };
export type Respuesta = { tipo: 'listo' } | { tipo: 'fallo'; que: string } | { tipo: 'avisos'; n: number; avisos: Aviso[] };

const hilo = self as unknown as { postMessage(r: Respuesta): void; onmessage: ((e: MessageEvent<Orden>) => void) | null };
let palma: Palma | null = null;
let apagadas = '';
let lenguas: Lenguas = { es: true, en: true, dialecto: 'GB', variedad: 'ES', comillas: 'angulares' };

/** El inglés pesa: se queda comprimido hasta que una nota lo pide. */
let comprimido = '';
let reglasIngles = '';
let ingles: Ingles | null = null;
let fallos = 0;

async function daIngles(): Promise<Ingles | null> {
  if (fallos > 3) return null;
  if (!ingles) {
    try {
      abreIngles({ module: (await abre(comprimido)) as Uint8Array<ArrayBuffer> });
      let m = new Ingles(lenguas.dialecto);
      try {
        m.completa(await abre(reglasIngles));
      } catch {
        // Sin las reglas de LanguageTool, el inglés se revisa con lo de Harper.
        m = new Ingles(lenguas.dialecto);
      }
      ingles = m;
      ingles.ajusta(apagadas, lenguas.dialecto);
    } catch (e) {
      falla(e);
    }
  }
  return ingles;
}

/** Sin el inglés, el español se revisa igual. */
function falla(e: unknown): void {
  fallos++;
  ingles = null;
  console.warn('Palma: el motor de inglés ha fallado.', e);
}

async function abre(b64: string): Promise<Uint8Array> {
  const crudo = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const s = new Blob([crudo]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}

/** Las órdenes se atienden por turno: lo que llega mientras se arranca, espera. */
let turno: Promise<void> = Promise.resolve();
hilo.onmessage = (e) => {
  turno = turno.then(() => atiende(e.data)).catch((x: unknown) => {
    hilo.postMessage({ tipo: 'fallo', que: x instanceof Error ? x.message : 'error' });
  });
};

async function atiende(o: Orden): Promise<void> {
  if (o.tipo === 'arranca') {
    const [wasm, datos, languagetool] = await Promise.all([abre(o.wasm), abre(o.datos), abre(o.languagetool)]);
    comprimido = o.ingles;
    reglasIngles = o.reglasIngles;
    initSync({ module: wasm as Uint8Array<ArrayBuffer> });
    palma = new Palma(datos);
    try {
      palma.completa(languagetool);
    } catch {
      // Sin las reglas de LanguageTool, Palma revisa con lo suyo. El que ha fallado puede haberse quedado a medias.
      palma = new Palma(datos);
    }
    hilo.postMessage({ tipo: 'listo' });
  } else if (o.tipo === 'ajusta') {
    ({ apagadas, lenguas } = o);
    palma?.ajusta(apagadas, o.propias, lenguas.en && !lenguas.es, lenguas.variedad, lenguas.comillas === 'inglesas');
    try {
      ingles?.ajusta(apagadas, lenguas.dialecto);
    } catch (e) {
      falla(e);
    }
  } else {
    hilo.postMessage({ tipo: 'avisos', n: o.n, avisos: palma ? await revisa(palma, o.texto, true, lenguas, daIngles, falla) : [] });
  }
}
