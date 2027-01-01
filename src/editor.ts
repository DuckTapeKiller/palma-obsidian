import { type Extension, Prec, type Range, StateEffect, StateField, type Text } from '@codemirror/state';
import { Decoration, type DecorationSet, EditorView, keymap, showTooltip, type Tooltip, ViewPlugin, type ViewUpdate } from '@codemirror/view';
import { claveDe, iguales, pareja, recoloca, une } from './palma/edicion';
import { trazos } from './palma/logo';
import type { Lectura, Lengua } from './palma/modelo';
import { idiomaDelAviso, rotulo, texto, type Clave } from './palma/textos';
import { seAprende, type Aviso, type Clase } from './palma/tipos';

/** Lo que el editor necesita del plugin. */
export interface Casa {
  revisa(texto: string): Promise<Aviso[] | null>;
  /** Lo mismo, y además lo dudoso. */
  revisaAFondo(texto: string): Promise<Aviso[] | null>;
  /** El modelo pequeño lee otro rato. */
  lee(texto: string): Promise<Lectura | 'falla'>;
  /** En la nota hay texto en esas lenguas y no está su modelo. */
  sinModelo(ls: Lengua[]): void;
  activo(): boolean;
  ignorado(clave: string): boolean;
  aprende(palabra: string): void;
  ignora(clave: string): void;
  apaga(reglas: string[]): void;
  cuenta(vista: EditorView, cuantos: number): void;
  /** Este editor se ha cerrado. */
  olvida(vista: EditorView): void;
}

const PAUSA = 350;
/** Lo que se espera antes de señalar la palabra que se está escribiendo. */
const CALMA = 1200;
/** Lo que se espera, con la nota quieta, para leerla a fondo: más cuanto más larga. */
const reposo = (texto: string): number => 500 + texto.length / 50;
const TRAZO: Record<Clase, string> = { ortografia: 'grafia', tildes: 'grafia', confusiones: 'frase', gramatica: 'frase', puntuacion: 'signo' };

/** Lo dudoso lleva un trazo propio, sea de la familia que sea. */
const trazo = (a: Aviso): string => (a.dudoso ? 'dudosa' : TRAZO[a.clase]);
/** Las mayúsculas que propone el modelo sobran casi siempre en versos, títulos y listas. */
const MAYUSCULAS = ['mayuscula', 'mayuscula-sobra', 'nombre', 'en:ModelCapital'];
/** De lo dudoso solo se señala lo que se puede corregir. */
const seSenala = (a: Aviso): boolean => !a.dudoso || (a.propuestas.length > 0 && !(a.modelo && MAYUSCULAS.includes(a.regla)));

const pon = StateEffect.define<Aviso[]>();
const abre = StateEffect.define<{ aviso: Aviso; foco: boolean } | null>();
/** Pide otra revisión sin que haya cambiado el texto. */
export const otraVez = StateEffect.define<null>();

const lineas = (d: Text): string => d.toString();
/** Si la nota pide en sus propiedades que Palma no la revise. */
const callada = (texto: string): boolean => /^---\n(?:(?!---).*\n)*?palma: *(?:false|no)\s*\n/.test(texto.slice(0, 4000));

/** Los avisos y sus subrayados, que viajan con el texto. */
const campo = StateField.define<{ avisos: Aviso[]; marcas: DecorationSet }>({
  create: () => ({ avisos: [], marcas: Decoration.none }),
  update(v, tr) {
    let avisos = v.avisos;
    if (tr.docChanged && avisos.length) {
      avisos = avisos.flatMap((a) => {
        if (tr.changes.touchesRange(a.ini, a.fin)) return [];
        const ini = tr.changes.mapPos(a.ini, 1);
        return ini === a.ini ? [a] : [{ ...a, ini, fin: ini + a.fin - a.ini }];
      });
    }
    for (const e of tr.effects) if (e.is(pon)) avisos = e.value;
    if (avisos === v.avisos) return v;
    const rs: Range<Decoration>[] = avisos.map((a) => Decoration.mark({ class: `palma-marca palma-${trazo(a)}` }).range(a.ini, a.fin));
    return { avisos, marcas: Decoration.set(rs, true) };
  },
  provide: (f) => EditorView.decorations.from(f, (v) => v.marcas),
});

