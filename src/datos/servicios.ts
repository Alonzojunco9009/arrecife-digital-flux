// Los nueve servicios, en el orden y con los nombres de la presentación de Arrecife.
// La presentación no trae una línea por servicio: no se inventa. Cuando exista, se agrega aquí.
export interface Servicio {
  clave: string;
  nombre: string;
  foto: string;
  palabras: string;
}
export interface Grupo {
  titulo: string;
  baja: string;
  servicios: Servicio[];
}

export const grupos: Grupo[] = [
  {
    titulo: 'Autoridad y narrativa de valor',
    baja: 'La oferta con el segmento correcto',
    servicios: [
      { clave: 'arquitectura-de-marca', nombre: 'Arquitectura de marca', foto: 's1', palabras: 'branding diseño logo logotipo identidad imagen' },
      { clave: 'storytelling', nombre: 'Storytelling de negocios', foto: 's2', palabras: 'historia narrativa contenido textos' },
      { clave: 'marca-personal', nombre: 'Marca personal', foto: 's3', palabras: 'personal branding imagen perfil' },
      { clave: 'redireccion-de-segmento', nombre: 'Redirección de segmento', foto: 's4', palabras: 'cliente ideal público mercado oferta' },
      { clave: 'produccion-audiovisual', nombre: 'Producción audiovisual y fotografía', foto: 's5', palabras: 'video videos foto fotos grabación reels' },
      { clave: 'consultoria-workshops', nombre: 'Consultoría, workshops y conferencias', foto: 's6', palabras: 'asesoría taller talleres plática capacitación' },
    ],
  },
  {
    titulo: 'Redirección y escala digital',
    baja: 'Ecosistema de crecimiento',
    servicios: [
      { clave: 'sitios-web-con-codigo', nombre: 'Creación de sitios web con código', foto: 's7', palabras: 'página pagina web sitio programación' },
      { clave: 'soluciones-con-ia', nombre: 'Soluciones de negocio y optimización con IA', foto: 's8', palabras: 'inteligencia artificial automatización estrategia' },
      { clave: 'publicidad-y-posicionamiento', nombre: 'Publicidad y posicionamiento digital', foto: 's9', palabras: 'anuncios google facebook instagram seo redes sociales' },
    ],
  },
];

export const servicios = grupos.flatMap((g) => g.servicios);
