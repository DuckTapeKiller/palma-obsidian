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

/** Identifica un aviso por su regla y las palabras de alrededor, sin guardar el texto: solo una huella. */
export function claveDe(texto: string, a: Aviso): string {
  const t = `${a.regla}|${texto.slice(Math.max(0, a.ini - 24), a.ini)}|${a.escrito}|${texto.slice(a.fin, a.fin + 24)}`;
  let h = 0xcbf29ce484222325n;
  for (const b of new TextEncoder().encode(t)) h = ((h ^ BigInt(b)) * 0x100000001b3n) & 0xffffffffffffffffn;
  return h.toString(36);
}