function tarjetas(casa: Casa): StateField<Tooltip | null> {
  return StateField.define<Tooltip | null>({
    create: () => null,
    update(v, tr) {
      for (const e of tr.effects) if (e.is(abre)) return e.value && tarjeta(casa, e.value.aviso, e.value.foco);
      if (!v || tr.docChanged) return null;
      // Al tocar una nota que no tenía el foco, llegan cambios que no mueven el cursor.
      if (!tr.selection) return v;
      // Al soltar el ratón, el editor repite la selección: la tarjeta solo se va si el cursor sale de la palabra.
      const { head, empty } = tr.newSelection.main;
      return empty && head >= v.pos && head <= (v.end ?? v.pos) ? v : null;
    },
    provide: (f) => showTooltip.from(f),
  });
}

/** El logo, en un tamaño múltiplo de 16 para que cada píxel sea un cuadrado entero. */
export function logo(en: HTMLElement, lado: number): void {
  const s = en.createSvg('svg', { attr: { viewBox: '0 0 16 16', width: lado, height: lado, 'shape-rendering': 'crispEdges', 'aria-hidden': 'true' } });
  for (const t of trazos()) s.createSvg('rect', { attr: { ...t, height: 1 } });
}

/** Para que cada tarjeta tenga su nombre, aunque haya una en cada panel. */
let numero = 0;

function tarjeta(casa: Casa, a: Aviso, foco: boolean): Tooltip {
  return {
    pos: a.ini,
    end: a.fin,
    above: false,
    create: (vista) => {
      const id = `palma-mensaje-${++numero}`;
      // La tarjeta habla en la lengua de lo que corrige.
      const idioma = idiomaDelAviso(a);
      const di = (k: Clave): string => texto(idioma, k);
      const dom = createDiv({ cls: 'palma-tarjeta', attr: { role: 'dialog', lang: idioma, 'aria-labelledby': id } });
      const cierra = (): void => {
        vista.dispatch({ effects: abre.of(null) });
        vista.focus();
      };
      const boton = (en: HTMLElement, texto: string, cls: string, f: () => void): void => {
        const b = en.createEl('button', { cls });
        b.createSpan({ text: texto, cls: 'palma-palabra' });
        b.addEventListener('click', f);
      };
      const cabeza = dom.createDiv({ cls: 'palma-cabeza' });
      const dice = cabeza.createDiv({ cls: 'palma-dice' });
      const alto = dice.createDiv({ cls: 'palma-alto' });
      alto.createSpan({ cls: `palma-clase palma-${trazo(a)}`, text: rotulo(a) });
      if (a.dudoso) alto.createSpan({ cls: 'palma-posible', text: di('posible') });
      // Con «aria-label», Obsidian repetiría el mensaje en un globo.
      dice.createDiv({ cls: 'palma-mensaje', text: a.mensaje, attr: { id } });
      logo(cabeza.createDiv({ cls: 'palma-logo' }), 32);
      if (a.propuestas.length) {
        const ps = dom.createDiv({ cls: 'palma-propuestas' });
        a.propuestas.forEach((p, i) => {
          boton(ps, p.trim() === '' ? di('espacio') : p, i ? 'palma-otra' : 'palma-primera', () => {
            if (vista.state.sliceDoc(a.ini, a.fin) !== a.escrito) return;
            // Unas comillas o unas rayas se cambian las dos, y se deshacen de una vez.
            const o = i ? null : pareja(vista.state.field(campo).avisos, a);
            const otro = o && vista.state.sliceDoc(o.ini, o.fin) === o.escrito ? { from: o.ini, to: o.fin, insert: o.propuestas[0] ?? '' } : null;
            const antes = otro && otro.from < a.ini ? otro.insert.length - (otro.to - otro.from) : 0;
            vista.dispatch({ changes: [{ from: a.ini, to: a.fin, insert: p }, ...(otro ? [otro] : [])], selection: { anchor: a.ini + p.length + antes }, userEvent: 'input.complete', effects: abre.of(null) });
            vista.focus();
          });
        });
      }
      const pie = dom.createDiv({ cls: 'palma-pie' });
      if (seAprende(a.regla)) {
        boton(pie, di('aprende'), 'palma-accion', () => {
          cierra();
          casa.aprende(a.escrito);
        });
      }
      boton(pie, di('ignora'), 'palma-accion', () => {
        const otro = pareja(vista.state.field(campo).avisos, a);
        const claves = [a, ...(otro ? [otro] : [])].map((x) => claveDe(lineas(vista.state.doc), x));
        cierra();
        claves.forEach((k) => {
          casa.ignora(k);
        });
      });
      boton(pie, di('apaga'), 'palma-accion', () => {
        cierra();
        casa.apaga([a.regla, ...(a.tambien ?? [])]);
      });
      // Pulsar en la tarjeta no quita el cursor del texto.
      dom.addEventListener('mousedown', (e) => {
        e.preventDefault();
      });
      dom.addEventListener('keydown', (e) => {
        const bs = Array.from(dom.querySelectorAll('button'));
        const i = bs.indexOf(dom.ownerDocument.activeElement as HTMLButtonElement);
        const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Tab: e.shiftKey ? -1 : 1 }[e.key];
        if (e.key === 'Escape') cierra();
        else if (paso) bs[(i + paso + bs.length) % bs.length]?.focus();
        else return;
        e.preventDefault();
        e.stopPropagation();
      });
      return {
        dom,
        overlap: true,
        // Que no se salga del panel, que la cortaría.
        getCoords: (pos) => {
          const c = vista.coordsAtPos(pos) ?? vista.dom.getBoundingClientRect();
          const e = vista.dom.getBoundingClientRect();
          const left = Math.max(e.left + 4, Math.min(c.left, e.right - dom.offsetWidth - 12));
          return { left, right: left, top: c.top - 4, bottom: c.bottom + 4 };
        },
        mount: () => {
          // En un panel estrecho, la tarjeta no puede ser más ancha que él.
          dom.setCssStyles({ maxWidth: `${vista.dom.clientWidth - 16}px` });
          if (foco) dom.querySelector('button')?.focus();
        },
      };
    },
  };
}

