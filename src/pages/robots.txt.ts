// Abierto a los buscadores y a las IA. En los enlaces de prueba, cerrado.
import { PRUEBA, SITIO } from '../ajustes';

export const GET = () =>
  new Response(
    PRUEBA ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${SITIO}/sitemap.xml\n`,
    { headers: { 'content-type': 'text/plain; charset=utf-8' } },
  );
