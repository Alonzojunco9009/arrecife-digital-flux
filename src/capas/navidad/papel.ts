// El papel que tapa la entrada y se jala para abrirse. Las cuentas son las del video.
import { cl, ei, eio, eo, hacerHoja, le, ruido, ruta, sm, tono, tr, type Hoja, type Punto } from './lienzo';

const QUIETO = 0.95; // empieza el jalón
const JALADO = 2.3; // hasta aquí lo lleva el dedo
const FIN = 2.9; // la página queda a la vista
const n = ruido(41);

const cadaDos = (p: Punto[]) => p.filter((_, i) => i % 2 === 0 || i === p.length - 1);
const cuanto = (h: number) => ei(tr(h, 0.95, 1.35)) * 0.25 + 0.75 * eio(tr(h, 1, 2.3));

interface Opciones {
  quieto: boolean;
  alAbrir: () => void;
}

export function iniciarPapel(raiz: HTMLElement, { quieto, alAbrir }: Opciones) {
  const html = document.documentElement;
  html.dataset.papel = 'si';
  const foto = raiz.querySelector('img')!;
  const lienzo = raiz.querySelector('canvas')!;
  const x = lienzo.getContext('2d');
  const etiqueta = raiz.querySelector<HTMLElement>('[data-etiqueta]')!;
  const leyenda = etiqueta.querySelector<HTMLElement>('.ley')!;
  const boton = raiz.querySelector<HTMLButtonElement>('.papel-abrir')!;
  const demas = [...document.body.children].filter((e) => e !== raiz && e.tagName !== 'SCRIPT') as HTMLElement[];
  demas.forEach((e) => (e.inert = true));

  let W = 780;
  let HP = 1500;
  let esc = 1;
  let hoja: Hoja | null = null;
  let estado: 'quieto' | 'jala' | 'regresa' | 'abre' | 'fin' = 'quieto';
  let h = QUIETO;
  let hIni = QUIETO;
  let tIni = 0;
  let dedo = 0;
  let y0 = 0;
  let movio = 0;
  let sucio = true;
  let fina = true;
  const nace = performance.now();

  /** Medidas de la pantalla. Quieto se dibuja con todo el detalle; en movimiento, con menos. */
  function medir(conDetalle: boolean) {
    const vw = raiz.clientWidth;
    const vh = raiz.clientHeight;
    esc = etiqueta.offsetWidth / 240 || 1;
    W = (2 * vw) / esc;
    HP = (2 * vh) / esc;
    fina = conDetalle;
    const tope = conDetalle ? 3 : 1.5;
    const r = Math.min(devicePixelRatio || 1, tope, Math.sqrt((conDetalle ? 5.2e6 : 1.3e6) / (vw * vh)));
    lienzo.width = Math.round(vw * r);
    lienzo.height = Math.round(vh * r);
    hoja = hacerHoja(foto, lienzo.width, lienzo.height, W, HP);
    sucio = true;
  }

  function rasgar(tip: number, ancho: number, colg: number) {
    if (!x || !hoja) return;
    const ka = Math.max(1, W / 780);
    const kf = Math.min(ka, 1.7);
    const medio = W / 2;
    const il: Punto[] = [];
    const ir: Punto[] = [];
    const tl: Punto[] = [];
    const td: Punto[] = [];
    const y1 = Math.min(tip, HP + 80);
    for (let y = -40; ; y += 8) {
      if (y > y1) y = y1;
      const d = tip - y;
      const q = cl(d / 90);
      const wv = ancho * ka * (1 - Math.exp(-d / 300));
      const me = medio + 26 * Math.sin(y * 0.0042 + 0.6) + 16 * n(y * 0.007, 2) * q;
      const jl = (13 * n(y * 0.011, 11) + 6 * n(y * 0.05, 5) + 3 * n(y * 0.21, 8)) * q;
      const jr = (13 * n(y * 0.012, 13) + 6 * n(y * 0.047, 6) + 3 * n(y * 0.19, 9)) * q;
      const a = me - wv + jl;
      const b = me + wv + jr;
      const k = 1 - Math.exp(-d / 230);
      const fa = colg * kf * k * (0.86 + 0.52 * n(y * 0.0062, 31)) + k * (9 * n(y * 0.055, 15) + 5 * n(y * 0.17, 18));
      const fb = colg * kf * k * (0.86 + 0.52 * n(y * 0.0066, 47)) + k * (9 * n(y * 0.052, 25) + 5 * n(y * 0.18, 28));
      il.push([a, y]);
      ir.push([b, y]);
      tl.push([a - Math.max(2, fa), y + 5 * n(y * 0.06, 3) * q]);
      td.push([b + Math.max(2, fb), y + 5 * n(y * 0.06, 4) * q]);
      if (y === y1) break;
    }
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'copy';
    x.drawImage(hoja.cara, 0, 0);
    x.setTransform(lienzo.width / W, 0, 0, lienzo.height / HP, 0, 0);
    // el hueco
    x.globalCompositeOperation = 'destination-out';
    x.fillStyle = '#000';
    ruta(x, [...il, ...[...ir].reverse()], true);
    x.fill();
    // la sombra del papel sobre la página: se pinta detrás, así que sólo se ve en el hueco
    x.globalCompositeOperation = 'destination-over';
    x.lineJoin = 'round';
    x.strokeStyle = 'rgba(20,2,2,.062)';
    x.save();
    x.translate(0, 10);
    for (const orilla of [cadaDos(il), cadaDos(ir)]) {
      ruta(x, orilla);
      for (let w = 6; w <= 96; w += 10) {
        x.lineWidth = w;
        x.stroke();
      }
    }
    x.restore();
    for (const [fo, ti, sg] of [[il, tl, -1], [ir, td, 1]] as [Punto[], Punto[], number][]) {
      // la sombra de la solapa sobre el papel
      x.globalCompositeOperation = 'source-atop';
      x.strokeStyle = 'rgba(18,0,0,.066)';
      x.save();
      x.translate(sg * 6, 10);
      ruta(x, cadaDos(ti));
      for (let w = 6; w <= 48; w += 7) {
        x.lineWidth = w;
        x.stroke();
      }
      x.restore();
      x.globalCompositeOperation = 'source-over';
      x.save();
      ruta(x, [...fo, ...[...ti].reverse()], true);
      x.clip();
      x.drawImage(hoja.reverso, 0, 0, W, HP);
      x.restore();
      const franjas = fina ? 26 : 16;
      const en = (q: number): Punto[] => fo.map((p, i) => [le(p[0], ti[i][0], q), le(p[1], ti[i][1], q)]);
      let antes = en(0);
      for (let k = 0; k < franjas; k++) {
        const sigue = en((k + 1) / franjas + 0.004);
        ruta(x, [...antes, ...[...sigue].reverse()], true);
        x.fillStyle = tono((k + 0.5) / franjas);
        x.fill();
        antes = en((k + 1) / franjas);
      }
      ruta(x, ti);
      x.strokeStyle = 'rgba(255,250,246,.5)';
      x.lineWidth = 7;
      x.stroke();
      x.strokeStyle = 'rgba(255,251,248,.96)';
      x.lineWidth = 3;
      x.stroke();
    }
  }

  const alto = () => Math.max(1560, 1.302 * HP);

  function pintar(ahora: number) {
    const q = h <= QUIETO ? 0 : cuanto(h);
    const jal = alto() * q;
    const r = sm(tr(h, 1.95, FIN));
    if (estado !== 'quieto' || sucio) {
      rasgar(78 + jal * 1.02 + r * Math.max(900, HP * 0.75), le(13, 300, sm(tr(h, 1, 2.2))) + 520 * ei(r), le(10, 96, sm(tr(h, 1, 1.9))));
      sucio = false;
    }
    const giro = 0.018 * Math.sin(((ahora - nace) / 1000) * 2.1) + 0.1 * sm(tr(h, 1.2, 2.2));
    etiqueta.style.transform = `translate(${(10 * Math.sin(jal * 0.006) * esc) / 2}px, ${(jal * esc) / 2}px) rotate(${giro}rad)`;
    leyenda.style.opacity = String(1 - sm(tr(h, QUIETO, 1.1)));
  }

  function cuadro(ahora: number) {
    if (estado === 'fin') return;
    if (estado === 'abre') {
      h = hIni + (ahora - tIni) / 1000;
      if (h >= FIN) return terminar();
    } else if (estado === 'regresa') {
      const u = tr(ahora, tIni, tIni + 350);
      h = le(hIni, QUIETO, eo(u));
      if (u >= 1) {
        estado = 'quieto';
        medir(true);
      }
    } else if (estado === 'jala') {
      const meta = cl(((dedo * 2) / esc) / alto());
      let a = QUIETO;
      let b = JALADO;
      for (let i = 0; i < 18; i++) {
        const m = (a + b) / 2;
        if (cuanto(m) < meta) a = m;
        else b = m;
      }
      h = a;
    }
    pintar(ahora);
    requestAnimationFrame(cuadro);
  }

  function arrancar() {
    if (fina) medir(false);
    clearTimeout(reloj);
  }

  function abrir() {
    if (estado === 'abre' || estado === 'fin') return;
    clearTimeout(reloj);
    if (quieto || !x) {
      estado = 'fin';
      raiz.classList.add('se-va');
      setTimeout(terminar, 380);
      return;
    }
    if (fina) medir(false);
    hIni = h;
    tIni = performance.now();
    estado = 'abre';
  }

  function terminar() {
    estado = 'fin';
    clearTimeout(reloj);
    const conTeclado = raiz.contains(document.activeElement);
    demas.forEach((e) => (e.inert = false));
    html.classList.remove('con-papel');
    raiz.remove();
    try {
      sessionStorage.papel = '1';
    } catch {}
    if (conTeclado) document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true });
    removeEventListener('resize', alCambiar);
    removeEventListener('keydown', tecla);
    alAbrir();
  }

  const alCambiar = () => medir(estado === 'quieto');
  const tecla = (e: KeyboardEvent) => {
    if (['Enter', ' ', 'Escape', 'ArrowDown', 'PageDown', 'End'].includes(e.key)) {
      e.preventDefault();
      abrir();
    }
  };

  raiz.addEventListener('pointerdown', (e) => {
    if (estado === 'abre' || estado === 'fin' || e.button > 0) return;
    if (quieto || !x) return;
    raiz.setPointerCapture(e.pointerId);
    arrancar();
    y0 = e.clientY;
    movio = 0;
    dedo = 0;
    estado = 'jala';
  });
  raiz.addEventListener('pointermove', (e) => {
    if (estado !== 'jala') return;
    dedo = Math.max(0, e.clientY - y0);
    movio = Math.max(movio, Math.abs(e.clientY - y0));
    if (dedo > innerHeight * 0.45) abrir();
  });
  const suelta = () => {
    if (estado !== 'jala') return;
    if (movio < 8 || dedo > innerHeight * 0.15) return abrir();
    hIni = h;
    tIni = performance.now();
    estado = 'regresa';
    esperar();
  };
  raiz.addEventListener('pointerup', suelta);
  raiz.addEventListener('pointercancel', suelta);
  raiz.addEventListener('click', () => movio < 8 && abrir());
  raiz.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (e.deltaY > 0) abrir();
    },
    { passive: false },
  );
  boton.addEventListener('click', () => abrir());
  addEventListener('keydown', tecla);
  addEventListener('resize', alCambiar);

  // Si nadie lo toca, se abre solo.
  let reloj = 0;
  const esperar = () => {
    clearTimeout(reloj);
    reloj = window.setTimeout(() => (document.hidden ? document.addEventListener('visibilitychange', esperar, { once: true }) : abrir()), 6000);
  };
  esperar();

  if (quieto || !x) return;
  const listo = () => {
    if (estado === 'fin') return;
    medir(estado === 'quieto');
    raiz.classList.add('ya');
    requestAnimationFrame(cuadro);
  };
  foto.decode().then(listo, () => (foto.complete && foto.naturalWidth ? listo() : terminar()));
}
