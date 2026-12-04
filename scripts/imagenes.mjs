// Dibuja las imágenes fijas: el ícono, el logo cuadrado y la imagen que sale al compartir (una por capa).
// Sólo se corre cuando cambia el diseño:  node scripts/imagenes.mjs
// Al compartir nunca lleva fecha ni precio: WhatsApp guarda esa imagen mucho tiempo.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { abrirNavegador, espera } from './lib/navegador.mjs';

const sharp = createRequire(import.meta.url)('sharp');
const raiz = (r) => fileURLToPath(new URL(`../${r}`, import.meta.url));
const b64 = (r, tipo) => `data:${tipo};base64,${readFileSync(raiz(r)).toString('base64')}`;

// ── ícono y logo: la rama blanca sobre negro, la misma de siempre ──
const trazos = readFileSync(raiz('src/fotos/logo-rama.svg'), 'utf8').replace(/fill="rgb[^"]*"/g, 'fill="#fff"');
const caja = trazos.match(/viewBox="([^"]+)"/)[1];
const dentro = trazos.replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '');
const icono = (lado, { redondo, ocupa }) => {
  const w = lado * ocupa;
  const h = w * 0.711;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${lado}" height="${lado}">${redondo ? `<circle cx="${lado / 2}" cy="${lado / 2}" r="${lado / 2}" fill="#1d1d1b"/>` : `<rect width="${lado}" height="${lado}" fill="#1d1d1b"/>`}<svg x="${(lado - w) / 2}" y="${(lado - h) / 2}" width="${w}" height="${h}" viewBox="${caja}">${dentro}</svg></svg>`);
};
await sharp(icono(96, { redondo: true, ocupa: 0.74 })).png({ compressionLevel: 9 }).toFile(raiz('public/favicon.png'));
await sharp(icono(180, { redondo: false, ocupa: 0.7 })).png({ compressionLevel: 9 }).toFile(raiz('public/apple-touch-icon.png'));
await sharp(icono(512, { redondo: false, ocupa: 0.7 })).png({ compressionLevel: 9 }).toFile(raiz('public/logo-512.png'));

// ── al compartir ──
const letra = b64('node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2', 'font/woff2');
const letra2 = b64('node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2', 'font/woff2');
const capas = [
  { en: 'src/capas/ninguna', fotos: 'src/fotos', fondo: '#0a4750', sombra: '4 30 36', titulo: 'Marketing y<br>páginas web<br>para tu negocio', letra: 92 },
  { en: 'src/capas/navidad', fotos: 'src/capas/navidad/fotos', fondo: '#5a0309', sombra: '40 0 2', titulo: 'Regalos para<br>tu negocio', letra: 112, guirnalda: true },
].filter((c) => existsSync(raiz(c.en)));

const n = await abrirNavegador();
try {
  for (const c of capas) {
    const doc = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:T;src:url(${letra})}@font-face{font-family:L;src:url(${letra2});font-weight:400 700}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;position:relative;background:${c.fondo} url(${b64(`${c.fotos}/papel.jpg`, 'image/jpeg')}) center/cover;color:#fbf3ec;font-family:L}
.f{position:absolute;right:-40px;top:0;bottom:0;width:720px;background:url(${b64(`${c.fotos}/hero.jpg`, 'image/jpeg')}) 50% 100%/690px auto no-repeat;-webkit-mask-image:linear-gradient(90deg,transparent 2%,#000 30%);mask-image:linear-gradient(90deg,transparent 2%,#000 30%)}
.g{position:absolute;left:0;top:-26px;width:1200px}
.x{position:absolute;left:72px;bottom:84px;text-shadow:0 2px 22px rgb(${c.sombra}/.5)}
h1{font:400 ${c.letra}px/1.02 T;letter-spacing:-.012em}p{font-size:27px;font-weight:600;margin-top:22px}
img.l{position:absolute;left:72px;top:${c.guirnalda ? 150 : 64}px;width:250px}</style>
<div class="f"></div>${c.guirnalda ? `<img class="g" src="${b64(`${c.fotos}/r_guirnalda.png`, 'image/png')}">` : ''}
<img class="l" src="${b64('src/fotos/logo-claro.svg', 'image/svg+xml')}"><div class="x"><h1>${c.titulo}</h1><p>Sitio web, e-commerce o landing page</p></div>`;
    await n.pantalla({ w: 1200, h: 630, dpr: 1, celular: false });
    const { frameTree } = await n.cdp('Page.getFrameTree');
    await n.cdp('Page.setDocumentContent', { frameId: frameTree.frame.id, html: doc });
    await n.evaluar('document.fonts.ready.then(()=>Promise.all([...document.images].map(i=>i.decode())))');
    await espera(400);
    await sharp(await n.foto()).jpeg({ quality: 84, mozjpeg: true }).toFile(raiz(`${c.en}/compartir.jpg`));
    console.log(`${c.en}/compartir.jpg`);
  }
} finally { await n.cerrar(); }