function revisor(casa: Casa): Extension {
  return ViewPlugin.fromClass(
    class {
      private reloj: number | null = null;
      private vivo = true;
      private tecla = 0;
      /** Hay una revisión en marcha; si el texto cambia mientras tanto, se hace otra al acabar. */
      private ocupado = false;
      private otra = false;
      /** La lectura a fondo que espera, y cuántas veces ha cambiado algo: la que se quede vieja no cuenta. */
      private espera: number | null = null;
      private vuelta = 0;

      constructor(private readonly vista: EditorView) {
        // Desde ya, para que se le avise si el motor se cae antes de la primera revisión.
        casa.cuenta(vista, 0);
        this.luego(50);
      }

      update(u: ViewUpdate): void {
        if (u.docChanged && u.transactions.some((t) => t.isUserEvent('input') || t.isUserEvent('delete'))) this.tecla = Date.now();
        if (u.docChanged || u.transactions.some((t) => t.effects.some((e) => e.is(otraVez)))) {
          this.vuelta++;
          this.para();
          this.luego(PAUSA);
        }
      }

      destroy(): void {
        this.vivo = false;
        if (this.reloj !== null) window.clearTimeout(this.reloj);
        this.para();
        casa.olvida(this.vista);
      }

      private para(): void {
        if (this.espera !== null) window.clearTimeout(this.espera);
        this.espera = null;
      }

      private luego(ms: number): void {
        if (this.reloj !== null) window.clearTimeout(this.reloj);
        this.reloj = window.setTimeout(() => {
          this.reloj = null;
          void this.revisa();
        }, ms);
      }

      private async revisa(): Promise<void> {
        if (this.ocupado) {
          this.otra = true;
          return;
        }
        const texto = lineas(this.vista.state.doc);
        const calla = !casa.activo() || callada(texto);
        this.ocupado = true;
        const todos = calla ? [] : await casa.revisa(texto);
        this.ocupado = false;
        // Si el motor se ha caído, los avisos se quedan como estaban hasta que haya otro.
        if (!this.vivo || !todos) return;
        if (this.otra) {
          this.otra = false;
          this.luego(0);
        }
        const ahora = lineas(this.vista.state.doc);
        // Lo dudoso que ya estaba se queda hasta que la nota se vuelva a leer a fondo.
        const dudosos = calla ? [] : this.vista.state.field(campo).avisos.filter((a) => a.dudoso);
        this.pinta(une(recoloca(todos, texto, ahora), dudosos), ahora);
        if (calla || ahora !== texto) return;
        this.para();
        const vuelta = this.vuelta;
        this.espera = window.setTimeout(() => {
          this.espera = null;
          void this.aFondo(texto, vuelta);
        }, reposo(texto));
      }

      /** La segunda pasada, con lo dudoso y lo que lee el modelo pequeño a ratos. Se deja en cuanto cambia algo. */
      private async aFondo(texto: string, vuelta: number): Promise<void> {
        const vale = (): boolean => this.vivo && vuelta === this.vuelta;
        const todos = await casa.revisaAFondo(texto);
        if (!todos || !vale()) return;
        const viejos = this.vista.state.field(campo).avisos.filter((a) => a.modelo);
        for (let leido = 0; leido < 1; ) {
          const l = await casa.lee(texto);
          if (!vale()) return;
          if (l === 'falla') {
            this.pinta(todos, texto);
            return;
          }
          leido = l.leido;
          const hay = une(todos, l.avisos);
          this.pinta(leido < 1 ? une(hay, viejos) : hay, texto);
          if (leido === 1 && l.faltan.length > 0) casa.sinModelo(l.faltan);
        }
      }

      private pinta(todos: Aviso[], ahora: string): void {
        const { head, empty } = this.vista.state.selection.main;
        const pronto = Date.now() - this.tecla < CALMA;
        let falta = false;
        const avisos = todos.filter((a) => {
          if (!seSenala(a)) return false;
          if (pronto && empty && a.fin === head) {
            falta = true;
            return false;
          }
          return !casa.ignorado(claveDe(ahora, a));
        });
        if (falta && this.reloj === null) this.luego(CALMA);
        if (!iguales(avisos, this.vista.state.field(campo).avisos)) this.vista.dispatch({ effects: pon.of(avisos) });
        casa.cuenta(this.vista, avisos.length);
      }
    },
  );
}

