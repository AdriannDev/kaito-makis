import { soles } from './barra';
import type { Local } from './hours';

export interface Item { id: string; name: string; price: number }
export interface Linea extends Item { n: number }

/** Más que esto se conversa con el local, no se cuenta con un botón. */
export const MAX = 30;

const centavos = (n: number) => Math.round(n * 100) / 100;

export function cambiar(pedido: Linea[], item: Item, delta: number): Linea[] {
  const hay = pedido.find((l) => l.id === item.id);
  const n = Math.min(MAX, Math.max(0, (hay?.n ?? 0) + delta));
  if (!hay) return n ? [...pedido, { ...item, n }] : pedido;
  return n ? pedido.map((l) => (l === hay ? { ...l, n } : l)) : pedido.filter((l) => l !== hay);
}

export const piezas = (pedido: Linea[]) => pedido.reduce((t, l) => t + l.n, 0);
export const total = (pedido: Linea[]) => centavos(pedido.reduce((t, l) => t + l.n * l.price, 0));

/** Se guardan solo id y cantidad: nombre y precio salen siempre de la carta de hoy. */
export const guardar = (pedido: Linea[]) => JSON.stringify(pedido.map((l) => [l.id, l.n]));

export function leer(texto: string | null, carta: Map<string, { name: string; price: number }>): Linea[] {
  let datos: unknown;
  try {
    datos = JSON.parse(texto ?? '');
  } catch {
    return [];
  }
  if (!Array.isArray(datos)) return [];
  return datos.flatMap((d) => {
    if (!Array.isArray(d)) return [];
    const [id, n] = d as [unknown, unknown];
    const plato = typeof id === 'string' ? carta.get(id) : undefined;
    if (!plato || !Number.isInteger(n) || (n as number) < 1) return [];
    return [{ id: id as string, ...plato, n: Math.min(MAX, n as number) }];
  });
}

export interface Pedido { local: Local; modo: 'delivery' | 'recojo'; lineas: Linea[]; nota?: string }

export function pedidoMessage({ local, modo, lineas, nota }: Pedido) {
  return [
    `Hola, Kaito ${local.name}. Quiero pedir para ${modo === 'delivery' ? 'delivery' : 'recoger'}:`,
    ...lineas.map((l) => `- ${l.n} × ${l.name}: ${soles(centavos(l.n * l.price))}`),
    `Total según la web: ${soles(total(lineas))}`,
    ...(nota?.trim() ? [`Nota: ${nota.trim()}`] : []),
    `¿Me confirman el total y ${modo === 'delivery' ? 'en cuánto llega' : 'desde qué hora paso'}, por favor?`,
  ].join('\n');
}
