// @ts-check
import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import { cssRem } from './scripts/css-rem.mjs';
import { ponerCsp } from './scripts/csp.mjs';
import { modoActual } from './scripts/modo.mjs';

const MODO = modoActual();
const PRUEBA = process.env.PRUEBA === '1';
const CAPA = MODO === 'normal' ? 'ninguna' : 'navidad';
console.log(`Arrecife · modo ${MODO}${PRUEBA ? ' · de prueba' : ''}`);

/** @type {import('astro').AstroIntegration} */
const seguridad = {
  name: 'arrecife-csp',
  hooks: { 'astro:build:done': async ({ dir }) => ponerCsp(fileURLToPath(dir)) },
};

export default defineConfig({
  site: 'https://arrecifemkt.com.mx',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  // En la Mac, «localhost» a secas escucha sólo en IPv6; así responden las dos.
  server: { host: '127.0.0.1', port: 4331 },
  devToolbar: { enabled: false },
  integrations: [seguridad],
  vite: {
    define: { __MODO__: JSON.stringify(MODO), __PRUEBA__: JSON.stringify(PRUEBA) },
    resolve: {
      // La capa de temporada. En modo normal nada de src/capas/navidad/ entra a la construcción.
      alias: { '@capa': fileURLToPath(new URL(`./src/capas/${CAPA}`, import.meta.url)) },
    },
    css: { postcss: { plugins: [cssRem()] } },
  },
});
