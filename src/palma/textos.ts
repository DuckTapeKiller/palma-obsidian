import { esIngles, type Aviso, type Clase, type Comillas, type Dialecto, type Regla, type Variedad } from './tipos';

/** Los idiomas en los que Palma habla. */
export type Idioma = 'es' | 'en';
export const IDIOMAS: Record<Idioma, string> = { es: 'Español', en: 'English' };

const ES = {
  // La tarjeta
  aprende: 'Añadir al diccionario',
  ignora: 'Ignorar',
  apaga: 'Apagar esta regla',
  espacio: 'un solo espacio',
  tapada: 'La página tapa o cambia esta tarjeta. Espera un momento y pulsa otra vez; si no, el diccionario y las reglas están también en los ajustes de Palma.',
  noCambia: 'Este editor no ha dejado hacer el cambio. Escríbelo a mano.',
  noGuarda: 'No se ha podido guardar. Recarga la página y vuelve a intentarlo.',
  // La revisión a fondo
  aFondo: 'Revisar a fondo',
  aFondoAyuda: 'Abre una lista con todo, también lo dudoso',
  aFondoTitulo: 'Revisión a fondo',
  posible: 'posible',
  posibleAyuda: 'Lo que lleva «posible» puede estar bien: decide tú.',
  revisando: 'Revisando…',
  nadaAFondo: 'No hay nada que corregir.',
  sinCampo: 'Pon el cursor en el texto que quieras revisar y vuelve a pulsar.',
  noRevisa: 'No se ha podido revisar. Vuelve a intentarlo.',
  largo: 'Este texto es demasiado largo para revisarlo entero.',
  // Los modelos pequeños
  modelo: 'Modelos de lenguaje',
  descarga: 'Descargar',
  descargando: 'Descargando de GitHub… Puede tardar unos minutos.',
  desdeArchivo: 'Usar un archivo',
  quitaModelo: 'Quitar',
  modeloEsta: 'Descarga terminada. Palma ya lee cada frase entera.',
  modeloMal: 'Ese archivo no es ninguno de los modelos de esta versión de Palma.',
  modeloNoBaja: 'No se ha podido descargar. Vuelve a intentarlo más tarde o, si ya tienes el archivo, elige «Usar un archivo» en los ajustes.',
  modeloNoGuarda: 'No se ha podido guardar. Comprueba que queda sitio en el disco.',
  modeloFalla: 'No se han podido leer todas las frases. Los demás avisos están completos.',
  cierra: 'Cerrar',
  // Los ajustes
  titulo: 'Palma: ajustes',
  lema: 'Corrector de español y de inglés. Todo ocurre en este ordenador: lo que escribes no se envía ni se guarda.',
  pruebalo: 'Pruébalo aquí',
  pruebaloAyuda: 'Pulsa una palabra subrayada para ver la corrección. Con el teclado:',
  lenguas: 'Idiomas',
  lenguasAyuda: 'Palma reconoce por su cuenta en qué idioma está cada frase. Lo que está en otros no lo toca.',
  corrigeEs: 'Corregir español',
  corrigeEn: 'Corregir inglés',
  otrasLenguas: 'Lo que está en otros idiomas no lo toca.',
  reconoce: 'Palma reconoce por su cuenta en qué idioma está cada frase.',
  variedad: 'Español que escribes',
  variedadAyuda: 'Cambia unas pocas tildes («vídeo» o «video») y el uso de «vos». Las palabras propias de cada país valen en todos.',
  dialecto: 'Inglés que escribes',
  comillas: 'Comillas en español',
  comillasAyuda: 'Las de dentro de una cita van siempre de otra clase.',
  interfaz: 'Idioma de Palma',
  interfazAyuda: 'El de los menús y los ajustes. Cada corrección se explica en el idioma del texto.',
  libre: 'Palma es libre',
  libreAyuda: 'Es gratis y su código está a la vista. Si echas en falta algo o quieres mejorarla, súmate.',
  github: 'Colaborar en GitHub',
  kofi: 'Invitar a un café',
  diccionario: 'Tu diccionario',
  diccionarioAyuda: 'Palabras que Palma dará por buenas. Puedes pegar varias, separadas por comas o por líneas.',
  palabraNueva: 'Palabra nueva',
  anade: 'Añadir',
  sinPalabras: 'Todavía no has añadido ninguna.',
  sitios: 'Páginas donde no se revisa',
  sitiosAyuda: 'Se apagan desde el botón de Palma, con la página abierta.',
  sinSitios: 'Se revisa en todas.',
  ignorados: 'Avisos ignorados',
  recupera: 'Volver a mostrarlos',
  reglas: 'Qué se revisa',
  inglesas: 'Reglas de inglés que has apagado',
  // El menú del navegador
  revisa: 'Revisar lo que escribo',
  revisaAyuda: 'En todas las páginas',
  aqui: 'Revisar en esta página',
  sinPagina: 'El navegador no deja revisar aquí',
  menuAyuda: 'Pulsa una palabra subrayada para corregirla. Para ir a la siguiente:',
  abreAjustes: 'Reglas, diccionario y ajustes',
  apagada: 'Apagada',
  encendida: 'Encendida',
  callada: 'Callada en esta página',
  // Obsidian
  barra: 'Palma, corrector de español y de inglés',
  barraApagada: 'Palma apagada',
  revisaNota: 'Para callar una sola nota, usa la orden «Revisar o callar esta nota».',
  siguiente: 'Corregir el siguiente aviso',
  nota: 'Revisar o callar esta nota',
  notaRevisa: 'Revisar esta nota',
  notaCalla: 'Callar en esta nota',
  enciende: 'Encender o apagar en todas las notas',
  enciendeYa: 'Encender',
  apagaYa: 'Apagar en todas las notas',
  haEncendido: 'Palma está encendida.',
  haApagado: 'Palma está apagada.',
  parada: 'Palma se ha parado. Apágala y vuelve a encenderla.',
  sinAvisos: 'No hay avisos en esta nota.',
  sinonimos: 'Sinónimos',
  sinSinonimos: 'Palma no conoce sinónimos de esta palabra.',
  sinPalabraAqui: 'Pon el cursor en una palabra.',
  todasComillas: 'Cambiar todas las comillas',
  todosDialogos: 'Corregir todos los diálogos',
  mas: 'Más',
  soloEscritorio: 'Solo en el ordenador',
  soloEscritorioAyuda: 'En el teléfono y la tableta, Palma no hace nada: iOS y Android ya traen su corrector.',
  propiedadesMal: 'No se han podido cambiar las propiedades de esta nota: están mal escritas.',
  calla: 'Palma no revisará esta nota.',
  noCalla: 'Palma revisa esta nota.',
  sinPalabra: 'Todavía no has añadido ninguna palabra.',
  anadePalabras: 'Añadir palabras',
  palabras: 'Palabras',
  palabrasAyuda: 'Puedes poner varias, separadas por comas.',
};
export type Clave = keyof typeof ES;

