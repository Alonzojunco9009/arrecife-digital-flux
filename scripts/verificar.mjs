// Revisa dist/ antes de publicar. Si algo está mal, la publicación se detiene.
//   node scripts/verificar.mjs            en la computadora (los datos que faltan sólo avisan)
//   PUBLICAR=1 node scripts/verificar.mjs al publicar (los datos que faltan detienen)
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { politica } from './csp.mjs';
import { modoActual } from './modo.mjs';

const DIST = process.argv[2] ?? 'dist';
const SITIO = 'https://arrecifemkt.com.mx';
const NUMERO = '525551001884';
const CORREO = 'zjunco@arrecifemkt.com.mx';
const FUERA = ['wa.me', 'www.instagram.com', 'www.linkedin.com', 'lexisbusinessenglish.com', 'lexislanguagegroup.com', 'drjosepabloaguilar.com', 'junexor.com'];
const PUBLICAR = process.env.PUBLICAR === '1';
const PRUEBA = process.env.PRUEBA === '1';
const modo = modoActual();
const sharp = createRequire(import.meta.url)('sharp');

const fallas = [];
const avisos = [];
const falla = (f, m) => fallas.push(`${f}: ${m}`);
if (!existsSync(DIST)) { console.error(`No existe ${DIST}/. Primero: npm run build`); process.exit(1); }

