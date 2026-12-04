# Arrecife Marketing Group · sitio web

El sitio de [arrecifemkt.com.mx](https://arrecifemkt.com.mx). Está hecho con [Astro](https://astro.build): páginas que ya vienen escritas en HTML, con muy poco programa encima. Se publica en GitHub Pages.

## Los tres estados del sitio

El sitio tiene una base que se queda todo el año y una **capa de temporada** que se pone encima.

| Estado | Cuándo | Qué se ve |
|---|---|---|
| `navidad` | hasta el 16-dic a las 23:59 | la temporada con la oferta |
| `navidad-sin-oferta` | del 17 al 25-dic | la temporada sin la oferta |
| `normal` | desde el 26-dic a las 00:00 | la base, sin nada navideño |

- Las fechas viven en `sitio.config.json`. Ahí mismo se puede fijar un estado a mano (`"modo": "normal"`); `"auto"` deja que mande la fecha.
- GitHub vuelve a publicar solo el 17 y el 26 de diciembre a las 00:07.
- Aunque GitHub fallara esos días, la página misma mira la fecha y quita la oferta y la Navidad a tiempo.

## Dónde está cada cosa

| Qué | Dónde |
|---|---|
| Textos de la base | `src/textos/` |
| Textos, fotos y adornos de la temporada | `src/capas/navidad/` |
| La misma capa, vacía, para el resto del año | `src/capas/ninguna/` |
| Productos, servicios, precios, preguntas | `src/datos/` |
| Teléfono, correo y datos de la empresa | `src/datos/empresa.ts` |
| Colores | `src/estilos/color.css` (base) y `src/capas/navidad/color.css` |
| Fotos | `src/fotos/` y `src/capas/navidad/fotos/` |
| Páginas | `src/pages/` |

Las medidas se escriben en píxeles del diseño de celular (390 de ancho). Al construir, `scripts/css-rem.mjs` las convierte para que la página crezca con la letra que cada persona elige en su teléfono.

## Trabajar en esta computadora

```bash
npm install
npm run dev
```

Abre http://127.0.0.1:4331. Para ver otro estado: `MODO=normal npm run dev`.

## Revisar antes de publicar

```bash
npm test             # las fechas de la temporada
npm run build        # construye y revisa: títulos, Google, enlaces, WhatsApp, fotos, seguridad, peso
npm run auditar      # abre la página en Chrome y la usa: 14 tamaños de pantalla, letra al doble,
                     # menú, buscador, bolsa, pedido, papel, sin JavaScript y cambio de fechas
```

`PRUEBA=1 npm run build` hace una copia que Google no indexa y que no cuenta visitas.
`PUBLICAR=1 npm run build` es la revisión estricta: se detiene si el aviso de privacidad tiene huecos (`[[…]]`).

## Publicar

Publicar es subir a `main`. GitHub Actions (`.github/workflows/publicar.yml`) construye, revisa, prueba en Chrome, publica y al final comprueba que el sitio en vivo quedó en el estado correcto. Si cualquier paso falla, no publica nada y el sitio anterior se queda como estaba.

También se puede publicar a mano: **Actions → Publicar arrecifemkt.com.mx → Run workflow**, eligiendo el estado.

Todos los días, `.github/workflows/vigilar.yml` revisa el sitio publicado (`npm run revisar-vivo`). Si algo está mal, GitHub manda un correo.

> GitHub apaga las tareas programadas de un repositorio público que pasa 60 días sin cambios. Si se apagan, se vuelven a encender en **Actions → Vigilar arrecifemkt.com.mx → Enable workflow**.

## Cuando termine la temporada

No hay que hacer nada: el 26-dic se publica solo el estado `normal`. Si ya no se va a usar la capa, se puede borrar la carpeta `src/capas/navidad/` y el sitio sigue igual.

## Imágenes de la marca

`npm run imagenes` vuelve a dibujar el ícono de la pestaña, el del celular y la imagen que sale al compartir el enlace. Sólo hace falta si cambia el logo.