const EN: Record<Clave, string> = {
  aprende: 'Add to dictionary',
  ignora: 'Ignore',
  apaga: 'Turn off this rule',
  espacio: 'a single space',
  tapada: 'The page is covering or changing this card. Wait a moment and press again; the dictionary and the rules are also in Palma’s settings.',
  noCambia: 'This editor did not allow the change. Type it by hand.',
  noGuarda: 'It could not be saved. Reload the page and try again.',
  aFondo: 'Check thoroughly',
  aFondoAyuda: 'Opens a list of everything, doubtful points included',
  aFondoTitulo: 'Thorough check',
  posible: 'possible',
  posibleAyuda: 'Anything marked “possible” may be right as it is: you decide.',
  revisando: 'Checking…',
  nadaAFondo: 'There is nothing to correct.',
  sinCampo: 'Put the cursor in the text you want checked and press again.',
  noRevisa: 'It could not be checked. Try again.',
  largo: 'This text is too long to check in one go.',
  modelo: 'Language models',
  descarga: 'Download',
  descargando: 'Downloading from GitHub… It may take a few minutes.',
  desdeArchivo: 'Use a file',
  quitaModelo: 'Remove',
  modeloEsta: 'Download finished. Palma now reads each whole sentence.',
  modeloMal: 'That file is not one of the models for this version of Palma.',
  modeloNoBaja: 'It could not be downloaded. Try again later or, if you already have the file, choose “Use a file” in the settings.',
  modeloNoGuarda: 'It could not be saved. Check that there is room on the disk.',
  modeloFalla: 'Some sentences could not be read. The other corrections are complete.',
  cierra: 'Close',
  titulo: 'Palma: settings',
  lema: 'A checker for Spanish and English. Everything happens on this computer: what you write is never sent or stored.',
  pruebalo: 'Try it here',
  pruebaloAyuda: 'Click an underlined word to see the correction. With the keyboard:',
  lenguas: 'Languages',
  lenguasAyuda: 'Palma works out which language each sentence is in. It leaves any other language alone.',
  corrigeEs: 'Check Spanish',
  corrigeEn: 'Check English',
  otrasLenguas: 'Any other language is left alone.',
  reconoce: 'Palma works out which language each sentence is in.',
  variedad: 'The Spanish you write',
  variedadAyuda: 'This changes a few accents (“vídeo” or “video”) and the use of “vos”. Words particular to one country are accepted in all of them.',
  dialecto: 'The English you write',
  comillas: 'Quotation marks in Spanish',
  comillasAyuda: 'A quotation inside another always takes a different kind.',
  interfaz: 'Palma’s language',
  interfazAyuda: 'For the menus and settings. Each correction is explained in the language of the text.',
  libre: 'Palma is open source',
  libreAyuda: 'It is free and anyone can read the code. If something is missing or you want to improve it, join in.',
  github: 'Contribute on GitHub',
  kofi: 'Buy me a coffee',
  diccionario: 'Your dictionary',
  diccionarioAyuda: 'Words Palma will accept. You can paste several, separated by commas or line breaks.',
  palabraNueva: 'New word',
  anade: 'Add',
  sinPalabras: 'You have not added any yet.',
  sitios: 'Pages that are not checked',
  sitiosAyuda: 'Turn a page off from the Palma button while the page is open.',
  sinSitios: 'All of them are checked.',
  ignorados: 'Ignored corrections',
  recupera: 'Show them again',
  reglas: 'What is checked',
  inglesas: 'English rules you have turned off',
  revisa: 'Check what I write',
  revisaAyuda: 'On every page',
  aqui: 'Check this page',
  sinPagina: 'The browser does not allow checking here',
  menuAyuda: 'Click an underlined word to correct it. To go to the next one:',
  abreAjustes: 'Rules, dictionary and settings',
  apagada: 'Off',
  encendida: 'On',
  callada: 'Off on this page',
  barra: 'Palma, Spanish and English checker',
  barraApagada: 'Palma is off',
  revisaNota: 'To turn it off in one note, use the command “Check or skip this note”.',
  siguiente: 'Go to the next correction',
  nota: 'Check or skip this note',
  notaRevisa: 'Check this note',
  notaCalla: 'Skip this note',
  enciende: 'Turn on or off in all notes',
  enciendeYa: 'Turn on',
  apagaYa: 'Turn off in all notes',
  haEncendido: 'Palma is on.',
  haApagado: 'Palma is off.',
  parada: 'Palma has stopped. Turn it off and on again.',
  sinAvisos: 'There is nothing to correct in this note.',
  sinonimos: 'Synonyms',
  sinSinonimos: 'Palma knows no synonyms for this word.',
  sinPalabraAqui: 'Put the cursor on a word.',
  todasComillas: 'Change all quotation marks',
  todosDialogos: 'Correct all the dialogue',
  mas: 'More',
  soloEscritorio: 'Desktop only',
  soloEscritorioAyuda: 'On phones and tablets Palma does nothing: iOS and Android have their own spelling checker.',
  propiedadesMal: 'The properties of this note could not be changed: they contain a mistake.',
  calla: 'Palma will skip this note.',
  noCalla: 'Palma is checking this note.',
  sinPalabra: 'You have not added any words yet.',
  anadePalabras: 'Add words',
  palabras: 'Words',
  palabrasAyuda: 'You can enter several, separated by commas.',
};

