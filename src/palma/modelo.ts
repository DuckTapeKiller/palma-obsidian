import type { Ingles } from '../../motor/palma_ingles.js';
import type { Modelo } from '../../motor/palma_modelo.js';
import type { Palma } from '../../motor/palma_wasm.js';
import { trozosIngleses, type Lenguas } from './bilingue';
import type { Aviso } from './tipos';

/** Hay un modelo pequeño para cada lengua. Cada uno se carga cuando aparece un texto en la suya. */
export type Lengua = 'es' | 'en';

/** Lo que dicen los modelos, y qué parte del texto llevan leída, de 0 a 1. */
export interface Lectura {
  avisos: Aviso[];
  leido: number;
  /** De qué lenguas de este texto no está el modelo. */
  faltan: Lengua[];
  /** Alguno no ha podido leer. */
  falla: boolean;
}

/** Lo que se lee de una vez: poco, para que mientras tanto se pueda seguir escribiendo. */
const RATO = 300;
/** Cuántas frases se recuerdan. */
const RECUERDA = 5000;

export class Lector {
  /** `null`: se ha buscado y no está. */
  private redes: Partial<Record<Lengua, Modelo | null>> = {};
  private cargas: Partial<Record<Lengua, Promise<void>>> = {};
  private fallos: Record<Lengua, number> = { es: 0, en: 0 };
  /** Lo que contestaron a cada frase: al cambiar una, las demás no se vuelven a leer. */
  private readonly frases = new Map<string, Float32Array>();

  /** `arranca` hace el modelo de esa lengua con sus pesos, o da `null` si no están. */
  constructor(private readonly arranca: (l: Lengua) => Promise<Modelo | null>) {}

  /** Se ha descargado o se ha quitado alguno. */
  olvida(): void {
    for (const r of Object.values(this.redes)) r?.free();
    this.redes = {};
    this.cargas = {};
    this.fallos = { es: 0, en: 0 };
    this.frases.clear();
  }

  private carga(l: Lengua): Promise<void> {
    return (this.cargas[l] ??= this.arranca(l).then((r) => { this.redes[l] = r; }));
  }

  /** Lee otro rato y dice lo que hay hasta ahora. Se llama hasta que `leido` es 1. */
  async lee(palma: Palma, ingles: () => Promise<Ingles | null>, falla: (e: unknown) => void, texto: string, markdown: boolean, l: Lenguas): Promise<Lectura> {
    const o: Lectura = { avisos: [], leido: 1, faltan: [], falla: false };
    const cuenta = { todas: 0, leidas: 0, hasta: 0 };
    palma.revisa_a_fondo(texto, markdown);
    const trozos = l.en ? trozosIngleses(palma) : [];
    if (l.es && palma.frases_hondas().trim() !== '') {
      await this.intenta('es', o, async () => {
        if (this.redes.es === undefined) {
          await this.carga('es');
          palma.revisa_a_fondo(texto, markdown);
        }
        // Desde aquí no se espera a nada: otra revisión cambiaría las frases.
        this.rato('es', palma, o, cuenta);
      });
    }
    if (trozos.length > 0) {
      await this.intenta('en', o, async () => {
        const m = await ingles();
        if (!m) return;
        await this.carga('en');
        try {
          m.hondo_empieza();
          for (const t of trozos) m.hondo_prepara(t.texto, t.sitios, t.buenas);
          this.rato('en', m, o, cuenta);
        } catch (e) {
          // Puede haberse quedado a medias.
          falla(e);
          throw e;
        }
      });
    }
    if (cuenta.todas > 0) o.leido = cuenta.leidas / cuenta.todas;
    // Las más viejas se olvidan al acabar, no a medias: si no, un texto muy largo no se acabaría nunca.
    if (o.leido === 1) for (const f of this.frases.keys()) {
      if (this.frases.size <= RECUERDA) break;
      this.frases.delete(f);
    }
    o.avisos.sort((a, b) => a.ini - b.ini);
    return o;
  }

  /** Si el modelo de una lengua falla, el de la otra sigue. */
  private async intenta(l: Lengua, o: Lectura, f: () => Promise<void>): Promise<void> {
    if (this.fallos[l] > 2) {
      o.falla = true;
      return;
    }
    try {
      await f();
    } catch (e) {
      console.warn('Palma: el modelo ha fallado.', l, e);
      this.fallos[l]++;
      this.redes[l] = undefined;
      this.cargas[l] = undefined;
      o.falla = true;
    }
  }

  /** Enseña al modelo las frases que esperan, hasta que se acabe el rato. */
  private rato(l: Lengua, motor: Pick<Palma, 'frases_hondas' | 'avisos_hondos'>, o: Lectura, cuenta: { todas: number; leidas: number; hasta: number }): void {
    const frases = motor.frases_hondas().split('\n');
    const red = this.redes[l];
    if (!red) {
      if (frases.some((f) => f !== '')) o.faltan.push(l);
      return;
    }
    // El rato empieza a contar cuando ya está todo cargado, y es el mismo para las dos lenguas.
    cuenta.hasta ||= performance.now() + RATO;
    let leidas = 0;
    let nuevas = 0;
    for (const [i, f] of frases.entries()) {
      let r = this.frases.get(l + f);
      // Al menos una nueva cada vez, aunque el rato se haya ido en preparar las demás: si no, no se acabaría nunca.
      if (!r && f !== '' && (nuevas === 0 || performance.now() < cuenta.hasta)) {
        nuevas++;
        r = red.mira(f);
        this.frases.set(l + f, r);
      }
      if (r || f === '') leidas++;
      if (r) for (const a of JSON.parse(motor.avisos_hondos(i, r)) as Aviso[]) o.avisos.push({ ...a, dudoso: true, modelo: true });
    }
    cuenta.todas += frases.length;
    cuenta.leidas += leidas;
  }
}
