// Lo que Google lee de cada página. Es lo definitivo desde el primer día: no cambia con la temporada.
import { MODO } from '../ajustes';
import { AVISO_LISTO } from './empresa';

export interface Pagina {
  ruta: string;
  titulo: string;
  descripcion: string;
  enGoogle: boolean;
  /** Fecha del último cambio de verdad. */
  cambio: string;
}

const PUBLICADA = '2026-12-04';
/** El inicio, la landing y las señales cambian con la temporada. */
const DE_TEMPORADA = { navidad: PUBLICADA, 'navidad-sin-oferta': '2026-12-17', normal: '2026-12-26' }[MODO];
const DE_COLOR = MODO === 'normal' ? '2026-12-26' : PUBLICADA;

export const paginas = {
  inicio: {
    ruta: '/',
    titulo: 'Marketing y páginas web · Arrecife Marketing Group',
    descripcion: 'Sitios web, e-commerce y landing pages a la medida. También branding, storytelling, producción audiovisual, consultoría, IA y publicidad para tu negocio.',
    enGoogle: true,
    cambio: DE_TEMPORADA,
  },
  servicios: {
    ruta: '/servicios/',
    titulo: 'Servicios de marketing · Arrecife Marketing Group',
    descripcion: 'Los nueve servicios de Arrecife: arquitectura de marca, storytelling, marca personal, producción audiovisual, consultoría, sitios web, IA y publicidad.',
    enGoogle: true,
    cambio: DE_COLOR,
  },
  landing: {
    ruta: '/landing-page/',
    titulo: 'Landing page a la medida · Arrecife Marketing Group',
    descripcion: 'Todo tu negocio en una página: diseño y código sin plantilla, preparada para Google, dominio del primer año, accesos a tu nombre y 30 días de soporte.',
    enGoogle: true,
    cambio: DE_TEMPORADA,
  },
  senales: {
    ruta: '/senales/',
    titulo: 'Cinco señales de que tu negocio ya creció · Arrecife',
    descripcion: 'Contestas lo mismo todos los días, te recomiendan y no saben dónde verte, tu libreta ya no alcanza… Cinco señales de que tu negocio ya te pide un sitio.',
    enGoogle: true,
    cambio: DE_COLOR,
  },
  pedido: {
    ruta: '/pedido/',
    titulo: 'Tu pedido · Arrecife',
    descripcion: 'Tu pedido de landing page con Arrecife. Aquí no se cobra: se manda por WhatsApp.',
    enGoogle: false,
    cambio: DE_TEMPORADA,
  },
  aviso: {
    ruta: '/aviso-de-privacidad/',
    titulo: 'Aviso de privacidad · Arrecife',
    descripcion: 'Aviso de privacidad simplificado de Arrecife Marketing Group: qué datos se usan, para qué y cómo ejercer tus derechos.',
    enGoogle: AVISO_LISTO,
    cambio: PUBLICADA,
  },
  integral: {
    ruta: '/aviso-de-privacidad/integral/',
    titulo: 'Aviso de privacidad integral · Arrecife',
    descripcion: 'Aviso de privacidad integral de Arrecife Marketing Group: datos, finalidades, transferencias y derechos ARCO.',
    enGoogle: AVISO_LISTO,
    cambio: PUBLICADA,
  },
  error: {
    ruta: '/404.html',
    titulo: 'Esta página no existe · Arrecife',
    descripcion: 'Esta página no existe. Regresa al inicio de Arrecife Marketing Group.',
    enGoogle: false,
    cambio: PUBLICADA,
  },
} satisfies Record<string, Pagina>;

export type ClavePagina = keyof typeof paginas;
