import type { Aviso } from './tipos';

/**
 * Mientras llega la revisión nueva, coloca los avisos de `antes` en `ahora`. Se supone un solo cambio, el tramo que difiere;
 * los avisos que lo tocan desaparecen. La idea es de Harper (`spanMapping.ts`, Apache-2.0).
 */
export function recoloca(avisos: Aviso[], antes: string, ahora: string): Aviso[] {
  if (antes === ahora) return avisos;
  const n = Math.min(antes.length, ahora.length);
  let p = 0;
  while (p < n && antes[p] === ahora[p]) p++;
  let s = 0;
  while (s < n - p && antes[antes.length - 1 - s] === ahora[ahora.length - 1 - s]) s++;
  const finViejo = antes.length - s;
  const salto = ahora.length - antes.length;
  return avisos.flatMap((a) => {
    const b = a.fin <= p ? a : a.ini >= finViejo ? { ...a, ini: a.ini + salto, fin: a.fin + salto } : null;
    if (!b) return [];
    return ahora.slice(b.ini, b.fin) === b.escrito ? [b] : [];
  });
}

/**
 * El otro signo de unas comillas o de unas rayas: se corrigen, y se ignoran, los dos a la vez. Los avisos vienen en orden.
 */
export function pareja(avisos: Aviso[], a: Aviso): Aviso | null {
  // Otra revisión puede haber traído los mismos avisos en objetos nuevos.
  const es = (x: Aviso): boolean => x === a || (x.ini === a.ini && x.fin === a.fin && x.regla === a.regla);
  const doble = ['comillas', 'punto-dentro', 'raya'];
  if (!doble.includes(a.regla)) return null;
  const abiertas: Aviso[] = [];
  for (const x of avisos) {
    const p = x.propuestas[0]?.charAt(0) ?? '';
    if (!doble.includes(x.regla) || p === '-' || p === ')') continue;
    const antes = abiertas[abiertas.length - 1];
    if (antes && PARES[antes.propuestas[0] ?? ''] === p) {
      abiertas.pop();
      if (es(antes)) return x;
      if (es(x)) return antes;
    } else if (p in PARES) abiertas.push(x);
  }
  return null;
}
const PARES: Record<string, string> = { '«': '»', '“': '”', '‘': '’', '—': '—' };

/** Todas las comillas que se pueden cambiar en el texto, con su pareja, aunque a esa le toque además mover el punto. */
export function todasLasComillas(avisos: Aviso[]): Aviso[] {
  const con = new Set<Aviso>();
  for (const a of avisos) {
    if (a.regla !== 'comillas' || a.propuestas.length === 0) continue;
    con.add(a);
    const otra = pareja(avisos, a);
    if (otra) con.add(otra);
  }
  return avisos.filter((a) => con.has(a));
}

/** Lo que se puede cambiar de una vez en el texto: las comillas, o las rayas seguras de los diálogos. */
export function todosLosIguales(avisos: Aviso[], regla: string): Aviso[] {
  if (regla === 'comillas') return todasLasComillas(avisos);
  return regla === 'dialogo' ? avisos.filter((a) => a.regla === regla && !a.dudoso && a.propuestas.length > 0) : [];
}

/** Junta los avisos de Palma con los del modelo: donde chocan, manda Palma. */
export function une(palma: Aviso[], modelo: Aviso[]): Aviso[] {
  return [...palma, ...modelo.filter((m) => !palma.some((a) => m.ini < a.fin && a.ini < m.fin))].sort((a, b) => a.ini - b.ini);
}

/** Si dos listas de avisos se ven igual. */
export function iguales(a: Aviso[], b: Aviso[]): boolean {
  const ve = (l: Aviso[]): string => JSON.stringify(l.map((x) => [x.ini, x.fin, x.regla, x.mensaje, x.propuestas]));
  return ve(a) === ve(b);
}

/** Identifica un aviso por su regla y las palabras de alrededor, sin guardar el texto: solo una huella. */
export function claveDe(texto: string, a: Aviso): string {
  const t = `${a.regla}|${texto.slice(Math.max(0, a.ini - 24), a.ini)}|${a.escrito}|${texto.slice(a.fin, a.fin + 24)}`;
  let h = 0xcbf29ce484222325n;
  for (const b of new TextEncoder().encode(t)) h = ((h ^ BigInt(b)) * 0x100000001b3n) & 0xffffffffffffffffn;
  return h.toString(36);
}

/** La frase donde está un aviso, partida en lo de antes, lo señalado y lo de después, para enseñarla en una lista. */
export function fragmento(texto: string, a: Aviso): [string, string, string] {
  const cerca = 42;
  let antes = texto.slice(Math.max(0, a.ini - cerca), a.ini).replace(/^[\s\S]*\n/, '');
  let detras = texto.slice(a.fin, a.fin + cerca).replace(/\n[\s\S]*$/, '');
  // Se corta entre palabras, y se dice que sigue.
  if (antes.length === cerca) antes = `…${antes.replace(/^\S*\s/, '')}`;
  if (detras.length === cerca) detras = `${detras.replace(/[.,;:…]*\s\S*$/, '')}…`;
  return [antes, texto.slice(a.ini, a.fin), detras];
}
