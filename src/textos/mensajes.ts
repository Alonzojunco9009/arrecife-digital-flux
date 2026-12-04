// Lo que cambia por temporada en los mensajes de WhatsApp. Va aparte de los textos
// de la página para que el celular no cargue de más.
import { mensajes as deLaCapa } from '@capa/mensajes';

export interface Mensajes {
  /** «Lo vi en …» */
  lugar: string;
  pedido: string;
  incluidos: string;
  /** Lo que sigue a «Landing page» en el pedido. */
  detalle: (color: string) => string;
  /** Precio del pedido antes de IVA; null = el regular. */
  precio: () => number | null;
  /** Las envolturas que se pueden elegir: clave → como se escribe. */
  colores: Record<string, string>;
}

const base: Mensajes = {
  lugar: 'su página',
  pedido: 'Hola, quiero este pedido:',
  incluidos: 'Hola, tengo una pregunta sobre lo que incluye la landing page. Lo vi en su página.',
  detalle: () => '',
  precio: () => null,
  colores: {},
};

export const M: Mensajes = { ...base, ...deLaCapa };
