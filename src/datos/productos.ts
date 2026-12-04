export interface Producto {
  clave: string;
  nombre: string;
  frase: string;
  /** «medida»: se cotiza · «incluido»: va con la landing page */
  tipo: 'medida' | 'incluido';
  foto: string;
  /** Si tiene página propia, la tarjeta lleva ahí; si no, abre su ventana. */
  pagina?: string;
  /** Palabras que también lo encuentran en el buscador. */
  palabras: string;
}

export const productos: Producto[] = [
  { clave: 'sitio-web', nombre: 'Sitio web', frase: 'Cuando una página ya no alcanza.', tipo: 'medida', foto: 'sitio', palabras: 'página pagina web sitio internet' },
  { clave: 'e-commerce', nombre: 'E-commerce', frase: 'Para vender en línea.', tipo: 'medida', foto: 'completo', palabras: 'tienda en línea ecommerce vender ventas catálogo' },
  { clave: 'landing-page', nombre: 'Landing page', frase: 'Todo tu negocio en una página.', tipo: 'medida', foto: 'pagina', pagina: '/landing-page/', palabras: 'página pagina web landing precio' },
  { clave: 'consultoria', nombre: 'Consultoría de marketing', frase: 'Para saber qué decir y a quién.', tipo: 'incluido', foto: 'consultoria', palabras: 'asesoría marketing estrategia' },
  { clave: 'diagnostico', nombre: 'Diagnóstico estratégico', frase: 'Para ver cómo está tu marca hoy.', tipo: 'incluido', foto: 'diagnostico', palabras: 'revisión análisis estrategia' },
  { clave: 'direccion-de-marca', nombre: 'Dirección de marca', frase: 'Para que todo se vea tuyo.', tipo: 'incluido', foto: 'marca', palabras: 'logo logotipo colores identidad branding diseño' },
];

/** Los que ya van con la landing page. */
export const incluidos = productos.filter((p) => p.tipo === 'incluido');
