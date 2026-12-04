// Cuentas que comparten el papel que se abre y el que se cierra.
export type Punto = [number, number];

export const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const le = (a: number, b: number, t: number) => a + (b - a) * t;
export const tr = (t: number, a: number, b: number) => cl((t - a) / (b - a));
export const sm = (u: number) => u * u * (3 - 2 * u);
export const eo = (u: number) => 1 - (1 - u) ** 3;
export const ei = (u: number) => u ** 3;
export const eio = (u: number) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2);
export const re = (u: number) => 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;

/** Azar que siempre sale igual. */
export function ruido(semilla: number) {
  let s = semilla;
  const al = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const P = Float32Array.from({ length: 4096 }, al);
  return (x: number, f = 0) => {
    const xi = Math.floor(x);
    const u = x - xi;
    const a = P[(xi + f * 131) & 4095];
    return le(a, P[(xi + 1 + f * 131) & 4095], u * u * (3 - 2 * u)) * 2 - 1;
  };
}

export const ruta = (x: CanvasRenderingContext2D, p: Punto[], cierra = false) => {
  x.beginPath();
  p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
  if (cierra) x.closePath();
};

/** Tonos de un doblez, de la orilla de adentro a la de afuera. */
const tonos = [
  [0, 96, 44, 28, 0.7],
  [0.14, 122, 74, 52, 0.36],
  [0.4, 255, 246, 236, 0.05],
  [0.7, 255, 252, 246, 0.46],
  [0.92, 255, 248, 240, 0.12],
  [1, 150, 104, 80, 0.3],
];
export const tono = (q: number) => {
  let k = 0;
  while (k < tonos.length - 2 && q > tonos[k + 1][0]) k++;
  const a = tonos[k];
  const b = tonos[k + 1];
  const u = (q - a[0]) / (b[0] - a[0]);
  return `rgba(${[1, 2, 3].map((j) => Math.round(le(a[j], b[j], u)))},${le(a[4], b[4], u).toFixed(3)})`;
};

export interface Hoja {
  /** El papel, ya del tamaño de la pantalla. */
  cara: HTMLCanvasElement;
  /** Su reverso, claro. */
  reverso: HTMLCanvasElement;
}

/**
 * El papel y su reverso, en pixeles del lienzo. W y HP son el ancho y el alto en unidades del dibujo.
 * Se dibuja desde y = -60 y cubre todo, igual que la foto que se ve antes.
 */
export function hacerHoja(foto: HTMLImageElement, ancho: number, alto: number, W: number, HP: number): Hoja {
  const nuevo = () => {
    const c = document.createElement('canvas');
    c.width = ancho;
    c.height = alto;
    const x = c.getContext('2d')!;
    x.setTransform(ancho / W, 0, 0, alto / HP, 0, 0);
    return [c, x] as const;
  };
  const s = Math.max(W / 780, (HP + 60) / 1386);
  const pinta = (x: CanvasRenderingContext2D) => x.drawImage(foto, (W - 780 * s) / 2, -60, 780 * s, 1386 * s);

  const [cara, a] = nuevo();
  pinta(a);

  // El mismo papel, tres veces más claro (sin «filter», que Safari viejo no tiene).
  const [claro, b] = nuevo();
  pinta(b);
  b.globalCompositeOperation = 'lighter';
  pinta(b);
  pinta(b);
  b.globalAlpha = 0.25;
  pinta(b);

  const [reverso, c] = nuevo();
  c.fillStyle = '#EFE0D2';
  c.fillRect(0, 0, W, HP);
  c.globalAlpha = 0.34;
  c.globalCompositeOperation = 'luminosity';
  c.drawImage(claro, 0, 0, W, HP);
  c.globalAlpha = 0.5;
  c.globalCompositeOperation = 'soft-light';
  c.fillStyle = '#FFE9D2';
  c.fillRect(0, 0, W, HP);
  claro.width = claro.height = 0;
  return { cara, reverso };
}
