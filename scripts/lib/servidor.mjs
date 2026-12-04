// Sirve dist/ en esta computadora, igual que GitHub Pages: carpetas con index.html y 404.html.
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { createGzip } from 'node:zlib';

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json',
};

export function servir(carpeta, puerto = 0) {
  const srv = createServer((req, res) => {
    const ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let f = join(carpeta, normalize(ruta));
    if (!f.startsWith(carpeta)) { res.writeHead(403).end(); return; }
    if (existsSync(f) && statSync(f).isDirectory()) {
      if (!ruta.endsWith('/')) { res.writeHead(301, { location: ruta + '/' }).end(); return; }
      f = join(f, 'index.html');
    }
    let estado = 200;
    if (!existsSync(f)) { estado = 404; f = join(carpeta, '404.html'); }
    if (!existsSync(f)) { res.writeHead(404).end('404'); return; }
    const tipo = TIPOS[extname(f)] ?? 'application/octet-stream';
    const cabeceras = { 'content-type': tipo, 'cache-control': 'max-age=600' };
    if (/text|javascript|json|xml|svg/.test(tipo) && /gzip/.test(req.headers['accept-encoding'] ?? '')) {
      res.writeHead(estado, { ...cabeceras, 'content-encoding': 'gzip' });
      createReadStream(f).pipe(createGzip()).pipe(res);
    } else {
      res.writeHead(estado, { ...cabeceras, 'content-length': statSync(f).size });
      createReadStream(f).pipe(res);
    }
  });
  return new Promise((ok) => srv.listen(puerto, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${srv.address().port}`, cerrar: () => new Promise((r) => { srv.closeAllConnections?.(); srv.close(r); }) })));
}
