// Lo que decide la construcción (astro.config.mjs). No se cambia aquí.
declare const __MODO__: 'navidad' | 'navidad-sin-oferta' | 'normal';
declare const __PRUEBA__: boolean;

/** Qué temporada se está publicando. */
export const MODO = __MODO__;
/** Sólo para enlaces de prueba: todo con noindex y sin Analytics. */
export const PRUEBA = __PRUEBA__;
export const SITIO = 'https://arrecifemkt.com.mx';