const TEXTOS: Record<Idioma, Record<Clave, string>> = { es: ES, en: EN };
export const texto = (i: Idioma, k: Clave): string => TEXTOS[i][k];

/** El elegido o, si no se ha elegido, el del navegador o el de Obsidian. */
export const idiomaDe = (elegido: string | null | undefined, sistema: string): Idioma => (elegido === 'es' || elegido === 'en' ? elegido : /^es\b/i.test(sistema) ? 'es' : 'en');

/** La tarjeta habla en la lengua de lo que corrige. */
export const idiomaDelAviso = (a: Aviso): Idioma => (esIngles(a.regla) ? 'en' : 'es');

const NOMBRES: Record<Idioma, Record<Clase, string>> = {
  es: { ortografia: 'Ortografía', tildes: 'Tilde', confusiones: 'Confusión', gramatica: 'Gramática', puntuacion: 'Puntuación' },
  en: { ortografia: 'Spelling', tildes: 'Accent', confusiones: 'Mix-up', gramatica: 'Grammar', puntuacion: 'Punctuation' },
};
/** El rótulo de la tarjeta. */
export const rotulo = (a: Aviso): string => NOMBRES[idiomaDelAviso(a)][a.clase];

/** Las clases con las que se agrupan las reglas en los ajustes. */
export const GRUPOS: Record<Idioma, Record<Regla['clase'], string>> = {
  es: { ortografia: 'Ortografía', tildes: 'Tildes', confusiones: 'Confusiones', gramatica: 'Gramática', puntuacion: 'Puntuación y mayúsculas', ingles: 'Inglés' },
  en: { ortografia: 'Spanish spelling', tildes: 'Spanish accents', confusiones: 'Spanish mix-ups', gramatica: 'Spanish grammar', puntuacion: 'Spanish punctuation and capitals', ingles: 'English' },
};

