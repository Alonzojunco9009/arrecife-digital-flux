// El mapa para Google y Bing. Sólo las páginas que salen en buscadores.
import { SITIO } from '../ajustes';
import { paginas } from '../datos/paginas';

export const GET = () => {
  const salen = Object.values(paginas).filter((p) => p.enGoogle);
  const cuerpo = salen.map((p) => `  <url><loc>${SITIO}${p.ruta}</loc><lastmod>${p.cambio}</lastmod></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${cuerpo}\n</urlset>\n`, {
    headers: { 'content-type': 'application/xml; charset=utf-8' },
  });
};
