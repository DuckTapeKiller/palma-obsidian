/** Los sinónimos de una palabra, por sentidos. Cada uno dice qué trozo sustituye: con «la casa» puede ser también el artículo. */
export interface Sinonimos {
  ini: number;
  fin: number;
  escrito: string;
  idioma: 'es' | 'en';
  grupos: { ini: number; fin: number; texto: string }[][];
}

/** Un aviso del motor. Las posiciones son índices de cadena de JavaScript. */
export interface Aviso {
  ini: number;
  fin: number;
  regla: string;
  clase: Clase;
  mensaje: string;
  escrito: string;
  propuestas: string[];
  /** Otras reglas inglesas que dicen lo mismo de lo mismo: se apagan con ella. */
  tambien?: string[];
  /** Solo al revisar a fondo: puede que esté bien. */
  dudoso?: boolean;
  /** Lo dice el modelo pequeño. */
  modelo?: boolean;
}

export type Clase = 'ortografia' | 'tildes' | 'confusiones' | 'gramatica' | 'puntuacion';

export type Dialecto = 'GB' | 'US' | 'CA' | 'AU' | 'IN';
export const DIALECTOS: readonly Dialecto[] = ['GB', 'US', 'CA', 'AU', 'IN'];
/** El español de España, el de México, el del Río de la Plata y el del resto de América. */
export type Variedad = 'ES' | 'MX' | 'RP' | 'AM';
export const VARIEDADES: readonly Variedad[] = ['ES', 'MX', 'RP', 'AM'];

/** Las comillas con que se empieza en español: «así» o “así”. */
export type Comillas = 'angulares' | 'inglesas';
export const COMILLAS: readonly Comillas[] = ['angulares', 'inglesas'];

export interface Regla {
  id: string;
  /** Las del inglés van juntas; las del español, por clases. */
  clase: Clase | 'ingles';
  titulo: string;
  ejemplo: string;
  encendida: boolean;
}

export const esIngles = (regla: string): boolean => regla.startsWith('en:');

/** Si lo señalado es una palabra que se puede dar por buena. */
export const seAprende = (regla: string): boolean => ['palabra', 'nombre', 'pegadas', 'tilde', 'variedad', 'en:SpellCheck'].includes(regla);

/** Lo que se apaga al pulsar «Apagar esta regla»: las dos reglas inglesas que son un grupo entero apagan su grupo. */
export const reglaQueSeApaga = (regla: string): string => ({ 'en:SpellCheck': 'en-ortografia', 'en:SentenceCapitalization': 'en-mayuscula' })[regla] ?? regla;

/** Las reglas inglesas sueltas que se han apagado desde una tarjeta. */
export const inglesasApagadas = (reglas: Record<string, boolean>): string[] => Object.keys(reglas).filter((r) => esIngles(r) && reglas[r] === false).sort();

/** «en:ModalOf» → «Modal of»; «en:THERE_S_MANY» → «There s many»; «en:ModelAgreement» → «Agreement (thorough checks)» */
export function nombreInglesa(regla: string): string {
  if (/^en:Model[A-Z]/.test(regla)) return `${nombreInglesa(regla.replace('Model', ''))} (thorough checks)`;
  const t = regla.slice(3).replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/_+/g, ' ').trim().toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Lo que las páginas piden al fondo de la extensión. */
export type Peticion =
  | { tipo: 'revisa'; texto: string; markdown: boolean; fondo?: boolean }
  /** Que el modelo pequeño lea otro rato. */
  | { tipo: 'lee'; texto: string; markdown: boolean }
  | { tipo: 'reglas' }
  | { tipo: 'aprende'; palabra: string }
  | { tipo: 'apaga'; reglas: string[] }
  | { tipo: 'ignora'; clave: string }
  | { tipo: 'dominio' }
  | { tipo: 'cuenta'; cuantos: number }
  /** De la ventanita: que se abra el panel en la página de esa pestaña. */
  | { tipo: 'a-fondo'; tab: number }
  | { tipo: 'abre-ajustes' };

/** Lo que el fondo de la extensión pide a la página, que puede tener varios marcos. */
export type OrdenAPagina =
  /** Contesta con su ficha el primero que tenga un texto. */
  | { tipo: 'quien-tiene' }
  /** A un marco, o al de esa ficha. Contesta si había un texto que revisar. */
  | { tipo: 'abre-panel'; ficha?: string };