export const DIALECTOS: Record<Idioma, Record<Dialecto, string>> = {
  es: { GB: 'Británico', US: 'Estadounidense', CA: 'Canadiense', AU: 'Australiano', IN: 'Indio' },
  en: { GB: 'British', US: 'American', CA: 'Canadian', AU: 'Australian', IN: 'Indian' },
};

export const VARIEDADES: Record<Idioma, Record<Variedad, string>> = {
  es: { ES: 'De España', MX: 'De México', RP: 'De Argentina, Paraguay y Uruguay', AM: 'De otro país de América' },
  en: { ES: 'From Spain', MX: 'From Mexico', RP: 'From Argentina, Paraguay or Uruguay', AM: 'From elsewhere in Latin America' },
};

export const NOMBRE_COMILLAS: Record<Idioma, Record<Comillas, string>> = {
  es: { angulares: '«Angulares»', inglesas: '“Inglesas”' },
  en: { angulares: '«Angled»', inglesas: '“Curly”' },
};

/** Los títulos de las reglas en inglés; los españoles vienen con el motor. */
const REGLAS_EN: Record<string, string> = {
  palabra: 'Misspelt words',
  nombre: 'Proper names without a capital',
  pegadas: 'Words joined or split by mistake',
  variedad: 'Forms from other countries',
  lugar: 'Places with a Spanish name',
  extranjerismo: 'Foreign words with a Spanish equivalent',
  tilde: 'Missing or unnecessary accents',
  'tilde-contexto': 'Accents that depend on the sentence',
  parecida: 'Words that sound the same',
  locucion: 'Badly formed expressions',
  articulo: 'Agreement of article and noun',
  adjetivo: 'Agreement of noun and adjective',
  sujeto: 'Agreement of subject and verb',
  haber: 'Impersonal “haber” and “hacer”',
  deque: '“Que” and “de que”',
  contraccion: 'The contractions “al” and “del”',
  enlace: '“E” and “u” before i and o',
  ordinal: '“Primera” and “tercera” before a feminine noun',
  apertura: 'Opening question and exclamation marks',
  espacios: 'Spaces next to punctuation',
  repetida: 'Repeated words',
  'signo-doble': 'Full stop after ? or !',
  pregunta: 'Questions without question marks',
  saludo: 'Punctuation of greetings',
  'mayuscula-sobra': 'Unnecessary capitals in mid-sentence',
  comillas: 'Quotation marks',
  'punto-dentro': 'Full stop before a closing quotation mark or bracket',
  'punto-final': 'Missing full stop at the end of a paragraph',
  abreviatura: 'Abbreviations without their full stop',
  raya: 'Dashes and hyphens',
  dialogo: 'Dashes in dialogue',
  coma: 'Commas with “pero”, “sino” and “así que”',
  cifras: 'Dates, times and figures',
  unidades: 'Space between a figure and its symbol',
  minuscula: 'Languages and titles in lower case',
  'le-la': '“La” used for “le”',
  'le-les': '“Le” and “les”',
  modo: 'Tenses and moods of the verb',
  solo: '“Sólo” and “éste” with an accent',
  'signo-suelto': 'Stray signs',
  mayuscula: 'Capital letter at the start of a sentence',
  meses: 'Months and days in lower case',
  'doble-espacio': 'Two spaces in a row',
  concordancia: 'Other agreements, in thorough checks',
  'falta-o-sobra': 'Missing or extra words, in thorough checks',
  'patron-tilde': 'More accents that depend on the sentence',
  'patron-confusion': 'More words and expressions that get mixed up',
  'patron-ortografia': 'More misspelt words',
  'patron-gramatica': 'More prepositions and agreement',
  'en-ortografia': 'Misspelt words',
  'en-confusiones': 'Words that get mixed up',
  'en-gramatica': 'Grammar',
  'en-signos': 'Capitals, punctuation and spaces',
  'en-mayuscula': 'Capital letter at the start of a sentence',
  'en-estilo': 'Style advice',
  posesivo: '“Detrás mío” and the like',
};
export const tituloDe = (r: Regla, i: Idioma): string => (i === 'en' ? (REGLAS_EN[r.id] ?? r.titulo) : r.titulo);

