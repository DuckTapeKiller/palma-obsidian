import type { EditorView } from '@codemirror/view';
import { type Editor, getLanguage, MarkdownView, Menu, Notice, Plugin, requestUrl, type TFile } from 'obsidian';
import { apagadas, DE_FABRICA, limpia, orden, PaginaDeAjustes, type Ajustes } from './ajustes';
import { extension, logo, otraVez, siguiente, type Casa } from './editor';
import type { Lengua } from './palma/modelo';
import { guardaModelo, MODELOS, OtroArchivo, quitaModelos } from './modelos';
import { cuantosAvisos, idiomaDe, noArrancaAqui, texto, type Clave, type Idioma } from './palma/textos';
import { reglaQueSeApaga } from './palma/tipos';
import { Motor } from './motor';
import { Panel, PANEL, type CasaDelPanel } from './panel';

const TOPE_IGNORADOS = 2000;

export default class PalmaPlugin extends Plugin implements Casa, CasaDelPanel {
  ajustes: Ajustes = DE_FABRICA;
  private motor: Motor | null = null;
  private caidas = 0;
  private ultima = 0;
  private barra: HTMLElement | null = null;
  private readonly cuentas = new Map<EditorView, number>();
  private pagina: PaginaDeAjustes | null = null;
  private conElModelo = false;

  async onload(): Promise<void> {
    this.ajustes = limpia(await this.loadData());
    this.registerEditorExtension(extension(this));
    this.pagina = new PaginaDeAjustes(this.app, this);
    this.addSettingTab(this.pagina);

    this.registerView(PANEL, (leaf) => new Panel(leaf, this));

    this.barra = this.addStatusBarItem();
    this.barra.addClass('mod-clickable', 'palma-barra');
    this.registerDomEvent(this.barra, 'click', (e) => {
      this.menu(e);
    });
    this.registerEvent(
      this.app.workspace.on('active-leaf-change', () => {
        this.pintaBarra();
        // El panel sigue a la nota que se está viendo; al pasar a él mismo o a otra cosa, se queda como está.
        const v = this.editorActivo();
        if (v) this.paneles((p) => { p.sigueA(v); });
      }),
    );
    this.pintaBarra();
    this.ordenes();

    // Los datos del motor pesan: se abren cuando Obsidian ya se ve.
    this.app.workspace.onLayoutReady(() => {
      if (this.ajustes.encendido) this.arranca();
    });
  }

  /** El idioma en que hablan los menús, los ajustes y las órdenes. */
  get idioma(): Idioma {
    return idiomaDe(this.ajustes.interfaz, getLanguage());
  }

  di(k: Clave): string {
    return texto(this.idioma, k);
  }

  /** Se vuelven a dar de alta si cambia el idioma: la que ya está se sustituye. */
  private ordenes(): void {
    this.addCommand({
      id: 'siguiente',
      name: this.di('siguiente'),
      editorCallback: (editor) => {
        this.siguiente(editor);
      },
    });
    this.addCommand({
      id: 'a-fondo',
      name: this.di('aFondoNota'),
      editorCallback: () => void this.abrePanel(),
    });
    this.addCommand({
      id: 'nota',
      name: this.di('nota'),
      checkCallback: (mira) => {
        const f = this.app.workspace.getActiveFile();
        if (f?.extension !== 'md') return false;
        if (!mira) void this.cambiaNota(f);
        return true;
      },
    });
    this.addCommand({
      id: 'encender',
      name: this.di('enciende'),
      callback: () => {
        void this.cambia({ encendido: !this.ajustes.encendido }).then(() => new Notice(this.di(this.ajustes.encendido ? 'haEncendido' : 'haApagado')));
      },
    });
  }

  onunload(): void {
    this.motor?.termina();
    this.motor = null;
  }

  async onExternalSettingsChange(): Promise<void> {
    this.ajustes = limpia(await this.loadData());
    this.ordenes();
    this.aplica();
    this.pagina?.update();
  }

