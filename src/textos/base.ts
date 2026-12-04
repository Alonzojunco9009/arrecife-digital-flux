// Todos los textos definitivos. Lo que cambia por temporada lo pone la capa (src/capas/…).
import { presentacion } from '../datos/presentacion';

export const base = {
  buscador: '¿Qué necesita tu negocio?',
  buscadorCorto: 'Buscar',
  portada: {
    titulo: ['Marketing y', 'páginas web', 'para tu negocio'],
    texto: ['Sitio web, e-commerce', 'o landing page, a la medida.'],
    boton: 'Ver la tienda',
  },
  categorias: 'Elige por dónde empezar',
  datos: {
    tiempo: ['Lista en', '3 semanas'],
    accesos: ['Código y accesos a tu nombre'],
    incluye: ['Consultoría', 'incluida'],
    iconoIncluye: 'platica',
  },
  frase: { titulo: 'Cuando tu negocio te pide un sitio, es porque ya creció.', boton: 'Ver las señales' },
  tienda: {
    titulo: 'Elige lo que necesitas',
    baja: 'Cada uno se hace a la medida de tu negocio.',
    pestanas: ['Páginas web', 'Servicios'],
    cuentas: ['6 opciones', '9 servicios'],
    medida: 'A la medida',
    incluido: 'Incluido',
    ver: 'Ver',
    preguntar: 'Preguntar',
    nose: '¿No sabes cuál necesitas?',
    escribenos: 'Escríbenos',
  },
  trabajos: { titulo: 'Trabajos entregados', baja: 'Tres sitios y una app, ya funcionando.' },
  quienes: {
    arriba: 'Quiénes somos',
    titulo: 'Convertimos tu visión en estructura y la estrategia en resultados.',
    texto: 'Acompañamos a emprendedores y marcas con visión estratégica. Y creamos entornos donde sus ideas puedan evolucionar.',
    palabras: ['Estrategia', 'Estructura', 'Resultados', 'Crecimiento'],
  },
  pasos: {
    titulo: 'Así trabajamos',
    lista: [
      { t: 'Nos sentamos contigo', d: '90 minutos para entender tu negocio y tu marca.' },
      { t: 'Te enseñamos el diseño', d: 'Lo apruebas antes de programar.' },
      { t: 'La programamos', d: 'Y te la enseñamos funcionando.' },
      { t: 'Ajustamos y publicamos', d: 'Con todo a tu nombre.' },
    ],
  },
  preguntas: 'Preguntas',
  pie: {
    frase: presentacion.decisiones,
    chica: 'Con tu landing page: dos sesiones de 90 minutos; no incluyen logo con símbolo. Aquí no se cobra.',
  },
  menu: {
    tienda: 'Páginas web',
    servicios: 'Servicios',
    senales: 'Cinco señales',
    pasos: 'Así trabajamos',
    preguntas: 'Preguntas',
    quienes: 'Quiénes somos',
    escribenos: 'Escríbenos por WhatsApp',
  },
  senales: {
    camino: 'Ya creció',
    titulo: 'Cinco señales de que ya creció',
    baja: 'Si reconoces una, tu negocio ya te pide un sitio.',
    cierre: '¿Reconociste alguna?',
    boton: 'Ver la tienda',
  },
  landing: {
    camino: 'Páginas web',
    baja: 'Todo tu negocio en una página, hecha a la medida.',
    tiempo: 'Lista 3 semanas después de tu material',
    equipos: 'Para celular, tableta y computadora',
    agregar: 'Agregar a la bolsa',
    preguntar: 'Preguntar por WhatsApp',
    incluye: 'Qué incluye',
    necesitamos: 'Qué necesitamos de ti',
    entrega: 'Cómo se entrega',
    viene: 'Viene con',
  },
  pedido: {
    pasos: ['Bolsa', 'Tu pedido', 'Listo'],
    titulo: 'Tu pedido',
    cantidad: 'Cantidad: 1',
    incluido: 'Incluido',
    subtotal: 'Subtotal',
    iva: 'IVA',
    total: 'Total',
    nota: 'Precio con IVA incluido.',
    boton: 'Mandar mi pedido',
    aviso: 'Aquí no se cobra. Se abre WhatsApp con tu pedido ya escrito.',
    gusto: 'También te gustó',
    copiar: 'Copiar mi pedido',
    copiado: 'Copiado',
    oEscribe: 'o escríbenos al',
  },
  listo: {
    titulo: 'Tu pedido está listo',
    texto: 'Si WhatsApp no se abrió, toca el botón. Ahí mismo acuerdas el pago.',
    boton: 'Mandar por WhatsApp',
  },
  bolsaVacia: { titulo: 'Tu bolsa está vacía', boton: 'Ver la tienda', escribenos: 'Escríbenos por WhatsApp' },
  ventana: {
    preguntar: 'Preguntar por WhatsApp',
    nota: 'Se abre con tu mensaje ya escrito.',
    verLanding: 'Ver la landing page',
  },
  busqueda: {
    servicios: 'Servicios',
    tienda: 'Páginas web',
    preguntas: 'Preguntas',
    incluido: 'Va con tu landing page',
    no: '¿No es lo que buscabas?',
    preguntar: 'Preguntar por',
  },
  error: { titulo: 'Esta página no existe.', boton: 'Ir al inicio', escribenos: 'Escríbenos por WhatsApp' },
  servicios: { camino: 'Servicios', titulo: 'Servicios de marketing', metodologia: 'Cómo trabajamos' },
};

export type Textos = typeof base;

/** Lo que una capa puede cambiar: cualquier pieza, entera o en parte. */
export type Parcial<T> = { [K in keyof T]?: T[K] extends string | unknown[] ? T[K] : Parcial<T[K]> };
