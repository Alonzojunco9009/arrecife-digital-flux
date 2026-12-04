// El pedido se envuelve: dos hojas, dos listones y el moño. Las cuentas son las del video.
import { eio, eo, hacerHoja, le, re, ruido, ruta, sm, tr, type Hoja, type Punto } from './lienzo';

const n = ruido(41);
const DURA = 1600;
/** Altura del cruce de los listones, en unidades del dibujo. */
const CR = 86;

export async function envolver(dialogo: HTMLDialogElement, quieto: boolean) {
  const lienzo = dialogo.querySelector('canvas')!;
  const final = dialogo.querySelector<HTMLElement>('.cierre-foto')!;
  const papel = dialogo.querySelector<HTMLImageElement>('.cf-papel img')!;
  const etiqueta = dialogo.querySelector<HTMLElement>('.etq')!;
  const x = lienzo.getContext('2d');
  dialogo.classList.remove('ya', 'anda', 'va');
  dialogo.showModal();
  dialogo.scrollTop = 0;
  if (quieto || !x) return dialogo.classList.add('ya');

  dialogo.classList.add('anda');
  final.style.opacity = '0';
  dialogo.querySelectorAll('img').forEach((i) => (i.loading = 'eager'));
  const visible = [...final.querySelectorAll('img')].filter((i) => i.offsetWidth > 2);
  await Promise.race([Promise.allSettled([...new Set([papel, ...visible])].map((i) => i.decode())), new Promise((r) => setTimeout(r, 1500))]);

  const vw = dialogo.clientWidth;
  const vh = dialogo.clientHeight;
  const esc = etiqueta.offsetWidth / 314 || 1;
  const W = (2 * vw) / esc;
  const HP = (2 * vh) / esc;
  const r = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(1.4e6 / (vw * vh)));
  lienzo.width = Math.round(vw * r);
  lienzo.height = Math.round(vh * r);
  x.setTransform(lienzo.width / W, 0, 0, lienzo.height / HP, 0, 0);
  const hoja: Hoja | null = papel.naturalWidth ? hacerHoja(papel, lienzo.width, lienzo.height, W, HP) : null;
  const medio = W / 2;

  function pliego(ex: number, sg: number) {
    if (!x || !hoja) return;
    const orilla: Punto[] = [];
    for (let y = -20; y <= HP + 20; y += 10) orilla.push([ex + sg * 0.028 * (HP / 2 - y) + 5 * n(y * 0.02, sg < 0 ? 61 : 62) + 2.5 * n(y * 0.12, 63), y]);
    const borde = sg < 0 ? -60 : W + 60;
    // la sombra va primero: queda debajo de la hoja
    x.lineJoin = 'round';
    x.strokeStyle = 'rgba(20,0,0,.06)';
    ruta(x, orilla.filter((_, i) => i % 2 === 0));
    for (let w = 8; w <= 124; w += 12) {
      x.lineWidth = w;
      x.stroke();
    }
    x.save();
    ruta(x, [...orilla, [borde, HP + 20], [borde, -20]], true);
    x.clip();
    x.drawImage(hoja.cara, ex - medio + (sg < 0 ? -80 : 80), 0, W, HP);
    x.restore();
    // la orilla doblada, color crema
    const an = 40;
    const dobla: Punto[] = orilla.map(([a, y]) => [a + sg * (an + 7 * n(y * 0.03, 66 + sg)), y]);
    x.strokeStyle = 'rgba(30,0,0,.08)';
    x.save();
    x.translate(sg * 5, 0);
    ruta(x, dobla.filter((_, i) => i % 2 === 0));
    for (let w = 4; w <= 24; w += 5) {
      x.lineWidth = w;
      x.stroke();
    }
    x.restore();
    x.save();
    ruta(x, [...orilla, ...[...dobla].reverse()], true);
    x.clip();
    x.drawImage(hoja.reverso, 0, 0, W, HP);
    const g = x.createLinearGradient(ex, 0, ex + sg * an, 0);
    g.addColorStop(0, 'rgba(120,70,50,.42)');
    g.addColorStop(0.28, 'rgba(255,248,240,.25)');
    g.addColorStop(1, 'rgba(255,250,245,.05)');
    x.fillStyle = g;
    x.fillRect(0, 0, W, HP);
    x.restore();
    x.strokeStyle = 'rgba(255,250,245,.9)';
    x.lineWidth = 2.6;
    ruta(x, dobla);
    x.stroke();
  }

  function liston(a: number, b: number, w: number, h: number, parado: boolean) {
    if (!x || w <= 0 || h <= 0) return;
    x.fillStyle = 'rgba(20,0,0,.07)';
    for (let m = 4; m <= 26; m += 5) {
      if (parado) x.fillRect(a - m * 0.4, b, w + m * 1.4, h);
      else x.fillRect(a, b - m * 0.4, w, h + m * 1.4);
    }
    const g = parado ? x.createLinearGradient(a, 0, a + w, 0) : x.createLinearGradient(0, b, 0, b + h);
    g.addColorStop(0, '#3f4a2e');
    g.addColorStop(0.18, '#4d5939');
    g.addColorStop(0.6, '#4b5737');
    g.addColorStop(1, '#3b462b');
    x.fillStyle = g;
    x.fillRect(a, b, w, h);
  }

  return new Promise<void>((ya) => {
    const empieza = performance.now();
    dialogo.classList.add('va');
    const cuadro = (ahora: number) => {
      const p = tr(ahora, empieza, empieza + DURA);
      x.clearRect(0, 0, W, HP);
      const u1 = eo(tr(p, 0, 0.36));
      const u2 = eo(tr(p, 0.14, 0.5));
      if (u1 > 0) pliego(le(-110, medio + 62, u1), -1);
      if (u2 > 0) pliego(le(W + 110, medio - 56, u2), 1);
      const b1 = eio(tr(p, 0.44, 0.62));
      const b2 = eio(tr(p, 0.52, 0.68));
      const b3 = eo(tr(p, 0.64, 0.84));
      const b4 = sm(tr(p, 0.7, 0.86));
      liston(medio - 58, 0, 116, HP * b1, true);
      liston(medio - medio * b2, CR - 58, W * b2, 116, false);
      // el moño: se abre un círculo con la foto final
      const px = (u: number) => `${((u * esc) / 2).toFixed(1)}px`;
      final.style.opacity = String(sm(tr(p, 0.62, 0.7)));
      final.style.transformOrigin = `50% ${px(CR)}`;
      const todo = Math.hypot(medio, HP);
      final.style.transform = p < 0.84 ? `scale(${le(0.72, 1, re(b3)).toFixed(4)})` : '';
      final.style.clipPath = b4 < 1 ? `circle(${px(330 * b3 + todo * b4 ** 2)} at 50% ${px(CR + 30)})` : '';
      if (p < 1 && dialogo.open) return requestAnimationFrame(cuadro);
      final.style.opacity = final.style.transform = final.style.clipPath = '';
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, lienzo.width, lienzo.height);
      lienzo.width = lienzo.height = 0;
      dialogo.classList.add('ya');
      ya();
    };
    requestAnimationFrame(cuadro);
  });
}
