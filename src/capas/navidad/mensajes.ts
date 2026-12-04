import { MODO } from '../../ajustes';
import type { Mensajes } from '../../textos/mensajes';
import { OFERTA } from './oferta';

/** La oferta sigue si se publicó con oferta y el seguro del navegador no la apagó. */
const hayOferta = () =>
  MODO === 'navidad' && !(typeof document !== 'undefined' && document.documentElement.classList.contains('sin-oferta'));

export const mensajes: Partial<Mensajes> = {
  lugar: 'la página de Navidad',
  pedido: 'Hola, quiero el regalo de mi negocio:',
  incluidos: 'Hola, tengo una pregunta sobre los regalos de la landing page. Los vi en la página de Navidad.',
  detalle: (color) => ` con envoltura ${color || 'guinda'}`,
  precio: () => (hayOferta() ? OFERTA.precio : null),
  colores: { guinda: 'guinda', verde: 'verde', cafe: 'café', betun: 'betún' },
};
