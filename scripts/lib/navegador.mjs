// Chrome sin ventana, manejado por su protocolo de pruebas. Perfil temporal: no toca el de nadie.
// Analytics se bloquea siempre: las pruebas no cuentan como visitas.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const RUTAS = [
  process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
];
export const espera = (ms) => new Promise((r) => setTimeout(r, ms));

export async function abrirNavegador({ bloquear = ['*google-analytics.com*', '*googletagmanager.com*'] } = {}) {
  const ejecutable = RUTAS.find((r) => r && existsSync(r));
  if (!ejecutable) throw new Error('No encontré Chrome. Pon su ruta en la variable CHROME.');
  const perfil = mkdtempSync(join(tmpdir(), 'arrecife-chrome-'));
  const proceso = spawn(ejecutable, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--hide-scrollbars', '--no-first-run',
    '--no-default-browser-check', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    ...(process.env.CI ? ['--no-sandbox'] : []), 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  const puerto = await new Promise((ok, no) => {
    let t = '';
    const tope = setTimeout(() => no(new Error('Chrome no respondió')), 20000);
    proceso.stderr.on('data', (d) => {
      t += d;
      const m = t.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)/);
      if (m) { clearTimeout(tope); ok(+m[1]); }
    });
  });
  let objetivo;
  for (let i = 0; i < 50 && !objetivo; i++) {
    try { objetivo = (await (await fetch(`http://127.0.0.1:${puerto}/json/list`)).json()).find((t) => t.type === 'page'); } catch {}
    if (!objetivo) await espera(100);
  }
  const ws = new WebSocket(objetivo.webSocketDebuggerUrl);
  await new Promise((r, e) => { ws.onopen = r; ws.onerror = e; });
  let id = 0;
  const pendientes = new Map();
  const oyentes = new Set();
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pendientes.has(d.id)) {
      const { r, e } = pendientes.get(d.id);
      pendientes.delete(d.id);
      d.error ? e(new Error(d.error.message)) : r(d.result);
    } else if (d.method) oyentes.forEach((f) => f(d));
  };
  // Ninguna orden se queda esperando para siempre: si Chrome no contesta, la prueba lo dice.
  const cdp = (method, params = {}) => new Promise((r, e) => {
    const n = ++id;
    const tope = setTimeout(() => { pendientes.delete(n); e(new Error(`Chrome no contestó: ${method}`)); }, 30000);
    const listo = (f) => (v) => { clearTimeout(tope); f(v); };
    pendientes.set(n, { r: listo(r), e: listo(e) });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  const oir = (f) => { oyentes.add(f); return () => oyentes.delete(f); };
  const evento = (nombre, tope = 20000) => new Promise((ok, no) => {
    const t = setTimeout(() => { quitar(); no(new Error(`No llegó ${nombre}`)); }, tope);
    const quitar = oir((d) => { if (d.method === nombre) { clearTimeout(t); quitar(); ok(d.params); } });
  });

  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Network.enable');
  await cdp('Log.enable');
  if (bloquear.length) await cdp('Network.setBlockedURLs', { urls: bloquear }).catch(() => cdp('Network.setBlockedURLs', { urlPatterns: bloquear.map((u) => ({ urlPattern: u, block: true })) }).catch(() => 0));

  /** { w, h, dpr, celular } */
  const pantalla = ({ w, h, dpr = 2, celular = w < 900 }) => cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile: celular })
    .then(() => cdp('Emulation.setTouchEmulationEnabled', { enabled: celular, maxTouchPoints: 5 }));
  async function ir(url, { listo = true } = {}) {
    await cdp('Page.navigate', { url: 'about:blank' });
    await espera(40);
    const cargada = evento('Page.loadEventFired');
    await cdp('Page.navigate', { url });
    await cargada;
    if (listo) await evaluar(`(async()=>{document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager');await document.fonts.ready;await Promise.race([Promise.all([...document.images].filter(i=>i.currentSrc||i.src).map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r}))),new Promise(r=>setTimeout(r,6000))]);scrollTo({top:0,behavior:'instant'})})()`);
  }
  async function evaluar(expression) {
    const { result, exceptionDetails } = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? 'Error en la página');
    return result.value;
  }
  async function foto({ clip, completa = false, formato = 'png' } = {}) {
    const s = await cdp('Page.captureScreenshot', { format: formato, captureBeyondViewport: completa || Boolean(clip), ...(clip ? { clip: { scale: 1, ...clip } } : {}) });
    return Buffer.from(s.data, 'base64');
  }
  async function cerrar() {
    try { await cdp('Browser.close'); } catch {}
    ws.close();
    await Promise.race([new Promise((r) => proceso.once('exit', r)), espera(3000)]);
    if (proceso.exitCode === null) proceso.kill();
  }
  return { cdp, oir, evento, pantalla, ir, evaluar, foto, cerrar };
}
