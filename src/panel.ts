import { EditorView } from '@codemirror/view';
import { ItemView, Platform, type WorkspaceLeaf } from 'obsidian';
import { claveDe, fragmento, iguales, pareja, recoloca, une } from './palma/edicion';
import type { Lectura, Lengua } from './palma/modelo';
import { idiomaDelAviso, leyendo, ofreceModelos, resumen, rotulo, texto, type Clave, type Idioma } from './palma/textos';
import type { Aviso } from './palma/tipos';
import { TRAZO, callada } from './editor';
import { megas } from './modelos';

export const PANEL = 'palma-a-fondo';
/** Lo que se espera, tras el último cambio, para revisar otra vez. */
const CALMA = 1200;

/** Lo que el panel necesita del plugin. */
export interface CasaDelPanel {
  readonly idioma: Idioma;
  /** El editor de la nota que se está viendo. */
  editorActivo(): EditorView | undefined;
  /** Si Palma está encendida. */
  activo(): boolean;
  revisaAFondo(texto: string): Promise<Aviso[] | null>;
  lee(texto: string): Promise<Lectura | 'falla'>;
  /** Descarga los modelos de esas lenguas. Solo se llama cuando la persona pulsa «Descargar». */
  bajaModelos(ls: Lengua[]): Promise<void>;
  ignorado(clave: string): boolean;
  ignora(clave: string): void;
}

/** La revisión a fondo: una lista a la derecha con todo lo que hay en la nota, también lo dudoso. */
export class Panel extends ItemView {
  private vista: EditorView | undefined;
  private texto = '';
  private avisos: Aviso[] = [];
  private reloj: number | null = null;
  private vuelta = 0;
  private cuenta: HTMLElement | null = null;
  private lista: HTMLElement | null = null;
  /** Cuánto lleva leído el modelo, y lo que ofrece descargar. Van aparte: lo primero cambia mientras lee, y el botón no debe moverse. */
  private leyendo: HTMLElement | null = null;
  private oferta: HTMLElement | null = null;
  private ofrecidos = '';
  /** Si ya se ha revisado alguna vez esta nota: hasta entonces no se dice cuántos hay. */
  private listo = false;
  icon = 'list-checks';

  constructor(
    leaf: WorkspaceLeaf,
    private readonly casa: CasaDelPanel,
  ) {
    super(leaf);
  }

  getViewType(): string {
    return PANEL;
  }

  getDisplayText(): string {
    return this.di('aFondoTitulo');
  }

  private di(k: Clave): string {
    return texto(this.casa.idioma, k);
  }

  async onOpen(): Promise<void> {
    this.monta();
    this.mira(this.casa.editorActivo());
    return Promise.resolve();
  }

  async onClose(): Promise<void> {
    this.vuelta++;
    this.para();
    return Promise.resolve();
  }

  /** Se rehace si cambia el idioma de los menús. */
  monta(): void {
    this.contentEl.empty();
    this.contentEl.addClass('palma-panel');
    this.contentEl.createEl('h4', { text: this.di('aFondoTitulo') });
    this.cuenta = this.contentEl.createDiv({ cls: 'palma-cuenta', attr: { role: 'status' } });
    this.lista = this.contentEl.createEl('ol');
    const pie = this.contentEl.createDiv({ cls: 'palma-lectura' });
    this.leyendo = pie.createEl('p');
    this.oferta = pie.createDiv();
    this.ofrecidos = '';
  }

  /** Revisa la nota de ese editor. */
  mira(vista: EditorView | undefined): void {
    this.vista = vista;
    this.vacia();
    if (vista) void this.revisa();
    else this.dice('sinNota');
  }

  /** Lo deja sin nada, y a lo que se estuviera leyendo, sin efecto. */
  private vacia(): void {
    this.vuelta++;
    this.para();
    this.avisos = [];
    this.listo = false;
    this.lista?.empty();
    this.pintaPie(null);
  }

  /** Se ha pasado a otra nota. */
  sigueA(vista: EditorView): void {
    if (vista !== this.vista) this.mira(vista);
  }

  /** El texto de un editor ha cambiado, o se ha abierto otra nota en él. */
  cambia(vista: EditorView): void {
    if (vista !== this.vista) return;
    const ahora = vista.state.doc.toString();
    if (ahora === this.texto) return;
    this.avisos = recoloca(this.avisos, this.texto, ahora);
    this.texto = ahora;
    if (this.listo) this.pinta();
    this.para();
    this.reloj = window.setTimeout(() => void this.revisa(), CALMA);
  }

  /** Se ha cerrado un editor. */
  olvida(vista: EditorView): void {
    // Al abrir otra nota en el mismo panel, el editor sigue ahí.
    if (vista === this.vista && !vista.dom.isConnected) this.mira(undefined);
  }

  private para(): void {
    if (this.reloj !== null) window.clearTimeout(this.reloj);
    this.reloj = null;
  }

  private dice(k: Clave): void {
    this.cuenta?.setText(this.di(k));
  }

  async revisa(): Promise<void> {
    const vista = this.vista;
    if (!vista) return;
    const texto = vista.state.doc.toString();
    const calla = !this.casa.activo() ? 'haApagado' : callada(texto) ? 'calla' : null;
    if (calla) {
      this.vacia();
      this.texto = texto;
      this.dice(calla);
      return;
    }
    this.para();
    const vuelta = ++this.vuelta;
    if (this.avisos.length === 0) this.dice('revisando');
    const avisos = await this.casa.revisaAFondo(texto);
    if (vuelta !== this.vuelta || vista !== this.vista) return;
    if (!avisos) {
      this.dice('noRevisa');
      return;
    }
    const ahora = vista.state.doc.toString();
    // Lo que ya había dicho el modelo se queda hasta que vuelva a leer.
    this.avisos = une(recoloca(avisos, texto, ahora), recoloca(this.avisos, this.texto, ahora).filter((a) => a.modelo));
    this.texto = ahora;
    this.listo = true;
    this.pinta();
    if (ahora === texto) await this.lee(vuelta, texto, avisos);
  }

