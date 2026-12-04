// En modo normal no puede quedar nada de la temporada: ni textos, ni fotos, ni programa.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { modoActual } from './modo.mjs';

const DIST = process.argv[2] ?? 'dist';
if (modoActual() !== 'normal') {
  console.log('· sin-navidad: sólo se revisa en modo normal');
  process.exit(0);
}
const todos = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? todos(join(d, n)) : [join(d, n)]));
const PALABRAS = /navid|navideñ|regalo|envolver|envoltura|envuelto|12,500|14,500|12500|14500|16 de diciembre|guirnalda|guinda|bet[uú]n|\bmoño|con-papel|sin-oferta|data-oferta|\bpapel-lienzo|cierre-lienzo/i;
const FOTOS = /(casita|envuelto|pagina_|r_(corazon|estrella|guirnalda|mono|pino)|logo-guinda)/i;
const fallas = [];
for (const f of todos(DIST)) {
  const n = f.slice(DIST.length + 1);
  if (FOTOS.test(n)) fallas.push(`${n}: es una foto de la temporada`);
  if (/\.(html|js|css|svg|xml|txt|json)$/.test(n)) {
    const t = readFileSync(f, 'utf8');
    const m = t.match(PALABRAS);
    if (m) fallas.push(`${n}: «${t.slice(Math.max(0, m.index - 30), m.index + 40).replace(/\s+/g, ' ')}»`);
  }
}
if (fallas.length) {
  console.error(`✗ queda algo de la temporada\n- ${fallas.join('\n- ')}`);
  process.exit(1);
}
console.log('✓ no queda nada de la temporada');
