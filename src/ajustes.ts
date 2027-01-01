import { type App, ButtonComponent, Modal, PluginSettingTab, type SettingDefinitionItem, setIcon, Setting } from 'obsidian';
import reglas from 'incrustado:reglas';
import { todasLasApagadas, type Lenguas } from './palma/bilingue';
import { KOFI, REPOSITORIO } from './palma/enlaces';
import type { Lengua } from './palma/modelo';
import { cuantosIgnorados, DIALECTOS as NOMBRE_DIALECTO, GRUPOS, IDIOMAS, modelosAyuda, NOMBRE_COMILLAS, tituloDe, VARIEDADES as NOMBRE_VARIEDAD, type Clave, type Idioma } from './palma/textos';
import { COMILLAS, DIALECTOS, inglesasApagadas, nombreInglesa, VARIEDADES, type Dialecto, type Variedad } from './palma/tipos';
import type PalmaPlugin from './main';
import { LENGUAS, losQueHay, megas } from './modelos';

export interface Ajustes extends Lenguas {
  encendido: boolean;
  /** En el teléfono y la tableta, nada. */
  soloEscritorio: boolean;
  /** El idioma de los menús; `null` si no se ha elegido: el de Obsidian. */
  interfaz: Idioma | null;
  /** Reglas cuyo estado ha cambiado la persona. */
  reglas: Record<string, boolean>;
  palabras: string[];
  ignorados: string[];
  /** De qué lenguas se ha ofrecido ya el modelo. */
  ofrecidos: Lengua[];
}

export const DE_FABRICA: Ajustes = { encendido: true, soloEscritorio: false, es: true, en: true, dialecto: 'GB', variedad: 'ES', comillas: 'angulares', interfaz: null, reglas: {}, palabras: [], ignorados: [], ofrecidos: [] };

/** Solo entra lo que tiene la forma debida: el archivo puede venir de otra versión o a medias. */
export function limpia(x: unknown): Ajustes {
  const o = (typeof x === 'object' && x !== null ? x : {}) as Record<string, unknown>;
  const textos = (y: unknown): string[] => (Array.isArray(y) ? y.filter((z): z is string => typeof z === 'string') : []);
  const r = typeof o.reglas === 'object' && o.reglas !== null ? Object.entries(o.reglas).filter((e): e is [string, boolean] => typeof e[1] === 'boolean') : [];
  const d = DIALECTOS.find((x) => x === o.dialecto) ?? 'GB';
  const v = VARIEDADES.find((x) => x === o.variedad) ?? 'ES';
  const c = COMILLAS.find((x) => x === o.comillas) ?? 'angulares';
  const i = o.interfaz === 'es' || o.interfaz === 'en' ? o.interfaz : null;
  return { encendido: o.encendido !== false, soloEscritorio: o.soloEscritorio === true, es: o.es !== false, en: o.en !== false, dialecto: d, variedad: v, comillas: c, interfaz: i, reglas: Object.fromEntries(r), palabras: textos(o.palabras), ignorados: textos(o.ignorados), ofrecidos: LENGUAS.filter((l) => textos(o.ofrecidos).includes(l)) };
}

/** Aquí todo se señala en la nota: sobra lo que la extensión dice de su revisión a fondo. */
const sinFondo = (t: string): string => t.replace(/(?:, al revisar a fondo|, in thorough checks| \(thorough checks\))$/, '');
const nombreSuelta = (r: string): string => sinFondo(nombreInglesa(r));

export class PaginaDeAjustes extends PluginSettingTab {
  constructor(
    app: App,
    private readonly palma: PalmaPlugin,
  ) {
    super(app, palma);
  }