export function extension(casa: Casa): Extension {
  const t = tarjetas(casa);
  return [
    campo,
    t,
    revisor(casa),
    EditorView.domEventHandlers({
      click: (e, vista) => {
        if (e.button !== 0 || e.detail > 1 || !vista.state.selection.main.empty) return false;
        const p = vista.posAtCoords({ x: e.clientX, y: e.clientY });
        const a = p === null ? undefined : vista.state.field(campo).avisos.find((x) => x.ini <= p && p <= x.fin);
        // El primer toque en una nota sin foco llega antes que el cursor: se pone aquí, para que la tarjeta no se cierre al llegar.
        const { head } = vista.state.selection.main;
        if (a && p !== null) vista.dispatch({ ...(head < a.ini || head > a.fin ? { selection: { anchor: p } } : {}), effects: abre.of({ aviso: a, foco: false }) });
        return false;
      },
    }),
    Prec.highest(
      keymap.of([
        {
          key: 'Escape',
          run: (vista) => {
            if (!vista.state.field(t)) return false;
            vista.dispatch({ effects: abre.of(null) });
            return true;
          },
        },
      ]),
    ),
  ];
}

/** Lleva al aviso siguiente al cursor, o al primero, y abre su tarjeta. Dice si había alguno. */
export function siguiente(vista: EditorView): boolean {
  const { avisos } = vista.state.field(campo);
  const c = vista.state.selection.main.head;
  const a = avisos.find((x) => x.fin >= c) ?? avisos[0];
  if (!a) return false;
  vista.dispatch({ selection: { anchor: a.fin }, scrollIntoView: true });
  vista.dispatch({ effects: abre.of({ aviso: a, foco: true }) });
  return true;
}
