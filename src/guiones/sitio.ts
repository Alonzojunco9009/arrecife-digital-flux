// Todo lo que se mueve en la página. Sin esto la página se lee y se puede escribir por WhatsApp igual.
import { alMandar, iniciarCapa } from '@capa/guiones';
import { dePedido, enlace } from '../datos/whatsapp';
import { M } from '../textos/mensajes';
import { buscador } from './buscador';
import { medir } from './medir';
import type { Estado, Sitio } from './tipos';

const html = document.documentElement;
const $ = <T extends HTMLElement>(s: string, en: ParentNode = document) => en.querySelector<T>(s);
const $$ = <T extends HTMLElement>(s: string, en: ParentNode = document) => [...en.querySelectorAll<T>(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const enInicio = html.dataset.pagina === 'inicio';

/* ───────── lo que la persona eligió ───────── */
const CLAVE = 'arrecife';
/** Los que se pueden pedir además de la landing: salen en «También me gustó». */
const COTIZABLES: Record<string, string> = { 'sitio-web': 'Sitio web', 'e-commerce': 'E-commerce' };
const COLORES = Object.keys(M.colores);

const estado: Estado = { v: 1, bolsa: false, color: '', corazones: [] };
try {
  const g = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
  if (g.v === 1) {
    estado.bolsa = g.bolsa === true;
    if (COLORES.includes(g.color)) estado.color = g.color;
    if (Array.isArray(g.corazones)) estado.corazones = g.corazones.filter((c: unknown) => typeof c === 'string' && /^[a-z-]{3,30}$/.test(c as string));
  }
} catch {}
// Si el navegador no deja guardar, el pedido viaja en la dirección.
const dir = new URLSearchParams(location.search);
if (COLORES.includes(dir.get('color') ?? '')) estado.color = dir.get('color')!;
if (dir.has('gusto')) estado.corazones = [...new Set([...estado.corazones, ...dir.get('gusto')!.split(',').filter((c) => c in COTIZABLES)])];

const guardar = () => {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(estado));
    return true;
  } catch {
    return false;
  }
};

const gustos = () => Object.keys(COTIZABLES).filter((c) => estado.corazones.includes(c)).map((c) => COTIZABLES[c]);
/** «cafe» → «café», para el mensaje. */
const conAcento = (c: string) => M.colores[c] ?? c;

function refrescar() {
  const hay = estado.bolsa || html.dataset.pagina === 'pedido';
  $$('[data-cuenta-bolsa]').forEach((b) => (b.hidden = !hay));
  $$('[data-bolsa]').forEach((b) => b.setAttribute('aria-label', hay ? 'Bolsa, 1 pedido' : 'Bolsa, vacía'));
  $$('[data-corazon]').forEach((c) => c.setAttribute('aria-pressed', String(estado.corazones.includes(c.dataset.corazon!))));
  const wa = enlace(dePedido({ color: conAcento(estado.color), gustos: gustos() }));
  $$<HTMLAnchorElement>('[data-pedido]').forEach((a) => (a.href = wa));
  const lista = gustos();
  $$('[data-gusto]').forEach((g) => {
    g.hidden = !lista.length;
    $('[data-gusto-lista]', g)!.textContent = lista.join(', ');
  });
  // Sin permiso para guardar, el botón lleva lo elegido en la dirección.
  if (!puedeGuardar) {
    const extra = [estado.color && `color=${estado.color}`, estado.corazones.length && `gusto=${estado.corazones.filter((c) => c in COTIZABLES).join(',')}`].filter(Boolean).join('&');
    $$<HTMLAnchorElement>('[data-agregar]').forEach((a) => (a.href = `/pedido/${extra ? `?${extra}` : ''}`));
  }
}
const puedeGuardar = guardar();

const sitio: Sitio = { estado, guardar, medir, refrescar, quieto };
refrescar();
iniciarCapa(sitio);

/* ───────── ventanas ───────── */
const dialogo = (id: string) => document.getElementById(id) as HTMLDialogElement | null;
const abre = (id: string) => {
  const d = dialogo(id);
  if (d && !d.open) {
    d.showModal();
    d.scrollTop = 0;
  }
  return d;
};
const cierraTodo = () => $$<HTMLDialogElement>('dialog[open]').forEach((d) => d.close());

$$<HTMLDialogElement>('dialog').forEach((d) => {
  // tocar afuera la cierra
  d.addEventListener('click', (e) => {
    if (e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) d.close();
  });
  d.addEventListener('close', () => {
    if (d.id === 'cierre' && history.state?.cierre) history.back();
  });
});
addEventListener('popstate', () => {
  const c = dialogo('cierre');
  if (c?.open && !history.state?.cierre) c.close();
  if (enInicio) panelDeLaDireccion();
});

