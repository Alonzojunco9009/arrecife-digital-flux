// Sólo los textos que cambian en Navidad. Todo lo demás es el definitivo.
import { MODO } from '../../ajustes';
import { cuenta, pesos, PRECIO_LISTA } from '../../datos/precios';
import type { Parcial, Textos } from '../../textos/base';
import { OFERTA } from './oferta';

const conOferta = MODO === 'navidad';

export const textos: Parcial<Textos> = {
  buscador: 'Busca un regalo para tu negocio',
  buscadorCorto: 'Busca un regalo',
  portada: { titulo: ['Regalos para', 'tu negocio'], boton: 'Ver los regalos' },
  datos: { incluye: ['Tres regalos', 'incluidos'], iconoIncluye: 'caja' },
  tienda: {
    titulo: 'Elige su regalo',
    pestanas: ['Regalos', 'Servicios'],
    cuentas: ['6 regalos', '9 servicios'],
    incluido: 'Va de regalo',
    ver: 'Ver regalo',
  },
  trabajos: { titulo: 'Regalos ya entregados' },
  pasos: { titulo: 'Así llega tu regalo' },
  pie: {
    frase: 'El mejor regalo para tu negocio es verlo crecer.',
    chica: `${conOferta ? `<span data-oferta data-nosnippet>Precio de landing page hasta el ${OFERTA.hasta}. </span>` : ''}Los regalos son dos sesiones de 90 minutos; no incluyen logo con símbolo. Aquí no se cobra.`,
  },
  menu: { tienda: 'Regalos', pasos: 'Así llega tu regalo' },
  senales: { boton: 'Elegir su regalo' },
  landing: { camino: 'Regalos', viene: 'Viene con tres regalos' },
  pedido: {
    pasos: ['Bolsa', 'Tu pedido', 'Envoltura'],
    incluido: 'De regalo',
    nota: conOferta
      ? `<span data-oferta data-nosnippet>Precio especial hasta el ${OFERTA.hasta}. Después: ${pesos(cuenta(PRECIO_LISTA).total)} con IVA.</span><span data-regular>Precio con IVA incluido.</span>`
      : 'Precio con IVA incluido.',
    boton: 'Envolver con Arrecife',
    aviso: 'Aquí no se cobra. Al envolverlo sale el botón para mandar tu pedido por WhatsApp.',
  },
  bolsaVacia: { boton: 'Ver los regalos' },
  busqueda: { tienda: 'Regalos', incluido: 'Va de regalo con tu landing page' },
  error: { boton: 'Ver los regalos' },
};
