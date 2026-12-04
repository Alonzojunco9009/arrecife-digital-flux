// Decide qué se publica: navidad | navidad-sin-oferta | normal
// La fecha manda. Se puede fijar a mano en sitio.config.json («modo») o con el botón de GitHub (MODO).
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const MODOS = ['navidad', 'navidad-sin-oferta', 'normal'];

export function decidir({ ahora = new Date(), boton = '', cfg }) {
  const b = (boton || '').trim();
  const pedido = b && b !== 'auto' ? b : cfg.modo; // el botón manda; «auto» = lo que diga el archivo
  if (pedido !== 'auto') {
    if (!MODOS.includes(pedido)) throw new Error(`Modo desconocido: "${pedido}"`);
    return pedido;
  }
  if (ahora < new Date(cfg.finOferta)) return 'navidad';
  if (ahora < new Date(cfg.regreso)) return 'navidad-sin-oferta';
  return 'normal';
}

export const leerConfig = () =>
  JSON.parse(readFileSync(new URL('../sitio.config.json', import.meta.url), 'utf8'));

/** El modo de esta construcción. Si la carpeta de la temporada ya se borró, sólo queda el normal. */
export function modoActual() {
  const hayCapa = existsSync(new URL('../src/capas/navidad/textos.ts', import.meta.url));
  return hayCapa ? decidir({ boton: process.env.MODO, cfg: leerConfig() }) : 'normal';
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) console.log(modoActual());