/* ───────── pestañas de la tienda ───────── */
const tabs = $$<HTMLAnchorElement>('[data-tabs] [data-panel]');
function elegirPanel(clave: string) {
  if (!tabs.length) return;
  tabs.forEach((t) => {
    const on = t.dataset.panel === clave;
    t.classList.toggle('on', on);
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
  });
  $$('.panel').forEach((p) => p.classList.toggle('on', p.dataset.de === clave));
  const c = $('[data-cuenta]');
  if (c) c.textContent = (c.dataset.cuentas ?? '').split('|')[clave === 'servicios' ? 1 : 0] ?? '';
  html.classList.remove('ver-servicios');
}
const panelDeLaDireccion = () => elegirPanel(new URLSearchParams(location.search).get('ver') === 'servicios' ? 'servicios' : 'tienda');
const direccion = (clave: string) => {
  const p = new URLSearchParams(location.search);
  p.delete('papel');
  if (clave === 'servicios') p.set('ver', 'servicios');
  else p.delete('ver');
  const q = p.toString();
  return `/${q ? `?${q}` : ''}#tienda`;
};
if (tabs.length) {
  panelDeLaDireccion();
  tabs.forEach((t, i) => {
    t.addEventListener('click', (e) => {
      e.preventDefault();
      elegirPanel(t.dataset.panel!);
      history.replaceState(history.state, '', direccion(t.dataset.panel!));
    });
    t.addEventListener('keydown', (e) => {
      const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (paso) {
        e.preventDefault();
        const otra = tabs[(i + paso + tabs.length) % tabs.length];
        otra.click();
        otra.focus();
      } else if (e.key === ' ') {
        e.preventDefault();
        t.click();
      }
    });
  });
}

/** Baja hasta un lugar de la página y deja el foco ahí. */
function irA(id: string) {
  const e = document.getElementById(id);
  if (!e) return;
  if (e instanceof HTMLDetailsElement) e.open = true;
  e.scrollIntoView({ behavior: quieto ? 'instant' : 'smooth', block: 'start' });
}

/* ───────── un solo oído para todos los toques ───────── */
document.addEventListener('click', (ev) => {
  const de = ev.target as Element;
  const cerca = <T extends HTMLElement>(s: string) => de.closest<T>(s);
  const conTecla = ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button > 0;

  const corazon = cerca('[data-corazon]');
  if (corazon) {
    const c = corazon.dataset.corazon!;
    estado.corazones = estado.corazones.includes(c) ? estado.corazones.filter((x) => x !== c) : [...estado.corazones, c];
    guardar();
    refrescar();
    return;
  }

  const cierra = cerca('[data-cierra]');
  if (cierra) return cierra.closest('dialog')?.close();

  const copiar = cerca<HTMLButtonElement>('[data-copiar]');
  if (copiar) return void copiarPedido(copiar);

  // Las tarjetas abren su ventana: ahí se cuenta el botón de WhatsApp, no aquí.
  const wa = cerca<HTMLAnchorElement>('[data-wa]');
  if (wa && (conTecla || !wa.dataset.ventana)) medir(wa.matches('[data-mandar]') ? 'mandar_pedido' : 'escribir_whatsapp', { origen: wa.dataset.wa! });
  const suceso = cerca('[data-evento]');
  if (suceso) medir(suceso.dataset.evento!);

  if (conTecla) return;

  const manda = cerca('[data-mandar]');
  if (manda) {
    const d = dialogo('cierre');
    if (d) alMandar(d, ev, sitio);
    return;
  }

  const abreA = cerca('[data-abre]');
  if (abreA) {
    ev.preventDefault();
    const d = abre(abreA.dataset.abre!);
    if (d?.id === 'buscar') $('input', d)?.focus();
    return;
  }

  const bolsa = cerca('[data-bolsa]');
  if (bolsa && !estado.bolsa && html.dataset.pagina !== 'pedido') {
    ev.preventDefault();
    abre('bolsa-vacia');
    return;
  }

  const agrega = cerca('[data-agregar]');
  if (agrega) {
    estado.bolsa = true;
    if (!estado.color) estado.color = document.querySelector<HTMLInputElement>('input[name="color"]:checked')?.value ?? '';
    guardar();
    refrescar();
    medir('agregar_bolsa');
    return;
  }

  const ventana = cerca('[data-ventana]');
  if (ventana && abrirVentana(ventana.dataset.ventana!)) {
    ev.preventDefault();
    return;
  }

  // Enlaces a una parte de esta misma página: se abre la pestaña y se baja sin recargar.
  const a = cerca<HTMLAnchorElement>('a[href]');
  if (!a || a.target === '_blank') return;
  const u = new URL(a.href);
  if (u.origin !== location.origin || u.pathname !== location.pathname || !u.hash) return;
  const panel = a.dataset.tab;
  if (panel && enInicio) elegirPanel(panel);
  if (!document.getElementById(u.hash.slice(1))) return;
  ev.preventDefault();
  cierraTodo();
  history.pushState(null, '', panel ? direccion(panel) : u.pathname + location.search + u.hash);
  irA(u.hash.slice(1));
});