  getSettingDefinitions(): SettingDefinitionItem[] {
    const a = this.palma.ajustes;
    const i = this.palma.idioma;
    const di = (k: Clave): string => this.palma.di(k);
    // Dos reglas que dicen lo mismo pueden llamarse igual: van juntas.
    const sueltas = [...new Set(inglesasApagadas(a.reglas).map(nombreSuelta))];
    return [
      {
        name: di('interfaz'),
        desc: di('interfazAyuda'),
        // Arriba del todo, para quien abre los ajustes en una lengua que no es la suya.
        render: (s) => {
          for (const [v, nombre] of Object.entries(IDIOMAS) as [Idioma, string][]) {
            s.addButton((b) => {
              b.setButtonText(nombre).onClick(() => {
                void this.palma.cambia({ interfaz: v }).then(() => {
                  this.update();
                });
              });
              if (v === i) b.setCta();
              b.buttonEl.setAttr('aria-pressed', String(v === i));
            });
          }
        },
      },
      { name: di('revisa'), desc: di('revisaNota'), control: { type: 'toggle', key: 'encendido' } },
      { name: di('soloEscritorio'), desc: di('soloEscritorioAyuda'), control: { type: 'toggle', key: 'soloEscritorio' } },
      {
        type: 'group',
        heading: di('lenguas'),
        items: [
          { name: di('corrigeEs'), desc: di('reconoce'), control: { type: 'toggle', key: 'es' } },
          { name: di('corrigeEn'), desc: di('otrasLenguas'), control: { type: 'toggle', key: 'en' } },
          { name: di('variedad'), desc: di('variedadAyuda'), control: { type: 'dropdown', key: 'variedad', options: NOMBRE_VARIEDAD[i] } },
          { name: di('comillas'), desc: di('comillasAyuda'), control: { type: 'dropdown', key: 'comillas', options: NOMBRE_COMILLAS[i] } },
          { name: di('dialecto'), control: { type: 'dropdown', key: 'dialecto', options: NOMBRE_DIALECTO[i] } },
        ],
      },
      {
        name: di('modelo'),
        desc: modelosAyuda(i, [], LENGUAS, megas(LENGUAS)),
        render: (s) => {
          void this.modelos(s);
        },
      },
      ...Object.entries(GRUPOS[i]).map(([clase, heading]): SettingDefinitionItem => ({
        type: 'group',
        heading,
        items: reglas.filter((r) => r.clase === clase).map((r) => ({ name: sinFondo(tituloDe(r, i)), desc: r.ejemplo, control: { type: 'toggle' as const, key: `regla:${r.id}` } })),
      })),
      ...(sueltas.length
        ? [
            {
              type: 'list',
              heading: di('inglesas'),
              items: sueltas.map((name) => ({ name, searchable: false })),
              onDelete: (n) => {
                void this.palma.cambia({ reglas: Object.fromEntries(Object.entries(this.palma.ajustes.reglas).filter(([r]) => nombreSuelta(r) !== sueltas[n])) }).then(() => {
                  this.update();
                });
              },
            } satisfies SettingDefinitionItem,
          ]
        : []),
      {
        type: 'list',
        heading: di('diccionario'),
        emptyState: di('sinPalabra'),
        items: a.palabras.map((p) => ({ name: p, searchable: false })),
        onDelete: (n) => {
          void this.palma.cambia({ palabras: a.palabras.filter((_, j) => j !== n) }).then(() => {
            this.update();
          });
        },
        addItem: {
          name: di('anadePalabras'),
          action: () => {
            new PidePalabras(this.app, di, (ps) => {
              void this.palma.cambia({ palabras: orden([...a.palabras, ...ps]) }).then(() => {
                this.update();
              });
            }).open();
          },
        },
      },
      {
        name: di('ignorados'),
        desc: cuantosIgnorados(i, a.ignorados.length),
        render: (s) => {
          s.addButton((b) => {
            b.setButtonText(di('recupera'))
              .setDisabled(this.palma.ajustes.ignorados.length === 0)
              .onClick(() => {
                void this.palma.cambia({ ignorados: [] }).then(() => {
                  this.update();
                });
              });
          });
        },
      },
      {
        name: di('libre'),
        desc: di('libreAyuda'),
        render: (s) => {
          s.addButton((b) => {
            b.setButtonText(di('github')).onClick(() => {
              window.open(REPOSITORIO);
            });
          });
          s.addButton((b) => {
            b.setTooltip(di('kofi')).onClick(() => {
              window.open(KOFI);
            });
            b.buttonEl.addClass('palma-kofi');
            const dentro = b.buttonEl.createSpan({ cls: 'palma-kofi-dentro' });
            setIcon(dentro.createSpan({ cls: 'palma-corazon' }), 'heart');
            dentro.createSpan({ text: 'Ko-fi' });
          });
        },
      },
    ];
  }

