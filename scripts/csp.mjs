// Lista de lo único que el navegador puede cargar (CSP). Va dentro de cada página porque
// GitHub Pages no deja mandar cabeceras. Cada script y estilo en línea lleva su huella:
// uno que no sea nuestro no corre. Sin 'unsafe-inline'.
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const huella = (texto) => `'sha256-${createHash('sha256').update(texto, 'utf8').digest('base64')}'`;

export function politica(html) {
  const scripts = new Set();
  const estilos = new Set();
  for (const [, atributos, cuerpo] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc=/.test(atributos) || /type="(?:application\/(?:ld\+)?json)"/.test(atributos)) continue;
    scripts.add(huella(cuerpo));
  }
  for (const [, cuerpo] of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) estilos.add(huella(cuerpo));
  return [
    "default-src 'none'",
    `script-src 'self' https://www.googletagmanager.com ${[...scripts].sort().join(' ')}`.trim(),
    `style-src 'self' ${[...estilos].sort().join(' ')}`.trim(),
    "img-src 'self' https://www.googletagmanager.com https://*.google-analytics.com",
    "font-src 'self'",
    "connect-src 'self' https://www.googletagmanager.com https://*.google-analytics.com https://analytics.google.com https://www.google.com",
    "manifest-src 'self'",
    "form-action 'none'",
    "base-uri 'none'",
  ].join('; ');
}

export async function htmls(carpeta) {
  const salen = [];
  for (const e of await readdir(carpeta, { withFileTypes: true })) {
    const p = join(carpeta, e.name);
    if (e.isDirectory()) salen.push(...(await htmls(p)));
    else if (e.name.endsWith('.html')) salen.push(p);
  }
  return salen;
}

/** Escribe la política en cada página ya construida, antes de cualquier script. */
export async function ponerCsp(carpeta) {
  for (const p of await htmls(carpeta)) {
    const html = await readFile(p, 'utf8');
    if (!/<meta charset="utf-8">/i.test(html)) throw new Error(`${p}: falta <meta charset="utf-8">`);
    const limpio = html.replace(/<meta http-equiv="content-security-policy"[^>]*>/i, '');
    await writeFile(p, limpio.replace(/<meta charset="utf-8">/i, (m) => `${m}<meta http-equiv="content-security-policy" content="${politica(limpio)}">`));
  }
}
