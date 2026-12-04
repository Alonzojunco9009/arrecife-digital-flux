// El buscador. Todo pasa en el celular: lo que se escribe no sale de aquí.
import { preguntas } from '../datos/preguntas';
import { productos } from '../datos/productos';
import { grupos } from '../datos/servicios';
import { deBusqueda, deServicio, enlace, mensajes } from '../datos/whatsapp';

interface Renglon {
  grupo: 'servicios' | 'tienda' | 'preguntas';
  titulo: string;
  debajo: string;
  busca: string;
  href: string;
  wa?: string;
  ventana?: string;
  foto?: string;
}
interface Opciones {
  /** Sólo en el inicio: abre la ventana de la tarjeta. */
  abrirVentana?: (clave: string) => boolean;
  medir: (nombre: string, datos?: Record<string, string>) => void;
}

const llano = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function buscador(d: HTMLDialogElement | null, { abrirVentana, medir }: Opciones) {
  const campo = d?.querySelector<HTMLInputElement>('[data-q]');
  if (!d || !campo) return;
  const lugar = d.querySelector<HTMLElement>('[data-resultados]')!;
  const aviso = d.querySelector<HTMLElement>('[data-aviso-busqueda]')!;
  const wa = d.querySelector<HTMLAnchorElement>('[data-wa-busqueda]')!;
  const texto = d.querySelector<HTMLElement>('[data-texto-busqueda]')!;
  const molde = d.querySelector<HTMLTemplateElement>('[data-molde-renglon]')!;
  const icono = { wa: d.querySelector<HTMLTemplateElement>('[data-icono-wa]')!, ir: d.querySelector<HTMLTemplateElement>('[data-icono-ir]')! };
  const rotulos = JSON.parse(d.dataset.rotulos ?? '{}') as Record<string, string>;
  const minis = JSON.parse(d.dataset.minis ?? '{}') as Record<string, string>;
  const general = { href: wa.href, texto: texto.textContent ?? '' };

  const todo: Renglon[] = [
    ...grupos.flatMap((g) =>
      g.servicios.map((s) => ({ grupo: 'servicios' as const, titulo: s.nombre, debajo: g.titulo, busca: s.palabras, href: enlace(deServicio(s.nombre)), wa: `servicio-${s.clave}`, foto: s.foto })),
    ),
    ...productos.map((p) => ({
      grupo: 'tienda' as const,
      titulo: p.nombre,
      debajo: p.tipo === 'incluido' ? rotulos.incluido : p.frase,
      busca: `${p.palabras} ${p.frase}`,
      href: p.pagina ?? (abrirVentana ? `#${p.clave}` : p.tipo === 'incluido' ? '/landing-page/' : enlace(mensajes[p.clave])),
      ventana: p.pagina ? undefined : p.clave,
      foto: p.foto,
      wa: p.pagina || abrirVentana || p.tipo === 'incluido' ? undefined : p.clave,
    })),
    ...preguntas.map((q) => ({ grupo: 'preguntas' as const, titulo: q.p, debajo: q.r, busca: '', href: `/#p-${q.clave}` })),
  ].map((r) => ({ ...r, busca: llano(`${r.titulo} ${r.debajo} ${r.busca}`) }));

  function pinta() {
    const q = campo!.value.trim().slice(0, 60);
    const palabras = llano(q).split(/\s+/).filter(Boolean);
    const hay = palabras.length ? todo.filter((r) => palabras.every((p) => r.busca.includes(p))) : todo.filter((r) => r.grupo !== 'preguntas');
    lugar.replaceChildren();
    for (const g of ['servicios', 'tienda', 'preguntas'] as const) {
      const de = hay.filter((r) => r.grupo === g);
      if (!de.length) continue;
      const h = document.createElement('h3');
      h.textContent = rotulos[g] ?? '';
      lugar.append(h);
      for (const r of de) {
        const a = molde.content.firstElementChild!.cloneNode(true) as HTMLAnchorElement;
        a.href = r.href;
        const mini = r.foto && minis[r.foto];
        if (mini) {
          const f = new Image(56, 56);
          f.alt = '';
          f.src = mini;
          a.prepend(f);
        } else a.classList.add('sin');
        const t = a.querySelector('.tx')!;
        const b = document.createElement('b');
        const s = document.createElement('span');
        b.textContent = r.titulo;
        s.textContent = r.debajo;
        t.append(b, s);
        a.append((r.wa ? icono.wa : icono.ir).content.cloneNode(true));
        if (r.wa) {
          a.target = '_blank';
          a.rel = 'noopener';
          a.dataset.wa = r.wa;
        } else if (r.ventana && abrirVentana) a.dataset.ventana = r.ventana;
        lugar.append(a);
      }
    }
    aviso.textContent = palabras.length ? (hay.length === 1 ? '1 resultado' : `${hay.length} resultados`) : '';
    wa.href = q ? enlace(deBusqueda(q)) : general.href;
    texto.textContent = q ? `${rotulos.preguntar} «${q}»` : general.texto;
  }

  let reloj = 0;
  campo.addEventListener('input', () => {
    clearTimeout(reloj);
    reloj = window.setTimeout(pinta, 90);
  });
  campo.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      campo.blur();
    }
  });
  d.addEventListener('click', (e) => (e.target as Element).closest('.rr') && medir('usar_buscador'));
  new MutationObserver(() => d.open && pinta()).observe(d, { attributes: true, attributeFilter: ['open'] });
}