  /** El modelo pequeño lee la nota a ratos, y lo que encuentra se va añadiendo. */
  private async lee(vuelta: number, texto: string, avisos: Aviso[]): Promise<void> {
    for (let leido = 0; leido < 1; ) {
      const l = await this.casa.lee(texto);
      // Si la nota ha cambiado, se volverá a revisar cuando la persona se pare.
      if (vuelta !== this.vuelta || this.texto !== texto) return;
      this.pintaPie(l);
      if (l === 'falla') return;
      leido = l.leido;
      const ahora = une(avisos, l.avisos);
      if (!iguales(ahora, this.avisos)) {
        this.avisos = ahora;
        this.pinta();
      }
    }
  }

  private pintaPie(l: Lectura | 'falla' | null): void {
    const { leyendo: p, oferta } = this;
    if (!p || !oferta) return;
    p.setText(!l ? '' : l !== 'falla' && l.leido < 1 ? leyendo(this.casa.idioma, l.leido) : l === 'falla' || l.falla ? this.di('modeloFalla') : '');
    const faltan = l && l !== 'falla' ? l.faltan : [];
    if (faltan.join() === this.ofrecidos) return;
    this.ofrecidos = faltan.join();
    oferta.empty();
    if (faltan.length === 0) return;
    oferta.createEl('p', { text: ofreceModelos(this.casa.idioma, faltan, megas(faltan)) });
    oferta.createEl('button', { text: this.di('descarga') }).addEventListener('click', () => void this.casa.bajaModelos(faltan));
  }

  pinta(): void {
    const lista = this.lista;
    if (!lista) return;
    const as = this.avisos.filter((a) => !this.casa.ignorado(claveDe(this.texto, a)));
    const posibles = as.filter((a) => a.dudoso).length;
    this.cuenta?.setText(as.length === 0 ? this.di('nadaAFondo') : `${resumen(this.casa.idioma, as.length - posibles, posibles)}.${posibles ? ` ${this.di('posibleAyuda')}` : ''}`);
    // El que tenía el foco deja su sitio al siguiente.
    const foco = Array.from(lista.children).findIndex((f) => f.matches(':focus-within'));
    const alto = this.contentEl.scrollTop;
    lista.empty();
    for (const a of as) this.fila(lista, a);
    this.contentEl.scrollTop = alto;
    if (foco >= 0) lista.children[Math.min(foco, as.length - 1)]?.querySelector('button')?.focus({ preventScroll: true });
  }

  private fila(lista: HTMLElement, a: Aviso): void {
    // Cada aviso habla en la lengua de lo que corrige; el panel, en la de los menús.
    const i = idiomaDelAviso(a);
    const li = lista.createEl('li', { attr: { lang: i } });
    const alto = li.createDiv({ cls: 'palma-alto' });
    alto.createSpan({ cls: `palma-clase palma-${TRAZO[a.clase]}`, text: rotulo(a) });
    if (a.dudoso) alto.createSpan({ cls: 'palma-posible', text: this.di('posible') });
    const [antes, palabra, detras] = fragmento(this.texto, a);
    const frase = li.createEl('button', { cls: 'palma-fragmento' });
    frase.appendText(antes);
    frase.createEl('mark', { text: palabra });
    frase.appendText(detras);
    frase.addEventListener('click', () => {
      this.va(a);
    });
    li.createDiv({ cls: 'palma-mensaje', text: a.mensaje });
    const ps = li.createDiv({ cls: 'palma-propuestas' });
    a.propuestas.forEach((p, n) => {
      const b = ps.createEl('button', { cls: n ? 'palma-otra' : 'palma-primera' });
      b.createSpan({ cls: 'palma-palabra', text: p.trim() === '' ? texto(i, 'espacio') : p });
      b.addEventListener('click', () => {
        this.corrige(a, p, n === 0);
      });
    });
    const b = ps.createEl('button', { cls: 'palma-ignora' });
    b.createSpan({ text: texto(i, 'ignora') });
    b.addEventListener('click', () => {
      for (const x of [a, pareja(this.avisos, a)]) if (x) this.casa.ignora(claveDe(this.texto, x));
      this.pinta();
    });
  }

  private sigue(a: Aviso): boolean {
    return this.vista?.state.sliceDoc(a.ini, a.fin) === a.escrito;
  }

  private va(a: Aviso): void {
    const v = this.vista;
    if (!v || !this.sigue(a)) return;
    v.dispatch({ selection: { anchor: a.ini, head: a.fin }, effects: EditorView.scrollIntoView(a.ini, { y: 'center' }) });
    // En un teléfono el panel tapa la nota.
    if (Platform.isPhone) this.app.workspace.rightSplit.collapse();
    v.focus();
  }

  private corrige(a: Aviso, p: string, primera: boolean): void {
    const v = this.vista;
    if (!v || !this.sigue(a)) return;
    // Unas comillas o unas rayas se cambian las dos, y se deshacen de una vez.
    const o = primera ? pareja(this.avisos, a) : null;
    v.dispatch({ changes: [{ from: a.ini, to: a.fin, insert: p }, ...(o && this.sigue(o) ? [{ from: o.ini, to: o.fin, insert: o.propuestas[0] ?? '' }] : [])], userEvent: 'input.complete' });
  }
}
