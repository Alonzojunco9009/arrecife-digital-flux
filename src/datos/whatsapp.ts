// Todos los mensajes de WhatsApp. Siempre salen como enlace normal; nunca se abre solo.
import { M } from '../textos/mensajes';
import { PRECIO_LISTA, cuenta, pesos } from './precios';

export const NUMERO = '525551001884';
export const enlace = (texto: string) => `https://wa.me/${NUMERO}?text=${encodeURIComponent(texto)}`;

const vi = (que: 'Lo' | 'La' | 'Los') => `${que} vi en ${M.lugar}.`;

export const mensajes: Record<string, string> = {
  general: `Hola, me gustaría más información. ${vi('Los')}`,
  'sitio-web': `Hola, me interesa un sitio web para mi negocio. ${vi('Lo')}`,
  'e-commerce': `Hola, me interesa vender en línea. ${vi('Lo')}`,
  landing: `Hola, tengo una pregunta sobre la landing page. ${vi('La')}`,
  incluidos: M.incluidos,
  nose: 'Hola, no sé qué servicio necesita mi negocio. ¿Me ayudan?',
};

export const deServicio = (nombre: string) => `Hola, me interesa ${nombre}. ${vi('Lo')}`;
export const deBusqueda = (palabra: string) => `Hola, busco «${palabra}» para mi negocio. ¿Me ayudan?`;

const enLista = (a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} y ${a[a.length - 1]}`);

/** El pedido, en renglones. «También me gustó» sólo sale si hay algo. */
export function dePedido({ color = '', gustos = [] as string[], precio = M.precio() ?? PRECIO_LISTA } = {}) {
  const renglones = [`• Landing page${M.detalle(color)}`, `• Total: ${pesos(cuenta(precio).total)} con IVA`];
  if (gustos.length) renglones.push(`• También me gustó: ${enLista(gustos)}`);
  return `${M.pedido}\n${renglones.join('\n')}\n\n${vi('Lo')}`;
}
