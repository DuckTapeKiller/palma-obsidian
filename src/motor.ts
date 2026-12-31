import codigo from 'incrustado:obrero';
import { datos, ingles, languagetool, reglasIngles, wasm } from 'incrustado:motor';
import type { Aviso } from './palma/tipos';
import type { Ajustes } from './ajustes';
import type { Orden, Respuesta } from './obrero';

/** Habla con el hilo donde vive el motor. */
export class Motor {
  private readonly hilo: Worker;
  private readonly esperan = new Map<number, (a: Aviso[] | null) => void>();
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
        else {
          this.esperan.get(r.n)?.(r.avisos);
          this.esperan.delete(r.n);
        }
      };
      this.hilo.onerror = (e) => {
        mal(new Error(e.message));
        this.falla();
      };
    });
    this.manda({ tipo: 'arranca', wasm, datos, languagetool, ingles, reglasIngles });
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

  /** Los avisos, o `null` si el hilo se ha caído. */
  revisa(texto: string): Promise<Aviso[] | null> {
    if (this.muerto) return Promise.resolve(null);
    this.n++;
    const n = this.n;
    return new Promise((r) => {
      this.esperan.set(n, r);
      this.manda({ tipo: 'revisa', n, texto });
    });
  }

  termina(): void {
    this.muerto = true;
    this.hilo.terminate();
    for (const r of this.esperan.values()) r(null);
    this.esperan.clear();
  }
}
