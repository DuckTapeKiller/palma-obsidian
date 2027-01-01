/** Lo que se mete dentro de main.js al construirlo. */
declare module 'incrustado:obrero' {
  const codigo: string;
  export default codigo;
}
declare module 'incrustado:motor' {
  /** El motor y los datos, comprimidos con gzip y en base64. */
  export const wasm: string;
  export const datos: string;
  /** Las reglas y el diccionario de LanguageTool (LGPL). */
  export const languagetool: string;
  /** El que hace correr el modelo pequeño. Sus pesos se descargan aparte. */
  export const modelo: string;
  /** El motor de inglés, que es Harper. */
  export const ingles: string;
  /** Las reglas y los diccionarios ingleses de LanguageTool (LGPL). */
  export const reglasIngles: string;
  /** El tesauro de RLA-ES (LGPL). */
  export const sinonimos: string;
  export const sinonimosIngles: string;
}
declare module 'incrustado:reglas' {
  const reglas: import('./palma/tipos').Regla[];
  export default reglas;
}