  private arranca(): Motor {
    if (!this.motor) {
      const m = new Motor(() => {
        // Si el hilo se cae, la próxima revisión abre otro, pero no sin fin.
        if (Date.now() - this.ultima > 600_000) this.caidas = 0;
        this.ultima = Date.now();
        this.caidas++;
        if (this.caidas <= 3) {
          this.motor = null;
          this.repite();
        }
        else new Notice(this.di('parada'));
      });
      m.listo.catch((e: unknown) => {
        new Notice(noArrancaAqui(this.idioma, e instanceof Error ? e.message : 'error'));
      });
      m.ajusta(apagadas(this.ajustes), this.ajustes);
      this.motor = m;
    }
    return this.motor;
  }

  async cambia(c: Partial<Ajustes>): Promise<void> {
    const antes = this.idioma;
    this.ajustes = { ...this.ajustes, ...c };
    if (this.idioma !== antes) {
      this.ordenes();
      this.paneles((p) => { p.monta(); });
    }
    if (c.encendido && this.caidas > 3) {
      this.caidas = 0;
      this.motor = null;
    }
    this.aplica();
    await this.saveData(this.ajustes);
  }

  private repite(): void {
    for (const v of this.cuentas.keys()) v.dispatch({ effects: otraVez.of(null) });
    this.paneles((p) => void p.revisa());
  }

  private aplica(): void {
    this.motor?.ajusta(apagadas(this.ajustes), this.ajustes);
    this.repite();
    this.pintaBarra();
  }

  // ─── lo que pide el editor ───

  activo(): boolean {
    return this.ajustes.encendido;
  }

  revisa(texto: string): ReturnType<Motor['revisa']> {
    return this.arranca().revisa(texto);
  }

  revisaAFondo(texto: string): ReturnType<Motor['revisa']> {
    return this.arranca().revisa(texto, true);
  }

  lee(texto: string): ReturnType<Motor['lee']> {
    return this.arranca().lee(texto);
  }

  // ─── los modelos pequeños ───

  /** Los descarga de GitHub. Solo se llama cuando la persona pulsa «Descargar». */
  bajaModelos(ls: Lengua[]): Promise<void> {
    return this.poneModelo('modeloNoBaja', async () => {
      for (const l of ls) await guardaModelo((await requestUrl({ url: MODELOS[l].url })).arrayBuffer);
    });
  }

  abreModelo(f: File): Promise<void> {
    return this.poneModelo('modeloNoGuarda', async () => {
      await guardaModelo(await f.arrayBuffer());
    });
  }

  quitaModelos(): Promise<void> {
    return this.poneModelo('modeloNoGuarda', async () => {
      await quitaModelos();
    });
  }

  /** Hace una de esas tres cosas; de una en una. */
  private async poneModelo(siFalla: Clave, f: () => Promise<void>): Promise<void> {
    if (this.conElModelo) return;
    this.conElModelo = true;
    const nota = siFalla === 'modeloNoBaja' ? new Notice(this.di('descargando'), 0) : null;
    try {
      await f();
      if (nota) new Notice(this.di('modeloEsta'));
    } catch (e) {
      console.warn('Palma: el modelo.', e);
      new Notice(this.di(e instanceof OtroArchivo ? 'modeloMal' : e instanceof DOMException ? 'modeloNoGuarda' : siFalla), 10_000);
    }
    // Aunque falle el segundo, el primero ya está.
    this.motor?.otroModelo();
    this.paneles((p) => void p.revisa());
    nota?.hide();
    this.conElModelo = false;
    this.pagina?.update();
  }

  ignorado(clave: string): boolean {
    return this.ajustes.ignorados.includes(clave);
  }

  aprende(palabra: string): void {
    void this.cambia({ palabras: orden([...this.ajustes.palabras, palabra]) });
  }

  ignora(clave: string): void {
    void this.cambia({ ignorados: [...this.ajustes.ignorados, clave].slice(-TOPE_IGNORADOS) });
  }

