// Abre la página ya construida en Chrome y la prueba como la usaría una persona.
//   npm run auditar            todo
//   npm run auditar -- medidas | recorridos | fechas | peso
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { abrirNavegador, espera } from './lib/navegador.mjs';
import { servir } from './lib/servidor.mjs';

const DIST = fileURLToPath(new URL('../dist', import.meta.url));
if (!existsSync(DIST)) { console.error('No existe dist/. Primero: npm run build'); process.exit(1); }
const modo = readFileSync(`${DIST}/index.html`, 'utf8').match(/name="x-modo" content="([^"]+)"/)[1];
const PARTES = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const toca = (p) => !PARTES.length || PARTES.includes(p);

const SOLO = process.env.TAMANOS?.split(',').map((t) => t.split('x').map(Number));
const TAMANOS = SOLO ?? [[320, 568], [375, 667], [390, 844], [430, 932], [667, 375], [844, 390], [744, 1133], [820, 1180], [1024, 1366], [1133, 744], [1180, 820], [1366, 1024], [1440, 900], [1920, 1080]];
const PAGINAS = ['/', '/?ver=servicios', '/senales/', '/landing-page/', '/pedido/', '/servicios/', '/aviso-de-privacidad/', '/aviso-de-privacidad/integral/', '/404.html'];
const fallas = [];
const bien = [];
const cuenta = process.argv.includes('--todo');
const si = (m) => { bien.push(m); if (cuenta) console.log(`  ✓ ${m}`); };
const falla = (d, m) => { fallas.push(`${d}: ${m}`); if (cuenta) console.log(`  ✗ ${d}: ${m}`); };
const prueba = (nombre, ok, detalle = '') => (ok ? si(nombre) : falla(nombre, detalle === '' ? 'no pasó' : typeof detalle === 'string' ? detalle : JSON.stringify(detalle)));

const s = await servir(DIST);
const n = await abrirNavegador();
let quejas = [];
n.oir((d) => {
  if (d.method === 'Runtime.exceptionThrown') quejas.push(d.params.exceptionDetails.exception?.description?.split('\n')[0] ?? 'error');
  if (d.method === 'Log.entryAdded' && ['error', 'warning'].includes(d.params.entry.level) && !/ERR_BLOCKED_BY_CLIENT|favicon/.test(d.params.entry.text)) quejas.push(d.params.entry.text.slice(0, 160));
  if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) quejas.push(d.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 160));
});
const sinQuejas = (donde) => { if (quejas.length) falla(donde, `el navegador se quejó: ${[...new Set(quejas)].join(' · ')}`); quejas = []; };

