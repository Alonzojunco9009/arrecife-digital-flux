// La ficha que leen Google, Bing y las IA. Sin domicilio a propósito: sólo sale en el aviso de privacidad.
import { SITIO } from '../ajustes';
import { empresa } from './empresa';
import { paginas, type ClavePagina } from './paginas';
import { grupos, servicios } from './servicios';

const EMPRESA = `${SITIO}/#empresa`;

const negocio = {
  '@type': 'ProfessionalService',
  '@id': EMPRESA,
  name: empresa.nombre,
  alternateName: empresa.alterno,
  url: `${SITIO}/`,
  logo: `${SITIO}/logo-512.png`,
  image: `${SITIO}/logo-512.png`,
  telephone: empresa.telefonoLargo,
  email: empresa.correo,
  areaServed: { '@type': 'Country', name: 'México' },
  contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: empresa.telefonoLargo, availableLanguage: 'es' },
  sameAs: [empresa.linkedin, empresa.instagram],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Servicios',
    itemListElement: grupos.map((g) => ({
      '@type': 'OfferCatalog',
      name: g.titulo,
      itemListElement: g.servicios.map((s) => ({ '@type': 'Offer', itemOffered: { '@id': `${SITIO}/servicios/#${s.clave}` } })),
    })),
  },
};

const sitio = {
  '@type': 'WebSite',
  '@id': `${SITIO}/#sitio`,
  name: empresa.nombre,
  alternateName: empresa.alterno,
  url: `${SITIO}/`,
  inLanguage: 'es-MX',
  publisher: { '@id': EMPRESA },
};

const cada = servicios.map((s) => ({
  '@type': 'Service',
  '@id': `${SITIO}/servicios/#${s.clave}`,
  name: s.nombre,
  url: `${SITIO}/servicios/#${s.clave}`,
  provider: { '@id': EMPRESA },
  areaServed: { '@type': 'Country', name: 'México' },
}));

const landing = {
  '@type': 'Service',
  '@id': `${SITIO}/landing-page/#servicio`,
  name: 'Landing page a la medida',
  description: paginas.landing.descripcion,
  url: `${SITIO}/landing-page/`,
  provider: { '@id': EMPRESA },
  areaServed: { '@type': 'Country', name: 'México' },
};

const migas = (nombre: string, ruta: string) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITIO}/` },
    { '@type': 'ListItem', position: 2, name: nombre, item: SITIO + ruta },
  ],
});

export function ficha(pagina: ClavePagina) {
  const p = paginas[pagina];
  const hoja = { '@type': 'WebPage', '@id': SITIO + p.ruta, url: SITIO + p.ruta, name: p.titulo, description: p.descripcion, inLanguage: 'es-MX', isPartOf: { '@id': `${SITIO}/#sitio` }, about: { '@id': EMPRESA } };
  const extra: Record<string, unknown[]> = {
    inicio: cada,
    servicios: [...cada, migas('Servicios', p.ruta)],
    landing: [landing, migas('Landing page', p.ruta)],
    senales: [migas('Cinco señales', p.ruta)],
  };
  return { '@context': 'https://schema.org', '@graph': [negocio, sitio, hoja, ...(extra[pagina] ?? [])] };
}
