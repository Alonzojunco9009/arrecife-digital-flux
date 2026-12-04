// Las cuatro envolturas.
import type { ImageMetadata } from 'astro';
import guinda from './fotos/pagina.jpg';
import verde from './fotos/pagina_verde.jpg';
import cafe from './fotos/pagina_cafe.jpg';
import betun from './fotos/pagina_betun.jpg';

export const colores: { clave: string; nombre: string; foto: ImageMetadata }[] = [
  { clave: 'guinda', nombre: 'Guinda', foto: guinda },
  { clave: 'verde', nombre: 'Verde', foto: verde },
  { clave: 'cafe', nombre: 'Café', foto: cafe },
  { clave: 'betun', nombre: 'Betún', foto: betun },
];