const todos = (d, pre = '') => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? todos(join(d, e.name), `${pre}${e.name}/`) : [pre + e.name]));
const archivos = todos(DIST);
const existe = (u) => {
  const p = decodeURIComponent(u.split(/[?#]/)[0]);
  const f = join(DIST, p);
  return existsSync(f) && (statSync(f).isFile() || existsSync(join(f, 'index.html')));
};
const desen = (s) => s.replace(/&amp;/g, '&').replace(/&#38;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const etiquetas = (h, n) => [...h.matchAll(new RegExp(`<${n}\\b((?:[^>"']|"[^"]*"|'[^']*')*)>`, 'gi'))].map(([, a]) =>
  Object.fromEntries([...a.matchAll(/([\w:@-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)].map(([, k, v1, v2, v3]) => [k.toLowerCase(), desen(v1 ?? v2 ?? v3 ?? '')])));
const texto = (h) => desen(h.replace(/<(script|style|template|noscript)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const ids = (h) => new Set([...h.matchAll(/\sid="([^"]+)"/g)].map(([, i]) => i));

const paginas = archivos.filter((f) => f.endsWith('.html'));
const html = Object.fromEntries(paginas.map((f) => [f, readFileSync(join(DIST, f), 'utf8')]));
const ruta = (f) => (f === '404.html' ? '/404.html' : `/${f.replace(/index\.html$/, '')}`);
const titulos = new Map();
const descripciones = new Map();

for (const f of ['index.html', '404.html', 'senales/index.html', 'landing-page/index.html', 'pedido/index.html', 'servicios/index.html', 'aviso-de-privacidad/index.html', 'aviso-de-privacidad/integral/index.html', 'robots.txt', 'sitemap.xml', 'CNAME', 'favicon.png', 'apple-touch-icon.png', 'logo-512.png'])
  if (!archivos.includes(f)) falla(f, 'no existe');

for (const f of paginas) {
  const h = html[f];
  const metas = Object.fromEntries(etiquetas(h, 'meta').map((m) => [m.name ?? m.property ?? m['http-equiv'] ?? '', m.content ?? '']));
  const t = texto(h);

  // ── lo que lee Google ──
  const titulo = desen(h.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
  if (titulo.length < 10 || titulo.length > 65) falla(f, `el título mide ${titulo.length} letras (de 10 a 65)`);
  const desc = metas.description ?? '';
  if (desc.length < 50 || desc.length > 160) falla(f, `la descripción mide ${desc.length} letras (de 50 a 160)`);
  if (titulos.has(titulo)) falla(f, `mismo título que ${titulos.get(titulo)}`);
  if (descripciones.has(desc)) falla(f, `misma descripción que ${descripciones.get(desc)}`);
  titulos.set(titulo, f);
  descripciones.set(desc, f);
  if (!/<html[^>]*\blang="es-MX"/.test(h)) falla(f, 'falta lang="es-MX"');
  if (etiquetas(h, 'h1').length !== 1) falla(f, `tiene ${etiquetas(h, 'h1').length} títulos principales (debe ser 1)`);
  if (metas['x-modo'] !== modo) falla(f, `dice modo «${metas['x-modo']}» y debe decir «${modo}»`);
  const canon = etiquetas(h, 'link').find((l) => l.rel === 'canonical')?.href;
  if (f === '404.html' ? canon : canon !== SITIO + ruta(f)) falla(f, `dirección oficial equivocada: ${canon ?? 'ninguna'}`);
  const noindex = /noindex/.test(metas.robots ?? '');
  if (PRUEBA && !noindex) falla(f, 'es de prueba y le falta noindex');
  if (!PRUEBA && ['404.html', 'pedido/index.html'].includes(f) && !noindex) falla(f, 'le falta noindex');
  if (!PRUEBA && ['index.html', 'servicios/index.html', 'landing-page/index.html', 'senales/index.html'].includes(f) && noindex) falla(f, 'dice noindex y debe salir en Google');
  for (const k of ['og:title', 'og:description', 'og:url', 'og:image', 'twitter:card']) if (!metas[k]) falla(f, `falta ${k}`);
  if (metas['og:image'] && !existe(new URL(metas['og:image']).pathname)) falla(f, 'la imagen para compartir no existe');
  for (const [, j] of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))
    try {
      const d = JSON.parse(j);
      if (/aggregateRating|"review"|"price"/i.test(j)) falla(f, 'la ficha trae reseñas, calificaciones o precio');
      const definidos = new Set(d['@graph'].map((x) => x['@id']));
      if (!definidos.has(`${SITIO}/#empresa`)) falla(f, 'la ficha no trae a la empresa');
    } catch { falla(f, 'la ficha para Google está rota'); }

  // ── seguridad ──
  const csp = metas['content-security-policy'];
  if (!csp) falla(f, 'falta la lista de lo permitido (CSP)');
  else {
    if (/unsafe-inline|unsafe-eval|\*\s*;|data:/.test(csp)) falla(f, 'la lista de lo permitido es demasiado abierta');
    if (csp !== politica(h.replace(/<meta http-equiv="content-security-policy"[^>]*>/i, ''))) falla(f, 'la lista de lo permitido no corresponde a esta página');
    const donde = h.search(/<meta http-equiv="content-security-policy"/i);
    const primero = h.search(/<(script|style|link)\b/i);
    if (donde > primero) falla(f, 'la lista de lo permitido va después del primer script');
  }
  if (!/strict-origin/.test(metas.referrer ?? '')) falla(f, 'falta la protección de la dirección (referrer)');
  if (/<[a-z][^>]*\sstyle\s*=/i.test(h.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ''))) falla(f, 'trae style="" y la protección lo bloquea');
  if (/<[a-z][^>]*\son[a-z]+\s*=/i.test(h.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ''))) falla(f, 'trae un onclick="" y la protección lo bloquea');
  for (const s of etiquetas(h, 'script')) if (s.src && !s.src.startsWith('/')) falla(f, `carga un programa de fuera: ${s.src}`);
  for (const l of etiquetas(h, 'link')) if (/^(stylesheet|preload|icon|apple-touch-icon|modulepreload)$/.test(l.rel ?? '') && (!l.href?.startsWith('/') || !existe(l.href))) falla(f, `no existe ${l.href}`);
  if (/lovable|gpteng|supabase|unsplash|fonts\.(googleapis|gstatic)/i.test(h)) falla(f, 'queda rastro de la página vieja');
  if (/<form\b/i.test(h)) falla(f, 'trae un formulario: aquí todo va por WhatsApp');

  // ── enlaces ──
  for (const a of etiquetas(h, 'a')) {
    const u = a.href;
    if (!u) { if (!/<template[\s\S]*?class="rr"/.test(h) || a.class !== 'rr') falla(f, 'un enlace sin dirección'); continue; }
    if (u.startsWith('mailto:')) { if (u.split('?')[0] !== `mailto:${CORREO}`) falla(f, `correo equivocado: ${u}`); continue; }
    if (u.startsWith('tel:')) { if (u !== `tel:+${NUMERO}`) falla(f, `teléfono equivocado: ${u}`); continue; }
    if (u.startsWith('#')) { if (!ids(h).has(u.slice(1))) falla(f, `${u} no existe en esta página`); continue; }
    if (u.startsWith('/')) {
      if (!existe(u)) { falla(f, `enlace roto: ${u}`); continue; }
      const p = u.split(/[?#]/)[0];
      if (!p.endsWith('/') && !/\.\w+$/.test(p)) falla(f, `le falta la diagonal final: ${u}`);
      const ancla = u.split('#')[1];
      const destino = html[`${p.slice(1)}index.html`];
      if (ancla && destino && !ids(destino).has(ancla)) falla(f, `${u}: no existe #${ancla}`);
      continue;
    }
    const url = new URL(u);
    if (url.protocol !== 'https:') falla(f, `enlace sin candado: ${u}`);
    if (!FUERA.includes(url.hostname)) falla(f, `enlace a un sitio que no está en la lista: ${url.hostname}`);
    if (a.target !== '_blank' || !/noopener/.test(a.rel ?? '')) falla(f, `${url.hostname} debe abrir aparte y con noopener`);
    if (url.hostname === 'wa.me') {
      const m = url.searchParams.get('text') ?? '';
      if (url.pathname !== `/${NUMERO}`) falla(f, `WhatsApp a otro número: ${url.pathname}`);
      if (m.length < 15 || /undefined|null|NaN|\[object|\{\{|\[\[/.test(m)) falla(f, `mensaje de WhatsApp vacío o roto: «${m.slice(0, 60)}»`);
      if (!a['data-wa']) falla(f, 'un botón de WhatsApp sin nombre (data-wa): no se sabría cuál se usó');
    }
  }
  if (!h.includes(`https://wa.me/${NUMERO}`)) falla(f, 'no tiene cómo escribir por WhatsApp');
  if (/api\.whatsapp|wa\.link|whatsapp:\/\//i.test(h)) falla(f, 'WhatsApp sólo con wa.me');

  // ── imágenes ──
  for (const i of etiquetas(h, 'img')) {
    if (i.alt === undefined) falla(f, `imagen sin texto alternativo: ${i.src}`);
    if (!(+i.width > 0) || !(+i.height > 0)) falla(f, `imagen sin medidas (la página brincaría): ${i.src}`);
    if (!i.src?.startsWith('/') || !existe(i.src)) falla(f, `no existe la imagen ${i.src}`);
  }
  for (const s of [...etiquetas(h, 'source'), ...etiquetas(h, 'img')])
    for (const x of (s.srcset ?? '').split(',').map((y) => y.trim().split(' ')[0]).filter(Boolean)) if (!existe(x)) falla(f, `no existe la imagen ${x}`);

  // ── lo que dice ──
  if (/\bundefined\b|\bNaN\b|\[object|\{\{|lorem ipsum/.test(t)) falla(f, 'hay un texto roto');
  if (/\bPago\b|pagar ahora|\bcomprar\b|checkout/i.test(t.replace(/acuerdas el pago|capacidad de pago|procesar pagos/gi, ''))) falla(f, 'suena a que aquí se cobra');
  if (/se abre WhatsApp y ahí acuerdas el pago/i.test(t)) falla(f, 'dice que WhatsApp se abre solo');
  if (/garantiz|forense|inmutable|para siempre|calificación A\+|speechs|About Us/i.test(t)) falla(f, 'trae una frase que no va');
  if (!/data-letra-chica/.test(h) || !/Aquí no se cobra/.test(t)) falla(f, 'falta la letra chica');
  if (modo !== 'navidad' && /16 de diciembre|14,500|12,500/.test(t + desen(decodeURIComponent(h.match(/wa\.me[^"]*/g)?.join(' ') ?? '')))) falla(f, 'queda la oferta vencida');
  if (/\[\[/.test(t)) (PUBLICAR ? fallas : avisos).push(`${f}: faltan el nombre legal y el domicilio del aviso`);
  const sinPermiso = [...h.matchAll(/<li data-permiso="pendiente"[\s\S]*?<b>([^<]+)<\/b>/g)].map((m) => m[1]);
  if (sinPermiso.length) (PUBLICAR ? fallas : avisos).push(`${f}: falta el permiso para mostrar ${sinPermiso.join(', ')} (src/datos/trabajos.ts)`);
}

// ── el pedido ──
if (html['pedido/index.html']) {
  const h = html['pedido/index.html'];
  const t = texto(h);
  const [lista, total] = modo === 'navidad' ? ['$12,500.00', '$14,500'] : ['$15,000.00', '$17,400'];
  if (!t.includes(lista) || !t.includes(total)) falla('pedido/', `en modo ${modo} debe decir ${lista} y ${total}`);
  const mensajes = etiquetas(h, 'a').filter((a) => a['data-pedido'] !== undefined).map((a) => new URL(a.href).searchParams.get('text'));
  if (mensajes.length < 2) falla('pedido/', 'faltan los botones que mandan el pedido');
  for (const m of mensajes) if (!m.includes(`Total: ${total} con IVA`)) falla('pedido/', `el mensaje no dice ${total}: «${m}»`);
  if (modo === 'navidad' && !(t.includes('$17,400') && /data-regular/.test(h))) falla('pedido/', 'falta el precio de después de la oferta');
}

// ── sin JavaScript ──
if (html['index.html']) {
  const n = texto(html['index.html'].replace(/[\s\S]*<body[^>]*>/, '')).split(' ').length;
  if (n < 150) falla('index.html', `sólo ${n} palabras sin JavaScript (mínimo 150)`);
}

// ── mapa y permisos para buscadores ──
const mapa = archivos.includes('sitemap.xml') ? readFileSync(join(DIST, 'sitemap.xml'), 'utf8') : '';
const enMapa = [...mapa.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, u]) => u);
for (const u of enMapa) {
  const f = `${new URL(u).pathname.slice(1)}index.html`;
  if (!u.startsWith(`${SITIO}/`) || !html[f]) falla('sitemap.xml', `${u} no existe`);
  else if (!PRUEBA && /name="robots"[^>]*noindex/.test(html[f])) falla('sitemap.xml', `${u} dice noindex`);
}
if (!PRUEBA) for (const f of paginas) if (!/name="robots"[^>]*noindex/.test(html[f]) && !enMapa.includes(SITIO + ruta(f))) falla('sitemap.xml', `falta ${ruta(f)}`);
for (const [, d] of mapa.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) if (!/^\d{4}-\d\d-\d\d$/.test(d)) falla('sitemap.xml', `fecha rara: ${d}`);
const robots = archivos.includes('robots.txt') ? readFileSync(join(DIST, 'robots.txt'), 'utf8') : '';
if (PRUEBA ? !/Disallow: \/\s/.test(robots) : !robots.includes(`Sitemap: ${SITIO}/sitemap.xml`) || /Disallow: \/\s/.test(robots)) falla('robots.txt', 'no dice lo que debe');
if (archivos.includes('CNAME') && readFileSync(join(DIST, 'CNAME'), 'utf8').trim() !== 'arrecifemkt.com.mx') falla('CNAME', 'no dice arrecifemkt.com.mx');

// ── medidas de las imágenes fijas y peso ──
for (const [f, w, alto] of [['apple-touch-icon.png', 180, 180], ['logo-512.png', 512, 512]])
  if (archivos.includes(f)) {
    const m = await sharp(join(DIST, f)).metadata();
    if (m.width !== w || m.height !== alto) falla(f, `mide ${m.width}×${m.height}; debe medir ${w}×${alto}`);
  }
const compartir = html['index.html']?.match(/property="og:image" content="([^"]+)"/)?.[1];
if (compartir && existe(new URL(compartir).pathname)) {
  const m = await sharp(join(DIST, new URL(compartir).pathname)).metadata();
  if (m.width !== 1200 || m.height !== 630) falla('imagen para compartir', `mide ${m.width}×${m.height}; debe medir 1200×630`);
  if (statSync(join(DIST, new URL(compartir).pathname)).size > 300_000) falla('imagen para compartir', 'pesa más de 300 KB');
}
const js = archivos.filter((f) => f.endsWith('.js')).reduce((s, f) => s + gzipSync(readFileSync(join(DIST, f))).length, 0);
if (js > 25_600) falla('programa', `pesa ${(js / 1024).toFixed(1)} KB (máximo 25)`);
for (const f of paginas) {
  const k = gzipSync(html[f]).length / 1024;
  if (k > 40) falla(f, `pesa ${k.toFixed(0)} KB comprimida (máximo 40)`);
}
if (archivos.some((f) => /\.(map|ts|astro)$/.test(f))) falla('dist', 'se coló código fuente');

for (const a of [...new Set(avisos)]) console.warn(`⚠ ${a}`);
if (fallas.length) {
  console.error(`✗ modo ${modo}\n- ${[...new Set(fallas)].join('\n- ')}`);
  process.exit(1);
}
console.log(`✓ dist/ listo en modo ${modo}${PRUEBA ? ' (prueba)' : ''} · ${paginas.length} páginas · programa ${(js / 1024).toFixed(1)} KB`);
