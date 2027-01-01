import type { EditorView } from '@codemirror/view';
import { type Editor, getLanguage, MarkdownView, Menu, Notice, Platform, Plugin, requestUrl, type TFile } from 'obsidian';
import { apagadas, DE_FABRICA, limpia, orden, PaginaDeAjustes, type Ajustes } from './ajustes';
import { extension, logo, otraVez, palabraEn, siguiente, sinonimosDe, type Casa } from './editor';
import type { Lengua } from './palma/modelo';
import { guardaModelo, megas, MODELOS, OtroArchivo, quitaModelos } from './modelos';
import { cuantosAvisos, idiomaDe, noArrancaAqui, ofreceModelos, texto, type Clave, type Idioma } from './palma/textos';
import { reglaQueSeApaga } from './palma/tipos';
import { Motor } from './motor';

const TOPE_IGNORADOS = 2000;

export default class PalmaPlugin extends Plugin implements Casa {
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

    this.barra = this.addStatusBarItem();
    this.barra.addClass('mod-clickable', 'palma-barra');
    this.registerDomEvent(this.barra, 'click', (e) => {
      this.menu(e);
    });
    this.registerEvent(
      this.app.workspace.on('active-leaf-change', () => {
        this.pintaBarra();
      }),
    );
    this.registerEvent(
      this.app.workspace.on('editor-menu', (m, editor) => {
        const v = this.vista(editor);
        if (!v || !this.daSinonimos() || palabraEn(v) === null) return;
        m.addItem((i) => i.setTitle(this.di('sinonimos')).setIcon('book-a').onClick(() => void this.buscaSinonimos(editor)));
      }),
    );
    this.pintaBarra();
    this.ordenes();

    // Los datos del motor pesan: se abren cuando Obsidian ya se ve.
    this.app.workspace.onLayoutReady(() => {
      if (this.activo()) this.arranca();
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
      editorCheckCallback: (mira, editor) => {
        if (this.enReposo()) return false;
        if (!mira) this.siguiente(editor);
        return true;
      },
    });
    this.addCommand({
      id: 'sinonimos',
      name: this.di('sinonimos'),
      editorCheckCallback: (mira, editor) => {
        if (!this.daSinonimos()) return false;
        if (!mira) void this.buscaSinonimos(editor);
        return true;
      },
    });
    this.addCommand({
      id: 'nota',
      name: this.di('nota'),
      checkCallback: (mira) => {
        const f = this.app.workspace.getActiveFile();
        if (f?.extension !== 'md' || this.enReposo()) return false;
        if (!mira) void this.cambiaNota(f);
        return true;
      },
    });
    this.addCommand({
      id: 'encender',
      name: this.di('enciende'),
      checkCallback: (mira) => {
        if (this.enReposo()) return false;
        if (!mira) void this.cambia({ encendido: !this.ajustes.encendido }).then(() => new Notice(this.di(this.ajustes.encendido ? 'haEncendido' : 'haApagado')));
        return true;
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
    if (this.idioma !== antes) this.ordenes();
    if (c.encendido && this.caidas > 3) {
      this.caidas = 0;
      this.motor = null;
    }
    this.aplica();
    await this.saveData(this.ajustes);
  }

  private repite(): void {
    for (const v of this.cuentas.keys()) v.dispatch({ effects: otraVez.of(null) });
  }

  private aplica(): void {
    if (this.enReposo()) {
      this.motor?.termina();
      this.motor = null;
    }
    this.motor?.ajusta(apagadas(this.ajustes), this.ajustes);
    this.repite();
    this.pintaBarra();
  }

  // ─── lo que pide el editor ───

  activo(): boolean {
    return this.ajustes.encendido && !this.enReposo();
  }

  /** En el móvil, si se ha pedido que Palma trabaje solo en el ordenador. */
  private enReposo(): boolean {
    return this.ajustes.soloEscritorio && Platform.isMobile;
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

  /** Se ofrece una sola vez por lengua, en un aviso; después, están en los ajustes. */
  sinModelo(ls: Lengua[]): void {
    const nuevas = ls.filter((l) => !this.ajustes.ofrecidos.includes(l));
    if (nuevas.length === 0 || this.conElModelo) return;
    this.ajustes = { ...this.ajustes, ofrecidos: [...this.ajustes.ofrecidos, ...nuevas] };
    void this.saveData(this.ajustes);
    const nota = new Notice(
      createFragment((f) => {
        f.createDiv({ text: ofreceModelos(this.idioma, nuevas, megas(nuevas)) });
        f.createEl('button', { cls: 'mod-cta palma-descarga', text: this.di('descarga') }).addEventListener('click', () => {
          nota.hide();
          void this.bajaModelos(nuevas);
        });
      }),
      60_000,
    );
  }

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
    this.repite();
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

  olvida(vista: EditorView): void {
    this.cuentas.delete(vista);
    this.pintaBarra();
  }

  // ─── la barra y las órdenes ───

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

  private daSinonimos(): boolean {
    return this.activo() && (this.ajustes.es || this.ajustes.en);
  }

  sinonimos(texto: string, sitio: number): ReturnType<Motor['sinonimos']> {
    return this.daSinonimos() ? this.arranca().sinonimos(texto, sitio) : Promise.resolve(null);
  }

  private async buscaSinonimos(editor: Editor): Promise<void> {
    const v = this.vista(editor);
    const sitio = v ? palabraEn(v) : null;
    if (!v || sitio === null) {
      new Notice(this.di('sinPalabraAqui'));
      return;
    }
    if (!(await sinonimosDe(this, v, sitio))) new Notice(this.di('sinSinonimos'));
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
      const calla: unknown = this.app.metadataCache.getFileCache(f)?.frontmatter?.palma;
      m.addItem((i) => i.setTitle(this.di(calla === false ? 'notaRevisa' : 'notaCalla')).setIcon('file-text').onClick(() => void this.cambiaNota(f)));
      m.addSeparator();
    }
    m.addItem((i) => i.setTitle(this.di(this.ajustes.encendido ? 'apagaYa' : 'enciendeYa')).setIcon('power').onClick(() => void this.cambia({ encendido: !this.ajustes.encendido })));
    m.showAtMouseEvent(e);
  }
}