/** Lo que lleva una cifra o un nombre dentro. */
export const cuantosIgnorados = (i: Idioma, n: number): string => {
  if (i === 'en') return n === 0 ? 'You have not ignored any.' : n === 1 ? 'You have ignored one correction.' : `You have ignored ${n} corrections.`;
  return n === 0 ? 'No has ignorado ninguno.' : n === 1 ? 'Has ignorado un aviso.' : `Has ignorado ${n} avisos.`;
};
export const cuantosAvisos = (i: Idioma, n: number): string => {
  if (i === 'en') return n === 1 ? '1 correction' : `${n} corrections`;
  return n === 1 ? '1 aviso' : `${n} avisos`;
};
/** Lo que dice el panel arriba: cuántos hay y cuántos son dudosos. */
export const resumen = (i: Idioma, seguros: number, posibles: number): string => {
  if (posibles === 0) return cuantosAvisos(i, seguros);
  const p = i === 'en' ? `${posibles} possible` : posibles === 1 ? '1 posible' : `${posibles} posibles`;
  return seguros === 0 ? p : `${cuantosAvisos(i, seguros)} ${i === 'en' ? 'and' : 'y'} ${p}`;
};
// ─── los modelos que el plugin de Obsidian descarga aparte ───

const LENGUAS: Record<Idioma, Record<Idioma, string>> = { es: { es: 'el español', en: 'el inglés' }, en: { es: 'Spanish', en: 'English' } };
const lista = (i: Idioma, ls: Idioma[]): string => ls.map((l) => LENGUAS[i][l]).join(i === 'en' ? ' and ' : ' y ');
/** La oferta del panel, cuando falta alguno. */
export const ofreceModelos = (i: Idioma, ls: Idioma[], megas: number): string =>
  i === 'en'
    ? `To find more mistakes in ${lista(i, ls)}, Palma can also read each whole sentence with a small language model. It is downloaded once from GitHub (${megas} MB) and runs on this device: your text is never sent.`
    : `Para encontrar más faltas en ${lista(i, ls)}, Palma puede leer también cada frase entera con un pequeño modelo de lenguaje. Se descarga una sola vez de GitHub (${megas} MB) y funciona en este dispositivo: tu texto no se envía.`;
/** Los ajustes: qué son, cuáles están y cuáles faltan. */
export const modelosAyuda = (i: Idioma, hay: Idioma[], faltan: Idioma[], megas: number): string => {
  const en = i === 'en';
  const que = en ? 'Palma finds more mistakes when a small language model reads each whole sentence. It runs on this device: your text is never sent.' : 'Palma encuentra más faltas si un pequeño modelo de lenguaje lee cada frase entera. Funciona en este dispositivo: tu texto no se envía.';
  const esta = hay.length === 0 ? '' : en ? ` Downloaded: ${lista(i, hay)}.` : ` Descargado: ${lista(i, hay)}.`;
  const falta = faltan.length === 0 ? '' : en ? ` To download from GitHub, once: ${lista(i, faltan)} (${megas} MB).` : ` Por descargar de GitHub, una sola vez: ${lista(i, faltan)} (${megas} MB).`;
  return que + esta + falta;
};

/** Cuánto lleva leído el modelo, de 0 a 1. */
export const leyendo = (i: Idioma, leido: number): string => (i === 'en' ? `Reading each sentence: ${Math.floor(leido * 100)}%` : `Leyendo frase a frase: ${Math.floor(leido * 100)} %`);
/** `n` es lo que pone el icono: vacío si no hay ninguno. */
export const enLoQueEscribes = (i: Idioma, n: string): string => {
  if (i === 'en') return n === '' ? 'Nothing to correct in what you are writing' : `${cuantosAvisos(i, Number(n))} in what you are writing`;
  return n === '' ? 'Sin avisos en lo que estás escribiendo' : `${cuantosAvisos(i, Number(n))} en lo que estás escribiendo`;
};
export const quita = (i: Idioma, x: string): string => (i === 'en' ? `Remove ${x}` : `Quitar ${x}`);
/** El detalle de un fallo, si está en inglés: los de Palma vienen en español. */
const enIngles = (que: string): string => (/[áéíóúñ]|^sin |^falta /i.test(que) ? '' : ` (${que})`);
export const noArranca = (i: Idioma, que: string): string => (i === 'en' ? `Palma’s engine did not start${enIngles(que)}. Reload the page; if it still fails, install the extension again.` : `El motor de Palma no ha arrancado (${que}). Recarga la página; si sigue igual, vuelve a instalar la extensión.`);
export const noArrancaAqui = (i: Idioma, que: string): string => (i === 'en' ? `Palma could not start${enIngles(que)}.` : `Palma no ha podido arrancar: ${que}`);
