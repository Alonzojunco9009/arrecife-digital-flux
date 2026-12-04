// Revisa el sitio YA PUBLICADO, como lo vería cualquier persona. Sólo lee: no cambia nada en ningún lado.
//   node scripts/revisar-vivo.mjs                          https://arrecifemkt.com.mx, con el modo que toca hoy
//   node scripts/revisar-vivo.mjs --modo normal --esperar 15   espera hasta 15 minutos a que GitHub termine de cambiarlo
//   node scripts/revisar-vivo.mjs --sitio http://127.0.0.1:4321
import { decidir, leerConfig, MODOS } from './modo.mjs';

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const SITIO = arg('sitio', 'https://arrecifemkt.com.mx').replace(/\/$/, '');
const MODO = arg('modo', decidir({ boton: process.env.MODO, cfg: leerConfig() }));
const ESPERAR = Number(arg('esperar', 0)); // minutos
const WHATSAPP = '525551001884';
const REAL = SITIO === 'https://arrecifemkt.com.mx';
if (!MODOS.includes(MODO)) { console.error(`Modo desconocido: ${MODO}`); process.exit(2); }

const fallas = [];
const avisos = [];
const falla = (d, m) => fallas.push(`${d}: ${m}`);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const sinCache = (ruta) => `${SITIO}${ruta}${ruta.includes('?') ? '&' : '?'}revisar=${Date.now()}`;
async function traer(ruta, opciones = {}) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(sinCache(ruta), { redirect: 'manual', headers: { 'user-agent': 'revisar-vivo (Arrecife)' }, signal: AbortSignal.timeout(20000), ...opciones });
      return { estado: r.status, donde: r.headers.get('location'), texto: await r.text() };
    } catch (e) {
      if (i === 2) return { estado: 0, texto: '', error: e.message };
      await espera(3000);
    }
  }
}
const meta = (html, nombre) => html.match(new RegExp(`<meta name="${nombre}" content="([^"]*)"`))?.[1];

// 1 · El modo correcto. GitHub tarda unos minutos en cambiar el sitio: aquí se le espera.
const tope = Date.now() + ESPERAR * 60000;
let inicio;
for (;;) {
  inicio = await traer('/');
  if (inicio.estado === 200 && meta(inicio.texto, 'x-modo') === MODO) break;
  if (Date.now() > tope) break;
  await espera(30000);
}
if (inicio.estado !== 200) falla('/', `no abre (${inicio.estado || inicio.error})`);
else if (meta(inicio.texto, 'x-modo') !== MODO) falla('/', `dice modo «${meta(inicio.texto, 'x-modo') ?? 'ninguno'}» y hoy toca «${MODO}»`);

// 2 · Cada página del mapa abre, tiene su dirección propia y deja entrar a Google.
const robots = await traer('/robots.txt');
if (robots.estado !== 200 || !robots.texto.includes('Sitemap: https://arrecifemkt.com.mx/sitemap.xml')) falla('/robots.txt', 'no señala el mapa del sitio');
if (/Disallow: \/\s*$/m.test(robots.texto)) falla('/robots.txt', 'le cierra la puerta a Google (es la de pruebas)');
const mapa = await traer('/sitemap.xml');
const rutas = [...mapa.texto.matchAll(/<loc>https:\/\/arrecifemkt\.com\.mx(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
if (!rutas.length) falla('/sitemap.xml', 'está vacío o no abre');
const paginas = {};
for (const ruta of [...new Set([...rutas, '/pedido/', '/aviso-de-privacidad/', '/aviso-de-privacidad/integral/'])]) {
  const p = ruta === '/' ? inicio : await traer(ruta);
  paginas[ruta] = p.texto;
  if (p.estado !== 200) { falla(ruta, `no abre (${p.estado || p.error})`); continue; }
  const canon = p.texto.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (canon !== `https://arrecifemkt.com.mx${ruta}`) falla(ruta, `su dirección propia dice ${canon ?? 'nada'}`);
  if (rutas.includes(ruta) && /noindex/.test(meta(p.texto, 'robots') ?? '')) falla(ruta, 'le dice a Google que no la muestre');
  if (!/http-equiv="content-security-policy"/i.test(p.texto)) falla(ruta, 'le falta la protección contra código ajeno');
  if (meta(p.texto, 'x-modo') !== MODO) falla(ruta, `dice modo «${meta(p.texto, 'x-modo')}»`);
  if (/\[\[[A-ZÁÉÍÓÚÑ ]+\]\]/.test(p.texto)) falla(ruta, 'quedó un hueco sin llenar ([[…]])');
}

// 3 · Una dirección que no existe responde «no existe», en español.
const nada = await traer('/esta-pagina-no-existe/');
if (nada.estado !== 404) falla('404', `responde ${nada.estado} en vez de 404`);
if (!/lang="es-MX"/.test(nada.texto)) falla('404', 'no es la página propia en español');

// 4 · Todos los botones de WhatsApp van al número de Arrecife, con un mensaje escrito.
for (const [ruta, html] of Object.entries(paginas)) {
  for (const [, url] of html.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)) {
    const u = new URL(url.replaceAll('&amp;', '&'));
    if (u.pathname !== `/${WHATSAPP}`) falla(ruta, `un botón de WhatsApp va a otro número: ${u.pathname}`);
    if (!u.searchParams.get('text')) falla(ruta, 'un botón de WhatsApp no lleva mensaje');
  }
}
if (!/wa\.me\/525551001884/.test(inicio.texto)) falla('/', 'no hay botón de WhatsApp');

// 5 · Oferta y Navidad, según la fecha.
const texto = (h) => h.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');
for (const [ruta, html] of Object.entries(paginas)) {
  if (MODO !== 'navidad' && /16 de diciembre|14,500|12,500/.test(texto(html))) falla(ruta, 'sigue anunciando la oferta que ya venció');
  if (MODO === 'normal' && /Navidad|navideñ|Envolver con Arrecife/i.test(texto(html))) falla(ruta, 'sigue diciendo Navidad');
}

// 6 · Candado: con «http://» el sitio se pasa solo a «https://». (Lo activa el dueño en GitHub → Pages → Enforce HTTPS.)
if (REAL) {
  const http = await fetch('http://arrecifemkt.com.mx/', { redirect: 'manual', signal: AbortSignal.timeout(20000) }).catch(() => ({ status: 0 }));
  const va = http.headers?.get('location') ?? '';
  if (!(http.status >= 300 && http.status < 400 && va.startsWith('https://'))) avisos.push('con «http://» no se pasa sola al candado: en GitHub → Settings → Pages, marcar «Enforce HTTPS»');
}

for (const a of avisos) console.warn(`⚠ ${a}`);
if (fallas.length) {
  console.error(`✗ ${SITIO} (modo ${MODO}): ${fallas.length} fallas\n- ${fallas.join('\n- ')}`);
  process.exit(1);
}
console.log(`✓ ${SITIO} está bien: modo ${MODO}, ${Object.keys(paginas).length} páginas, 404 propia, WhatsApp correcto`);
