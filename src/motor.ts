import codigo from 'incrustado:obrero';
import { datos, ingles, languagetool, modelo, reglasIngles, sinonimos, sinonimosIngles, wasm } from 'incrustado:motor';
import type { Lectura } from './palma/modelo';
import type { Aviso, Sinonimos } from './palma/tipos';
import type { Ajustes } from './ajustes';
import type { Orden, Respuesta } from './obrero';

/** Habla con el hilo donde vive el motor. */
export class Motor {
  private readonly hilo: Worker;
  private readonly esperan = new Map<number, (a: Aviso[] | null) => void>();
  private readonly leen = new Map<number, (l: Lectura | 'falla') => void>();
  private readonly buscan = new Map<number, (s: Sinonimos | null) => void>();
  private n = 0;
  private muerto = false;
  readonly listo: Promise<void>;

  /** `cae` se llama una vez si el hilo deja de servir. */
  constructor(private readonly cae: () => void) {
    const url = URL.createObjectURL(new Blob([codigo], { type: 'text/javascript' }));
    this.hilo = new Worker(url, { name: 'Palma' });
    URL.revokeObjectURL(url);
    this.listo = new Promise((bien, mal) => {
      this.hilo.onmessage = (e: MessageEvent<Respuesta>) => {
        const r = e.data;
        if (r.tipo === 'listo') bien();
        else if (r.tipo === 'fallo') {
          mal(new Error(r.que));
          this.falla();
        }
        else if (r.tipo === 'lectura') {
          this.leen.get(r.n)?.(r.lectura);
          this.leen.delete(r.n);
        } else if (r.tipo === 'sinonimos') {
          this.buscan.get(r.n)?.(r.hay);
          this.buscan.delete(r.n);
        } else {
          this.esperan.get(r.n)?.(r.avisos);
          this.esperan.delete(r.n);
        }
      };
      this.hilo.onerror = (e) => {
        mal(new Error(e.message));
        this.falla();
      };
    });
    this.manda({ tipo: 'arranca', wasm, datos, languagetool, modelo, ingles, reglasIngles, sinonimos, sinonimosIngles });
  }

  private falla(): void {
    if (this.muerto) return;
    this.termina();
    this.cae();
  }

  private manda(o: Orden): void {
    this.hilo.postMessage(o);
  }

  ajusta(apagadas: string, a: Ajustes): void {
    this.manda({ tipo: 'ajusta', apagadas, propias: a.palabras.join('\n'), lenguas: { es: a.es, en: a.en, dialecto: a.dialecto, variedad: a.variedad, comillas: a.comillas } });
  }

  /** Los avisos, o `null` si el hilo se ha caído. A `fondo`, también los dudosos. */
  revisa(texto: string, fondo = false): Promise<Aviso[] | null> {
    if (this.muerto) return Promise.resolve(null);
    this.n++;
    const n = this.n;
    return new Promise((r) => {
      this.esperan.set(n, r);
      this.manda({ tipo: 'revisa', n, texto, fondo });
    });
  }

  /** El modelo pequeño lee otro rato. */
  lee(texto: string): Promise<Lectura | 'falla'> {
    if (this.muerto) return Promise.resolve('falla');
    this.n++;
    const n = this.n;
    return new Promise((r) => {
      this.leen.set(n, r);
      this.manda({ tipo: 'lee', n, texto });
    });
  }

  /** Los sinónimos de la palabra que hay en ese sitio del texto; `null` si no hay ninguna palabra. */
  sinonimos(texto: string, sitio: number): Promise<Sinonimos | null> {
    if (this.muerto) return Promise.resolve(null);
    this.n++;
    const n = this.n;
    return new Promise((r) => {
      this.buscan.set(n, r);
      this.manda({ tipo: 'sinonimos', n, texto, sitio });
    });
  }

  /** El modelo se ha descargado o se ha quitado. */
  otroModelo(): void {
    if (!this.muerto) this.manda({ tipo: 'modelo' });
  }

  termina(): void {
    this.muerto = true;
    this.hilo.terminate();
    for (const r of this.esperan.values()) r(null);
    this.esperan.clear();
    for (const r of this.leen.values()) r('falla');
    this.leen.clear();
    for (const r of this.buscan.values()) r(null);
    this.buscan.clear();
  }
}