/** Corre algo antes de que cargue la página. Regresa cómo quitarlo. */
async function antes(codigo) {
  const { identifier } = await n.cdp('Page.addScriptToEvaluateOnNewDocument', { source: codigo });
  return () => n.cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier });
}
const SIN_PAPEL = "try{sessionStorage.papel='1'}catch(e){}";
const limpia = () => n.cdp('Storage.clearDataForOrigin', { origin: s.url, storageTypes: 'all' });
const ev = (c) => n.evaluar(c);
const tecla = async (key, code = key, extra = {}) => {
  const vk = { Enter: 13, Escape: 27, Tab: 9, ArrowRight: 39, ArrowLeft: 37, ' ': 32 }[key] ?? 0;
  const c = { key, code, windowsVirtualKeyCode: vk, ...extra }; // sin código de Mac: Chrome se quedaría la tecla para él
  await n.cdp('Input.dispatchKeyEvent', { type: key === 'Enter' ? 'keyDown' : 'rawKeyDown', ...(key === 'Enter' ? { text: '\r' } : {}), ...c });
  await n.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...c });
  await espera(60);
};
// Si el toque cambia de página, Chrome a veces no contesta: no se le espera más de segundo y medio.
const dedo = (type, x, y) => Promise.race([n.cdp('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }).catch(() => 0), espera(1500)]);
/** Toca algo de verdad: lo busca en la pantalla y pone el dedo en su centro. */
async function tocar(sel) {
  const p = JSON.parse(await ev(`(()=>{const e=[...document.querySelectorAll(${JSON.stringify(sel)})].find(x=>x.getClientRects().length);if(!e)return 'null';e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2})})()`));
  if (!p) throw new Error(`No encontré ${sel}`);
  await espera(80);
  await dedo('touchStart', p.x, p.y);
  await espera(30);
  await dedo('touchEnd');
  await espera(120);
}
const hasta = async (codigo, ms = 4000) => {
  const fin = Date.now() + ms;
  while (Date.now() < fin) { if (await ev(codigo).catch(() => false)) return true; await espera(60); }
  return false;
};

try {
  /* ═════════ 1 · medidas en 14 tamaños ═════════ */
  if (toca('medidas')) {
    const quita = await antes(SIN_PAPEL);
    for (const [w, h] of TAMANOS) {
      await n.pantalla({ w, h, dpr: 1 });
      for (const ruta of PAGINAS) {
        const donde = `${ruta} ${w}×${h}`;
        await n.ir(s.url + ruta);
        await espera(60);
        const m = JSON.parse(await ev(`(${medir})()`));
        if (m.ancho > w) falla(donde, `se sale de lado: ${m.ancho} px`);
        if (m.fuera.length) falla(donde, `se sale de la pantalla: ${m.fuera.join(' · ')}`);
        if (m.chica.length) falla(donde, `letra menor a 12 px: ${m.chica.join(' · ')}`);
        if (m.toques.length) falla(donde, `difícil de tocar: ${m.toques.join(' · ')}`);
        if (m.contraste.length) falla(donde, `se lee mal: ${m.contraste.join(' · ')}`);
        if (m.encima.length) falla(donde, `textos encimados: ${m.encima.join(' · ')}`);
        if (m.cab / h > 0.2) falla(donde, `el encabezado ocupa ${Math.round((m.cab / h) * 100)} % del alto`);
        if (m.rotas.length) falla(donde, `imágenes que no cargaron: ${m.rotas.join(' · ')}`);
        if (m.h1 !== 1) falla(donde, `${m.h1} títulos principales`);
        if (m.saltos.length) falla(donde, `títulos en desorden: ${m.saltos.join(' · ')}`);
        if (m.sinNombre.length) falla(donde, `sin nombre para lector de pantalla: ${m.sinNombre.join(' · ')}`);
        if (m.repetidos.length) falla(donde, `id repetido: ${m.repetidos.join(' · ')}`);
        if (m.boton && m.boton > h) falla(donde, `el botón de la portada queda abajo de la primera pantalla (${m.boton} px)`);
        const pantallas = m.alto / h;
        if (ruta === '/' && w === 390 && pantallas > 7) falla(donde, `${pantallas.toFixed(1)} pantallas (máximo 7)`);
        if (ruta === '/' && [744, 820].includes(w) && pantallas > 4.2) falla(donde, `${pantallas.toFixed(1)} pantallas (máximo 4.2)`);
        if (ruta === '/' && [390, 744, 1440].includes(w)) si(`inicio ${w}×${h}: ${pantallas.toFixed(1)} pantallas`);
        sinQuejas(donde);
      }
      si(`medidas ${w}×${h}`);
    }
    // Letra al doble de grande
    await n.cdp('Page.setFontSizes', { fontSizes: { standard: 32, fixed: 26 } });
    for (const [w, h] of SOLO ?? [[390, 844], [320, 568], [820, 1180], [1440, 900]]) {
      await n.pantalla({ w, h, dpr: 1 });
      for (const ruta of PAGINAS) {
        await n.ir(s.url + ruta);
        await espera(60);
        const m = JSON.parse(await ev(`(${medir})()`));
        const donde = `${ruta} ${w}×${h} con letra al 200 %`;
        if (m.ancho > w) falla(donde, `se sale de lado: ${m.ancho} px`);
        if (m.fuera.length) falla(donde, `se sale de la pantalla: ${m.fuera.join(' · ')}`);
        if (m.encima.length) falla(donde, `textos encimados: ${m.encima.join(' · ')}`);
        if (m.toques.length) falla(donde, `difícil de tocar: ${m.toques.join(' · ')}`);
        quejas = [];
      }
    }
    si('letra al 200 %');
    await n.cdp('Page.setFontSizes', { fontSizes: { standard: 16, fixed: 13 } });
    await quita();
  }

  /* ═════════ 2 · recorridos en un celular ═════════ */
  if (toca('recorridos')) {
    await n.pantalla({ w: 390, h: 844, dpr: 1 });
    const navidad = modo !== 'normal';

    if (navidad) {
      const papelAbierto = "!document.getElementById('papel') && !document.querySelector('.pagina').inert";
      const papelPuesto = "document.documentElement.classList.contains('con-papel') && document.getElementById('papel')?.classList.contains('ya')";
      await limpia();
      await n.ir(`${s.url}/`, { listo: false });
      prueba('papel: sale al entrar', await hasta(papelPuesto, 5000));
      prueba('papel: lo de atrás no se puede tocar', await ev("document.querySelector('.pagina').inert"));
      await dedo('touchStart', 195, 330);
      for (let i = 1; i <= 4; i++) { await dedo('touchMove', 195, 330 + i * 8); await espera(16); }
      await dedo('touchEnd');
      prueba('papel: un jalón corto también lo abre', await hasta(papelAbierto, 4000));
      await n.ir(`${s.url}/`, { listo: false });
      await espera(500);
      prueba('papel: no vuelve a salir en la misma visita', !(await ev("document.documentElement.classList.contains('con-papel')")));
      await n.ir(`${s.url}/?papel`, { listo: false });
      await hasta(papelPuesto, 5000);
      await dedo('touchStart', 195, 330);
      for (let i = 1; i <= 24; i++) { await dedo('touchMove', 195, 330 + i * 17); await espera(16); }
      await dedo('touchEnd');
      prueba('papel: se abre al jalarlo', await hasta(papelAbierto, 4000));
      await n.ir(`${s.url}/?papel`, { listo: false });
      await hasta(papelPuesto, 5000);
      await dedo('touchStart', 195, 650);
      for (let i = 1; i <= 8; i++) { await dedo('touchMove', 195, 650 - i * 40); await espera(16); }
      await dedo('touchEnd');
      prueba('papel: deslizar hacia arriba también lo abre', await hasta(papelAbierto, 4000));
      // Red lenta: el programa del papel llega tarde. Un toque temprano no se pierde y nada se queda trabado.
      const detenidos = [];
      const quitaRetraso = n.oir((d) => { if (d.method === 'Fetch.requestPaused') detenidos.push(d.params.requestId); });
      await n.cdp('Network.setCacheDisabled', { cacheDisabled: true });
      await n.cdp('Fetch.enable', { patterns: [{ urlPattern: '*/_astro/papel.*' }] });
      await n.cdp('Page.navigate', { url: 'about:blank' });
      await espera(40);
      await n.cdp('Page.navigate', { url: `${s.url}/?papel` });
      await hasta("document.documentElement.classList.contains('con-papel') && !!document.getElementById('papel')", 5000);
      const sinPrograma = await ev('!document.documentElement.dataset.papel');
      await dedo('touchStart', 195, 420);
      await dedo('touchEnd');
      prueba('papel: si su programa tarda, un toque temprano igual lo quita', sinPrograma && (await hasta("!document.documentElement.classList.contains('con-papel')", 2600)), { sinPrograma });
      for (const id of detenidos) await n.cdp('Fetch.continueRequest', { requestId: id }).catch(() => 0);
      await n.cdp('Fetch.disable');
      await n.cdp('Network.setCacheDisabled', { cacheDisabled: false });
      quitaRetraso();
      prueba('papel: cuando su programa llega tarde, no traba la página', await hasta(papelAbierto, 3000));
      await n.ir(`${s.url}/?papel`, { listo: false });
      await hasta(papelPuesto, 5000);
      await tecla('Enter');
      prueba('papel: se abre con el teclado', await hasta(papelAbierto, 4000));
      await n.ir(`${s.url}/?papel`, { listo: false });
      await hasta(papelPuesto, 5000);
      await tecla('Escape');
      prueba('papel: se abre con Escape', await hasta(papelAbierto, 4000));
      await n.ir(`${s.url}/?papel`, { listo: false });
      prueba('papel: se abre solo si nadie lo toca', await hasta(papelAbierto, 11000));
      const quitaDirecto = await antes("Object.defineProperty(document,'referrer',{get:()=>'https://www.google.com/'})");
      await limpia();
      await n.ir(`${s.url}/`, { listo: false });
      await espera(400);
      prueba('papel: no le sale a quien llega de Google', !(await ev("document.documentElement.classList.contains('con-papel')")));
      await quitaDirecto();
      await limpia();
      await n.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      await n.ir(`${s.url}/?papel`, { listo: false });
      await hasta(papelPuesto, 5000);
      await tecla('Enter');
      prueba('papel: con «menos movimiento» se quita sin animación', await hasta(papelAbierto, 1500));
      await n.cdp('Emulation.setEmulatedMedia', { features: [] });
      sinQuejas('papel');
    }

    await limpia();
    const quita = await antes(SIN_PAPEL);

    // menú
    await n.ir(`${s.url}/`);
    await tocar('[data-abre="menu"]');
    prueba('menú: abre', await ev("document.getElementById('menu').open"));
    prueba('menú: el foco entra', await ev("document.getElementById('menu').contains(document.activeElement)"));
    await tecla('Escape');
    prueba('menú: cierra con Escape y el foco regresa', await ev("!document.getElementById('menu').open && document.activeElement.matches('[data-abre=menu]')"));
    for (const [sel, id] of [['a[href="/#tienda"]', 'tienda'], ['a[href="/?ver=servicios#tienda"]', 'tienda'], ['a[href="/#como"]', 'como'], ['a[href="/#preguntas"]', 'preguntas']]) {
      await tocar('[data-abre="menu"]');
      await tocar(`#menu ${sel}`);
      await espera(900);
      const r = JSON.parse(await ev(`JSON.stringify({abierto:document.getElementById('menu').open, y:Math.round(document.getElementById('${id}').getBoundingClientRect().top), sel:document.querySelector('[role=tab][aria-selected=true]').textContent})`));
      prueba(`menú: ${sel} lleva a su lugar`, !r.abierto && r.y >= 40 && r.y < 140, r);
      if (sel.includes('servicios')) prueba('menú: «Servicios» abre esa pestaña', r.sel === 'Servicios', r);
    }
    await tocar('[data-abre="menu"]');
    await tocar('#menu a[href="/servicios/"]');
    prueba('menú: «Quiénes somos» abre su página', await hasta("location.pathname==='/servicios/'"));

    // buscador
    await n.ir(`${s.url}/`);
    await tocar('[data-abre="buscar"]');
    prueba('buscador: abre con el cursor listo', await ev("document.getElementById('buscar').open && document.activeElement.id==='q'"));
    const buscar = async (t) => { await ev(`(()=>{const q=document.getElementById('q');q.value=${JSON.stringify(t)};q.dispatchEvent(new Event('input',{bubbles:true}))})()`); await espera(220); return JSON.parse(await ev("JSON.stringify({r:[...document.querySelectorAll('#buscar .rr b')].map(b=>b.textContent), t:document.querySelector('[data-texto-busqueda]').textContent, w:decodeURIComponent(document.querySelector('[data-wa-busqueda]').href), img:document.querySelectorAll('#buscar [data-resultados] img[src=\"x\"]').length})")); };
    const a = await buscar('página');
    const b = await buscar('PAGINA');
    prueba('buscador: encuentra con y sin acento', a.r.length > 2 && a.r.join() === b.r.join(), { a: a.r, b: b.r });
    prueba('buscador: «logo» encuentra la marca', (await buscar('logo')).r.some((x) => /marca/i.test(x)));
    const nada = await buscar('zapatos');
    prueba('buscador: si no hay, pregunta por WhatsApp', nada.r.length === 0 && nada.t.includes('«zapatos»') && nada.w.includes('busco «zapatos»'), nada);
    const malo = await buscar('<img src=x onerror=alert(1)>');
    prueba('buscador: lo que se escribe nunca corre como código', malo.img === 0 && malo.t.includes('<img'), malo);
    await buscar('sitio web');
    await tocar('#buscar .rr[data-ventana="sitio-web"]');
    prueba('buscador: un resultado abre su ventana', await ev("document.getElementById('ventana').open && document.querySelector('[data-v-titulo]').textContent==='Sitio web'"));
    await tecla('Escape');

    // pestañas
    await n.ir(`${s.url}/`);
    await tocar('[data-panel="servicios"]');
    prueba('tienda: la pestaña de servicios enseña los nueve', await ev("document.querySelectorAll('#panel-servicios .s9').length===9 && document.getElementById('panel-servicios').offsetHeight>400 && document.getElementById('panel-tienda').offsetHeight===0"));
    prueba('tienda: la dirección se puede compartir', await ev("location.search==='?ver=servicios'"));
    await tecla('ArrowLeft');
    prueba('tienda: las flechas cambian de pestaña', await ev("document.getElementById('panel-tienda').offsetHeight>400 && document.activeElement.id==='tab-tienda'"));
    prueba('tienda: cada servicio pregunta por sí mismo', await ev("[...document.querySelectorAll('#panel-servicios .s9')].every(x=>decodeURIComponent(x.href).includes(x.querySelector('b').textContent))"));

    // ventanas
    const tarjetas = JSON.parse(await ev("JSON.stringify([...document.querySelectorAll('.card .ver[data-ventana]')].map(x=>x.dataset.ventana))"));
    for (const c of tarjetas) {
      await n.ir(`${s.url}/`);
      await tocar(`.card .ver[data-ventana="${c}"]`);
      const v = JSON.parse(await ev("JSON.stringify({a:document.getElementById('ventana').open,t:document.querySelector('[data-v-titulo]').textContent,w:decodeURIComponent(document.querySelector('[data-v-wa]').href),f:!!document.querySelector('[data-v-foto] img')?.naturalWidth,l:!document.querySelector('[data-v-landing]').hidden})"));
      prueba(`ventana: ${c}`, v.a && v.t.length > 3 && v.f && /text=Hola/.test(v.w), v);
      await tecla('Escape');
      prueba(`ventana: ${c} cierra`, await ev("!document.getElementById('ventana').open"));
    }
    await tocar('.card .ver[data-ventana="sitio-web"]');
    await dedo('touchStart', 195, 60); await dedo('touchEnd'); await espera(150);
    prueba('ventana: tocar afuera la cierra', await ev("!document.getElementById('ventana').open"));

    // corazones → pedido
    await limpia();
    await n.ir(`${s.url}/`);
    await tocar('[data-corazon="sitio-web"]');
    prueba('corazón: se prende', await ev("document.querySelector('[data-corazon=sitio-web]').getAttribute('aria-pressed')==='true'"));
    prueba('corazón: no abre la ventana', await ev("!document.getElementById('ventana').open"));

    // bolsa vacía
    await tocar('[data-bolsa]');
    prueba('bolsa vacía: avisa y no manda a otra página', await ev("document.getElementById('bolsa-vacia').open && location.pathname==='/'"));
    await tocar('#bolsa-vacia a[data-tab]');
    await espera(700);
    prueba('bolsa vacía: lleva a la tienda', await ev("!document.getElementById('bolsa-vacia').open && Math.abs(document.getElementById('tienda').getBoundingClientRect().top)<140"));

    // landing → pedido → WhatsApp
    await n.ir(`${s.url}/landing-page/`);
    if (navidad) {
      await tocar('input[name="color"][value="verde"]');
      prueba('landing: el color cambia la foto y el nombre', await ev("getComputedStyle(document.querySelector('.c-verde')).opacity!=='0' && document.querySelector('[data-nombre-color]').textContent==='Verde'"));
    }
    await tocar('[data-agregar]');
    prueba('landing: «Agregar a la bolsa» lleva al pedido', await hasta("location.pathname==='/pedido/' && document.readyState==='complete'"));
    await espera(300);
    const total = modo === 'navidad' ? '$14,500' : '$17,400';
    const ped = JSON.parse(await ev("JSON.stringify({t:document.querySelector('.tot dd').innerText.replace(/\\s/g,' '), w:decodeURIComponent(document.querySelector('[data-mandar]').href), g:document.querySelector('[data-gusto]').innerText, c:document.querySelector('[data-color-pedido]')?.textContent, b:document.querySelector('[data-cuenta-bolsa]').hidden})"));
    prueba(`pedido: total ${total}`, ped.t.includes(total), ped.t);
    prueba('pedido: el mensaje lleva todo', ped.w.includes(`Total: ${total} con IVA`) && ped.w.includes('También me gustó: Sitio web') && (!navidad || ped.w.includes('envoltura verde')), ped.w);
    prueba('pedido: la bolsa dice 1', ped.b === false);
    if (navidad) prueba('pedido: dice el color elegido', ped.c === 'verde', ped.c);
    await n.ir(`${s.url}/`);
    prueba('bolsa: se acuerda al volver', await ev("!document.querySelector('[data-cuenta-bolsa]').hidden"));
    await tocar('[data-bolsa]');
    prueba('bolsa: con algo, lleva al pedido', await hasta("location.pathname==='/pedido/' && document.readyState==='complete'"));
    await espera(300);

    // copiar
    await n.cdp('Browser.grantPermissions', { origin: s.url, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] }).catch(() => 0);
    await tocar('.otras [data-copiar]');
    const copia = await ev("navigator.clipboard.readText().catch(()=>'')");
    prueba('pedido: «Copiar» copia el mensaje', copia.includes(`Total: ${total}`) && (await ev("/Copiado/.test(document.querySelector('.otras [data-copiar]').textContent)")), copia);
    await ev("navigator.clipboard.writeText=()=>Promise.reject()");
    await espera(2700);
    await tocar('.otras [data-copiar]');
    prueba('pedido: si no deja copiar, enseña el texto', await ev("document.querySelector('.caja-copia')?.value.includes('Total:')"));

    // envolver o mandar
    await n.ir(`${s.url}/pedido/`);
    await ev("window.open=()=>null; document.addEventListener('click',e=>{const a=e.target.closest('a[href*=\"wa.me\"]'); if(a&&!a.matches('[data-mandar]'))e.preventDefault()})");
    if (navidad) {
      await tocar('[data-mandar]');
      prueba('envolver: se cierra el papel y sale el botón', await hasta("document.getElementById('cierre').open && document.getElementById('cierre').classList.contains('ya')", 7000));
      prueba('envolver: el botón lleva el pedido', (await ev("decodeURIComponent(document.querySelector('#cierre [data-pedido]').href)")).includes('envoltura verde'));
      prueba('envolver: el foco queda en «Escríbenos»', await ev("document.activeElement.matches('#cierre [data-pedido]')"));
      await ev('history.back()');
      prueba('envolver: «atrás» regresa al pedido', await hasta("!document.getElementById('cierre').open && location.pathname==='/pedido/'"));
      await espera(300);
      await tocar('[data-mandar]');
      await hasta("document.getElementById('cierre').classList.contains('ya')", 7000);
      await tocar('#cierre .cierre-x');
      prueba('envolver: la «X» regresa al pedido', await hasta("!document.getElementById('cierre').open"));
    } else {
      prueba('mandar: el botón es un enlace normal a WhatsApp', await ev("document.querySelector('[data-mandar]').href.startsWith('https://wa.me/525551001884?text=')"));
    }
    sinQuejas('recorridos');

    // preguntas
    await n.ir(`${s.url}/#p-dominio`, { listo: false });
    prueba('preguntas: el enlace a una la abre', await hasta("document.getElementById('p-dominio').open"));

    // regresar
    await n.ir(`${s.url}/`);
    await tocar('.edit a');
    await hasta("location.pathname==='/senales/'");
    await ev('history.back()');
    prueba('«atrás» regresa al inicio', await hasta("location.pathname==='/'"));
    quejas = [];

    // sin permiso para guardar
    await quita();
    const sinGuardar = await antes("Object.defineProperty(window,'localStorage',{get(){throw new Error('no')}});Object.defineProperty(window,'sessionStorage',{get(){throw new Error('no')}})");
    await n.ir(`${s.url}/landing-page/`);
    if (navidad) await tocar('input[name="color"][value="betun"]');
    await tocar('[data-agregar]');
    await hasta("location.pathname==='/pedido/' && document.readyState==='complete'");
    await espera(300);
    const w2 = await ev("decodeURIComponent(document.querySelector('[data-mandar]').href)");
    prueba('sin permiso para guardar, el pedido llega completo', w2.includes(`Total: ${total}`) && (!navidad || w2.includes('betún')), w2);
    sinQuejas('sin permiso para guardar');
    await sinGuardar();

    // sin JavaScript
    await n.cdp('Emulation.setScriptExecutionDisabled', { value: true });
    for (const ruta of PAGINAS) {
      await n.cdp('Page.navigate', { url: s.url + ruta });
      await espera(500);
      const { root } = await n.cdp('DOM.getDocument', { depth: 1 });
      const { nodeIds } = await n.cdp('DOM.querySelectorAll', { nodeId: root.nodeId, selector: 'a[href^="https://wa.me/"]' });
      let visibles = 0;
      for (const id of nodeIds) { try { const { model } = await n.cdp('DOM.getBoxModel', { nodeId: id }); if (model.width > 2) visibles++; } catch {} }
      prueba(`sin JavaScript: ${ruta} se ve y se puede escribir`, visibles > 0, `${visibles} botones de WhatsApp a la vista`);
    }
    await n.cdp('Emulation.setScriptExecutionDisabled', { value: false });
    quejas = [];

    // Analytics: nada antes de ver la página, y nunca lo que viene después del «?»
    const guion = readFileSync(`${DIST}/pedido/index.html`, 'utf8');
    prueba('Analytics: no está escrito en la página, se carga después', !/googletagmanager\.com\/gtag/.test(guion.replace(/content-security-policy"[^>]*>/, '')));
  }

  /* ═════════ 3 · cambio por fecha, sin volver a publicar ═════════ */
  if (toca('fechas') && modo !== 'normal') {
    await n.pantalla({ w: 390, h: 844, dpr: 1 });
    for (const [fecha, oferta, temporada] of [
      ['2026-12-16T23:59:30-06:00', modo === 'navidad', true],
      ['2026-12-17T00:00:30-06:00', false, true],
      ['2026-12-25T23:59:30-06:00', false, true],
      ['2026-12-26T00:00:30-06:00', false, false],
    ]) {
      const quita = await antes(`(()=>{const d=${Date.parse(fecha)}-Date.now();const R=Date;const N=R.now;window.Date=class extends R{constructor(...a){a.length?super(...a):super(N()+d)}static now(){return N()+d}}})()`);
      await limpia();
      await n.ir(`${s.url}/pedido/`);
      const p = JSON.parse(await ev("JSON.stringify({t:document.querySelector('.tot dd').innerText, n:document.querySelector('.pago .nota').innerText, w:decodeURIComponent(document.querySelector('[data-mandar]').href), pie:document.querySelector('[data-letra-chica]').innerText})"));
      prueba(`${fecha}: pedido`, oferta ? p.t.includes('$14,500') && p.w.includes('$14,500') && /16 de diciembre/.test(p.n) : p.t.includes('$17,400') && p.w.includes('$17,400') && !/16 de diciembre/.test(p.n + p.pie), p);
      await n.ir(`${s.url}/`, { listo: false });
      await espera(900);
      const i = JSON.parse(await ev("JSON.stringify({papel:document.documentElement.classList.contains('con-papel'), franja:!!document.querySelector('.franja')?.offsetHeight, cinta:!!document.querySelector('.cinta')?.offsetHeight, guir:!!document.querySelector('.guir')?.offsetHeight})"));
      prueba(`${fecha}: inicio`, i.papel === temporada && i.franja === oferta && i.cinta === oferta && i.guir === temporada, i);
      if (!temporada) {
        await n.ir(`${s.url}/pedido/`);
        await ev("document.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault()})");
        prueba(`${fecha}: el botón ya no envuelve`, !(await ev("(()=>{document.querySelector('[data-mandar]').click();return document.getElementById('cierre').open})()")));
      }
      await quita();
      quejas = [];
    }
  }

  /* ═════════ 4 · peso y que nada brinque ═════════ */
  if (toca('peso')) {
    await n.pantalla({ w: 390, h: 844, dpr: 2 });
    for (const ruta of ['/', '/landing-page/', '/pedido/', '/servicios/', '/senales/']) {
      await limpia();
      const bajo = [];
      const quitar = n.oir((d) => { if (d.method === 'Network.loadingFinished') bajo.push(d.params); if (d.method === 'Network.responseReceived') tipos.set(d.params.requestId, d.params.type); });
      const tipos = new Map();
      const quita = await antes("window.__b=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__b+=e.value}).observe({type:'layout-shift',buffered:true});try{sessionStorage.papel='1'}catch(e){}");
      await n.cdp('Network.setCacheDisabled', { cacheDisabled: true });
      await n.ir(s.url + ruta, { listo: false });
      await espera(1500);
      const de = (t) => bajo.filter((x) => tipos.get(x.requestId) === t).reduce((k, x) => k + x.encodedDataLength, 0) / 1024;
      const img = de('Image');
      const total = bajo.reduce((k, x) => k + x.encodedDataLength, 0) / 1024;
      for (let y = 0; y < 8; y++) { await ev(`scrollTo({top:${y}*800,behavior:'instant'})`); await espera(90); }
      const brinco = await ev('window.__b');
      prueba(`${ruta} nada brinca`, brinco <= 0.05, `se movió ${brinco.toFixed(3)} (máximo 0.05)`);
      prueba(`${ruta} fotos de la primera pantalla`, img <= 250, `${img.toFixed(0)} KB (máximo 250)`);
      si(`${ruta} primera pantalla: ${total.toFixed(0)} KB en total, ${img.toFixed(0)} de fotos, programa ${de('Script').toFixed(0)}`);
      quitar();
      await quita();
    }
    await n.cdp('Network.setCacheDisabled', { cacheDisabled: false });
    quejas = [];
  }
} finally {
  await n.cerrar();
  await s.cerrar();
}

if (fallas.length) {
  console.error(`✗ modo ${modo}: ${fallas.length} fallas (${bien.length} pruebas bien)\n- ${fallas.join('\n- ')}`);
  process.exit(1);
}
console.log(`✓ modo ${modo}: ${bien.length} pruebas en Chrome, todas bien`);

/* ═════════ esto corre dentro de la página ═════════ */
function medir() {
  const W = innerWidth;
  const visible = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && e.checkVisibility({ contentVisibilityAuto: true, opacityProperty: true, visibilityProperty: true }) && !e.closest('[inert],dialog:not([open]),.oculto,.saltar'); };
  const nom = (e) => `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : e.className && typeof e.className === 'string' ? `.${e.className.split(' ')[0]}` : ''} «${(e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 26)}»`;
  const todos = [...document.body.querySelectorAll('*')].filter(visible);
  const recortado = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { if (p.matches('.pagina')) return false; const c = getComputedStyle(p); if (/hidden|clip|auto|scroll/.test(c.overflowX)) return true; } return false; };
  // se sale de la pantalla (los adornos sí pueden)
  const fuera = todos.filter((e) => { if (e.closest('.guir,.hero-foto,.lazo,.roto,svg,.cinta,[aria-hidden="true"]')) return false; const r = e.getBoundingClientRect(); return (r.right > W + 1 || r.left < -1) && !recortado(e); }).map(nom);
  // letra
  const hojas = todos.filter((e) => [...e.childNodes].some((x) => x.nodeType === 3 && x.textContent.trim()));
  const chica = hojas.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 11.95).map((e) => `${nom(e)} ${getComputedStyle(e).fontSize}`);
  // toques: se mide el área que de verdad responde al dedo, hacia los cuatro lados
  const toques = [];
  const ocultos = [...document.querySelectorAll('.flota')];
  ocultos.forEach((e) => (e.style.display = 'none'));
  for (let e of document.querySelectorAll('a[href],button,summary,input:not([type=hidden])')) {
    if (e.matches('input') && e.closest('label')) e = e.closest('label');
    if (!visible(e) || e.closest('.flota')) continue;
    if (e.matches('a') && e.closest('p,li,.ult,dd') && getComputedStyle(e).display === 'inline' && !e.classList.contains('toca')) continue; // enlace dentro de un renglón
    e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    const partes = e.getClientRects();
    const r = partes.length > 1 ? partes[0] : e.getBoundingClientRect();
    const x = Math.min(Math.max(r.x + r.width / 2, 1), W - 1);
    const y = Math.min(Math.max(r.y + r.height / 2, 1), innerHeight - 1);
    const es = (px, py) => { const q = document.elementFromPoint(px, py); return q && (e === q || e.contains(q)); };
    if (!es(x, y)) { const q = document.elementFromPoint(x, y); toques.push(`${nom(e)} lo tapa ${q ? nom(q) : 'el borde'}`); continue; }
    const tramo = (dx, dy) => { let k = 0; while (k < 46 && es(x + dx * (k + 1), y + dy * (k + 1))) k++; return k; };
    const ancho = tramo(-1, 0) + tramo(1, 0) + 1;
    const alto = tramo(0, -1) + tramo(0, 1) + 1;
    if (ancho < 43.5 || alto < 43.5) {
      const lados = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dx, dy]) => [dx, dy, tramo(dx, dy)]).sort((a, b) => a[2] - b[2])[0];
      const q = document.elementFromPoint(x + lados[0] * (lados[2] + 1), y + lados[1] * (lados[2] + 1));
      toques.push(`${nom(e)} responde en ${ancho}×${alto} (lo limita ${q ? nom(q) : 'el borde'})`);
    }
  }
  ocultos.forEach((e) => (e.style.display = ''));
  scrollTo({ top: 0, behavior: 'instant' });
  // contraste sobre fondos lisos (lo que está oculto para el lector de pantalla es adorno)
  const color = (t) => { const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); c.canvas.width = c.canvas.height = 1; c.fillStyle = t; c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const guardados = new Map();
  const col = (t) => guardados.get(t) ?? (guardados.set(t, color(t)), guardados.get(t));
  const luz = ([r, g, b]) => { const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const mezcla = (a, b, k) => a.slice(0, 3).map((v, i) => v * k + b[i] * (1 - k));
  const contraste = [];
  for (const e of hojas) {
    if (e.closest('.hero,.bola,.cinta,.etq,.etq0,svg,.cierre,.listo,[aria-hidden="true"]')) continue; // sobre foto o degradado: se mira aparte
    let fondo = null;
    let op = 1;
    for (let p = e; p; p = p.parentElement) {
      const c = getComputedStyle(p);
      op *= +c.opacity;
      if (c.backgroundImage !== 'none') { fondo = 'imagen'; break; }
      const bc = col(c.backgroundColor);
      if (bc[3] > 0.9) { fondo = bc; break; }
    }
    if (fondo === 'imagen') continue;
    fondo ??= [255, 255, 255, 1];
    const c = col(getComputedStyle(e).color);
    const letra = mezcla(c, fondo, c[3] * op);
    const [l1, l2] = [luz(letra), luz(fondo)].sort((x, y) => y - x);
    const k = (l1 + 0.05) / (l2 + 0.05);
    const px = parseFloat(getComputedStyle(e).fontSize);
    const grande = px >= 24 || (px >= 18.6 && +getComputedStyle(e).fontWeight >= 700);
    if (k < (grande ? 3 : 4.5)) contraste.push(`${nom(e)} ${k.toFixed(2)}`);
  }
  // textos encimados: se compara renglón por renglón, con su alto de renglón real
  const bloque = (e) => { for (let p = e; p; p = p.parentElement) if (getComputedStyle(p).display !== 'inline') return p; return e; };
  const renglones = [];
  for (const e of hojas) {
    if (e.closest('.cab,.franja,.flota,.tag,.marbete,.corazon,.logo,.ic,[aria-hidden="true"],.pts,.oculto') || getComputedStyle(e).position === 'fixed') continue;
    const c = getComputedStyle(e);
    const fs = parseFloat(c.fontSize);
    const lh = c.lineHeight === 'normal' ? fs * 1.2 : parseFloat(c.lineHeight);
    const b = bloque(e);
    for (const t of e.childNodes) {
      if (t.nodeType !== 3 || !t.textContent.trim()) continue;
      const rg = document.createRange();
      rg.selectNodeContents(t);
      for (const r of rg.getClientRects()) {
        if (r.width < 2) continue;
        const m = (r.top + r.bottom) / 2;
        renglones.push({ e, b, l: r.left, r: r.right, t: m - Math.min(lh, r.height) / 2, d: m + Math.min(lh, r.height) / 2 });
      }
    }
  }
  const encima = [];
  for (let i = 0; i < renglones.length; i++) for (let j = i + 1; j < renglones.length; j++) {
    const A = renglones[i]; const B = renglones[j];
    if (A.b === B.b || A.b.contains(B.b) || B.b.contains(A.b)) continue;
    const ax = Math.min(A.r, B.r) - Math.max(A.l, B.l);
    const ay = Math.min(A.d, B.d) - Math.max(A.t, B.t);
    if (ax > 3 && ay > 3) encima.push(`${nom(A.e)} con ${nom(B.e)}`);
  }
  // títulos
  let antes = 0;
  const saltos = [];
  for (const t of document.querySelectorAll('main h1,main h2,main h3,main h4')) { if (!visible(t) && !t.closest('.empieza')) continue; const k = +t.tagName[1]; if (antes && k > antes + 1) saltos.push(nom(t)); antes = k; }
  const sinNombre = [...document.querySelectorAll('a[href],button,input')].filter((e) => visible(e) && !(e.innerText || '').trim() && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby') && !e.labels?.length && ![...e.querySelectorAll('img')].some((i) => i.alt)).map(nom);
  const cuenta = {};
  document.querySelectorAll('[id]').forEach((e) => (cuenta[e.id] = (cuenta[e.id] ?? 0) + 1));
  const boton = document.querySelector('.hero .btn');
  return JSON.stringify({
    ancho: document.documentElement.scrollWidth, alto: document.documentElement.scrollHeight, fuera: [...new Set(fuera)].slice(0, 6), chica: [...new Set(chica)].slice(0, 6), toques: [...new Set(toques)].slice(0, 8),
    contraste: [...new Set(contraste)].slice(0, 8), encima: [...new Set(encima)].slice(0, 6), cab: document.querySelector('.cab').offsetHeight,
    rotas: [...document.images].filter((i) => visible(i) && i.complete && !i.naturalWidth).map((i) => i.currentSrc || i.src).slice(0, 5),
    h1: document.querySelectorAll('h1').length, saltos: saltos.slice(0, 4), sinNombre: sinNombre.slice(0, 5), repetidos: Object.keys(cuenta).filter((k) => cuenta[k] > 1),
    boton: boton ? Math.round(boton.getBoundingClientRect().bottom) : 0,
  });
}