addEventListener('hashchange', () => irA(location.hash.slice(1)));
if (location.hash.startsWith('#p-')) irA(location.hash.slice(1));

/* ───────── la ventana de cada tarjeta ───────── */
function abrirVentana(clave: string) {
  const t = $(`[data-producto="${CSS.escape(clave)}"]`);
  const d = dialogo('ventana');
  if (!t || !d) return false;
  const foto = $('picture', t)?.cloneNode(true) as HTMLElement | undefined;
  $('[data-v-foto]', d)!.replaceChildren(...(foto ? [foto] : []));
  foto?.querySelectorAll('img,source').forEach((i) => i.setAttribute('sizes', '(min-width: 560px) 500px, 92vw'));
  $('[data-v-titulo]', d)!.textContent = $('h3', t)!.textContent;
  $('[data-v-frase]', d)!.textContent = $('p', t)!.textContent;
  $('[data-v-etiqueta]', d)!.textContent = $('.tag', t)!.textContent;
  const wa = $<HTMLAnchorElement>('[data-v-wa]', d)!;
  wa.href = t.dataset.mensaje!;
  wa.dataset.wa = t.dataset.origen!;
  const incluido = t.dataset.tipo === 'incluido';
  $('[data-v-landing]', d)!.hidden = !incluido;
  wa.classList.toggle('lo', incluido);
  cierraTodo();
  abre('ventana');
  medir('ver_producto', { producto: clave });
  return true;
}

/* ───────── buscador ───────── */
buscador(dialogo('buscar'), { abrirVentana: enInicio ? abrirVentana : undefined, medir });

/* ───────── copiar el pedido ───────── */
async function copiarPedido(boton: HTMLButtonElement) {
  const texto = dePedido({ color: conAcento(estado.color), gustos: gustos() });
  const letrero = $('span', boton)!;
  const antes = letrero.dataset.antes ?? (letrero.dataset.antes = letrero.textContent ?? '');
  let ok = false;
  try {
    await navigator.clipboard.writeText(texto);
    ok = true;
  } catch {
    // Sin permiso para copiar: se enseña el texto ya seleccionado.
    let caja = boton.parentElement!.querySelector<HTMLTextAreaElement>('.caja-copia');
    if (!caja) {
      caja = document.createElement('textarea');
      caja.className = 'caja-copia';
      caja.readOnly = true;
      caja.rows = 7;
      caja.setAttribute('aria-label', 'Tu pedido');
      boton.after(caja);
    }
    caja.value = texto;
    caja.focus();
    caja.select();
    try {
      ok = document.execCommand('copy');
    } catch {}
  }
  const aviso = ok ? 'Copiado' : 'Mantén apretado para copiar';
  letrero.textContent = aviso;
  const vivo = $('[data-aviso-copia]');
  if (vivo) vivo.textContent = aviso;
  setTimeout(() => {
    letrero.textContent = antes;
    if (vivo) vivo.textContent = '';
  }, 2600);
}

/* ───────── lo que se ve al bajar ───────── */
const flota = $('[data-flota]');
const portada = $('[data-portada]');
const pie = $('[data-pie]');
let verPortada = Boolean(portada);
let verPie = false;
const ponFlota = () => flota?.classList.toggle('se-ve', !verPie && (portada ? !verPortada : scrollY > 160));
if ('IntersectionObserver' in window) {
  const ojo = new IntersectionObserver(
    (hay) => {
      hay.forEach((h) => (h.target === pie ? (verPie = h.isIntersecting) : (verPortada = h.isIntersecting)));
      ponFlota();
    },
    { rootMargin: '-52px 0px 0px 0px' },
  );
  [portada, pie].forEach((e) => e && ojo.observe(e));
}
let pide = false;
const alBajar = () => {
  if (pide) return;
  pide = true;
  requestAnimationFrame(() => {
    pide = false;
    html.classList.toggle('pegada', scrollY > 28);
    if (!portada) ponFlota();
  });
};
addEventListener('scroll', alBajar, { passive: true });
alBajar();

// Para quien imprime o guarda la página.
addEventListener('beforeprint', () => $$<HTMLDetailsElement>('details').forEach((d) => (d.open = true)));
if (html.dataset.pagina === 'pedido') medir('ver_pedido');
