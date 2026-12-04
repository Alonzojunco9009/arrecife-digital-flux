// Las fotos con moños. Las claves son las mismas que en la página definitiva.
import type { ImageMetadata } from 'astro';
import hero from './fotos/hero.jpg';
import frase from './fotos/casita.jpg';
import papel from './fotos/papel.jpg';
import sitio from './fotos/sitio.jpg';
import completo from './fotos/completo.jpg';
import pagina from './fotos/pagina.jpg';
import consultoria from './fotos/consultoria.jpg';
import diagnostico from './fotos/diagnostico.jpg';
import marca from './fotos/marca.jpg';
import s1 from './fotos/s1.jpg';
import s2 from './fotos/s2.jpg';
import s3 from './fotos/s3.jpg';
import s4 from './fotos/s4.jpg';
import s5 from './fotos/s5.jpg';
import s6 from './fotos/s6.jpg';
import s7 from './fotos/s7.jpg';
import s8 from './fotos/s8.jpg';
import s9 from './fotos/s9.jpg';

export const fotos: Record<string, ImageMetadata> = {
  hero, frase, papel, sitio, completo, pagina, consultoria, diagnostico, marca, s1, s2, s3, s4, s5, s6, s7, s8, s9,
};

export const describe: Record<string, string> = {
  sitio: 'Computadora portátil con un sitio web y un moño rojo',
  completo: 'Computadora y celular con una tienda en línea, entre regalos',
  pagina: 'Celular con una landing page, envuelto con un moño',
  consultoria: 'Libro verde con un listón blanco',
  diagnostico: 'Lupa sobre una galleta con forma de casa',
  marca: 'Carretes de listón y una etiqueta que dice «Para tu marca»',
};