  /** Los botones dependen de qué modelos están ya descargados. */
  private async modelos(s: Setting): Promise<void> {
    const di = (k: Clave): string => this.palma.di(k);
    const hay: Lengua[] = await losQueHay().catch(() => []);
    // Los de las lenguas que se corrigen.
    const faltan = LENGUAS.filter((l) => !hay.includes(l) && this.palma.ajustes[l]);
    s.setDesc(modelosAyuda(this.palma.idioma, hay, faltan, megas(faltan)));
    if (hay.length > 0) {
      s.addButton((b) => {
        b.setButtonText(di('quitaModelo')).onClick(() => void this.palma.quitaModelos());
      });
    }
    if (faltan.length === 0) return;
    const archivo = s.controlEl.createEl('input', { type: 'file', cls: 'palma-archivo', attr: { accept: '.bin' } });
    archivo.addEventListener('change', () => {
      const f = archivo.files?.[0];
      if (f) void this.palma.abreModelo(f);
    });
    s.addButton((b) => {
      b.setButtonText(di('desdeArchivo')).onClick(() => {
        archivo.click();
      });
    }).addButton((b) => {
      b.setButtonText(di('descarga'))
        .setCta()
        .onClick(() => void this.palma.bajaModelos(faltan));
    });
  }

  getControlValue(key: string): unknown {
    const a = this.palma.ajustes;
    if (key === 'encendido' || key === 'soloEscritorio' || key === 'es' || key === 'en' || key === 'dialecto' || key === 'variedad' || key === 'comillas') return a[key];
    const id = key.replace('regla:', '');
    return a.reglas[id] ?? reglas.find((r) => r.id === id)?.encendida ?? true;
  }

  async setControlValue(key: string, value: unknown): Promise<void> {
    const v = value === true;
    if (key === 'dialecto') {
      const dialecto = DIALECTOS.find((x): x is Dialecto => x === value);
      if (dialecto) await this.palma.cambia({ dialecto });
      return;
    }
    if (key === 'variedad') {
      const variedad = VARIEDADES.find((x): x is Variedad => x === value);
      if (variedad) await this.palma.cambia({ variedad });
      return;
    }
    if (key === 'comillas') {
      const comillas = COMILLAS.find((x) => x === value);
      if (comillas) await this.palma.cambia({ comillas });
      return;
    }
    await this.palma.cambia(key === 'encendido' || key === 'soloEscritorio' || key === 'es' || key === 'en' ? { [key]: v } : { reglas: { ...this.palma.ajustes.reglas, [key.replace('regla:', '')]: v } });
  }
}

export const orden = (xs: string[]): string[] => [...new Set(xs.map((x) => x.trim().toLowerCase()).filter(Boolean))].sort((x, y) => x.localeCompare(y, 'es'));

export const apagadas = (a: Ajustes): string =>
  todasLasApagadas(
    reglas.filter((r) => !(a.reglas[r.id] ?? r.encendida)).map((r) => r.id),
    a.reglas,
  );

class PidePalabras extends Modal {
  constructor(
    app: App,
    private readonly di: (k: Clave) => string,
    private readonly hecho: (ps: string[]) => void,
  ) {
    super(app);
  }

  onOpen(): void {
    this.setTitle(this.di('anadePalabras'));
    let texto = '';
    const acaba = (): void => {
      const ps = texto.split(/[,;\s]+/).filter(Boolean);
      this.close();
      if (ps.length) this.hecho(ps);
    };
    new Setting(this.contentEl).setName(this.di('palabras')).setDesc(this.di('palabrasAyuda')).addText((t) => {
      t.onChange((v) => {
        texto = v;
      });
      t.inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.isComposing) acaba();
      });
    });
    new ButtonComponent(this.contentEl.createDiv({ cls: 'modal-button-container' })).setButtonText(this.di('anade')).setCta().onClick(acaba);
  }

  onClose(): void {
    this.contentEl.empty();
  }
}