  apaga(reglas: string[]): void {
    void this.cambia({ reglas: { ...this.ajustes.reglas, ...Object.fromEntries(reglas.map((r) => [reglaQueSeApaga(r), false])) } });
  }

  cuenta(vista: EditorView, cuantos: number): void {
    this.cuentas.set(vista, cuantos);
    this.pintaBarra();
  }

  cambiado(vista: EditorView): void {
    this.paneles((p) => { p.cambia(vista); });
  }

  olvida(vista: EditorView): void {
    this.cuentas.delete(vista);
    this.paneles((p) => { p.olvida(vista); });
    this.pintaBarra();
  }

  // ─── la barra y las órdenes ───

  editorActivo(): EditorView | undefined {
    return this.vista();
  }

  /** Los paneles abiertos: uno, o ninguno. Obsidian puede tener la hoja sin haber cargado aún la vista. */
  private paneles(f: (p: Panel) => void): void {
    for (const h of this.app.workspace.getLeavesOfType(PANEL)) if (h.view instanceof Panel) f(h.view);
  }

  private async abrePanel(): Promise<void> {
    // Antes de abrirlo: después, la vista activa es él.
    const v = this.editorActivo();
    const h = await this.app.workspace.ensureSideLeaf(PANEL, 'right', { active: false, reveal: true });
    if (h.view instanceof Panel) h.view.mira(v);
  }

  private vista(editor?: Editor): EditorView | undefined {
    const e = editor ?? this.app.workspace.getActiveViewOfType(MarkdownView)?.editor;
    // Obsidian no publica el tipo de este campo, pero es la vía que enseña su documentación.
    return (e as unknown as { cm?: EditorView } | undefined)?.cm;
  }

  private pintaBarra(): void {
    const v = this.vista();
    const n = v ? (this.cuentas.get(v) ?? 0) : 0;
    if (!this.barra) return;
    this.barra.empty();
    this.barra.setAttribute('aria-label', this.di('barra'));
    logo(this.barra, 16);
    this.barra.createSpan({ text: !this.ajustes.encendido ? this.di('barraApagada') : n === 0 ? 'Palma' : cuantosAvisos(this.idioma, n) });
  }

  private siguiente(editor?: Editor): void {
    const v = this.vista(editor);
    if (v && !siguiente(v)) new Notice(this.di('sinAvisos'));
  }

  private async cambiaNota(f: TFile): Promise<void> {
    let calla = false;
    try {
      await this.app.fileManager.processFrontMatter(f, (p: Record<string, unknown>) => {
        if (p.palma === false) delete p.palma;
        else {
          p.palma = false;
          calla = true;
        }
      });
    } catch {
      new Notice(this.di('propiedadesMal'));
      return;
    }
    new Notice(this.di(calla ? 'calla' : 'noCalla'));
  }

  private menu(e: MouseEvent): void {
    const m = new Menu();
    const f = this.app.workspace.getActiveFile();
    if (this.ajustes.encendido && f?.extension === 'md') {
      m.addItem((i) => i.setTitle(this.di('siguiente')).setIcon('arrow-down').onClick(() => { this.siguiente(); }));
      m.addItem((i) => i.setTitle(this.di('aFondo')).setIcon('list-checks').onClick(() => void this.abrePanel()));
      const calla: unknown = this.app.metadataCache.getFileCache(f)?.frontmatter?.palma;
      m.addItem((i) => i.setTitle(this.di(calla === false ? 'notaRevisa' : 'notaCalla')).setIcon('file-text').onClick(() => void this.cambiaNota(f)));
      m.addSeparator();
    }
    m.addItem((i) => i.setTitle(this.di(this.ajustes.encendido ? 'apagaYa' : 'enciendeYa')).setIcon('power').onClick(() => void this.cambia({ encendido: !this.ajustes.encendido })));
    m.showAtMouseEvent(e);
  }
}
