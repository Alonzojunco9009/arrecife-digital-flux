// Lo que la temporada agrega a la página: el papel, los colores de envoltura y el cierre.
import type { Sitio } from '../../guiones/tipos';
import { M } from '../../textos/mensajes';

const html = document.documentElement;
const apagada = () => html.classList.contains('sin-navidad');

export function iniciarCapa(sitio: Sitio) {
  const papel = document.getElementById('papel');
  if (papel && html.classList.contains('con-papel')) {
    import('./papel').then(
      ({ iniciarPapel }) => iniciarPapel(papel, { quieto: sitio.quieto, alAbrir: () => sitio.medir('abrir_papel') }),
      () => html.classList.remove('con-papel'), // si su programa no baja, el papel no se queda tapando la página
    );
  } else papel?.remove();

  colores(sitio);

  // Deja listas las fotos del cierre cuando el celular ya no está ocupado.
  const cierre = document.getElementById('cierre');
  if (cierre && !apagada()) {
    const prepara = () => {
      cierre.querySelectorAll('img').forEach((i) => (i.loading = 'eager'));
      import('./cierre');
    };
    addEventListener('load', () => setTimeout(prepara, 600), { once: true });
  }
}

function colores(sitio: Sitio) {
  const opciones = [...document.querySelectorAll<HTMLInputElement>('input[name="color"]')];
  const elige = (o: HTMLInputElement, guarda: boolean) => {
    o.checked = true;
    const nombre = document.querySelector('[data-nombre-color]');
    if (nombre) nombre.textContent = o.dataset.nombre ?? '';
    document.querySelectorAll('[data-punto]').forEach((p) => p.classList.toggle('on', p.getAttribute('data-punto') === o.value));
    if (!guarda) return;
    sitio.estado.color = o.value;
    sitio.guardar();
    sitio.medir('elegir_color', { color: o.value });
    sitio.refrescar();
  };
  opciones.forEach((o) => o.addEventListener('change', () => elige(o, true)));
  const antes = opciones.find((o) => o.value === sitio.estado.color);
  if (antes) elige(antes, false);

  // La foto se pasa de lado con el dedo.
  const galeria = document.querySelector<HTMLElement>('.gal');
  if (galeria && opciones.length) {
    let x0 = 0;
    let y0 = 0;
    galeria.addEventListener('pointerdown', (e) => ((x0 = e.clientX), (y0 = e.clientY)));
    galeria.addEventListener('pointerup', (e) => {
      const dx = e.clientX - x0;
      if (Math.abs(dx) < 34 || Math.abs(dx) < Math.abs(e.clientY - y0) * 1.4) return;
      const i = opciones.findIndex((o) => o.checked) + (dx < 0 ? 1 : -1);
      const o = opciones[(i + opciones.length) % opciones.length];
      elige(o, true);
    });
  }

  // En el pedido: la foto y el nombre del color elegido.
  const color = sitio.estado.color || 'guinda';
  const texto = document.querySelector('[data-color-pedido]');
  if (texto) texto.textContent = M.colores[color] ?? color;
  document.querySelectorAll('[data-foto-color]').forEach((f) => f.classList.toggle('on', f.getAttribute('data-foto-color') === color));
}

/** «Envolver con Arrecife»: se cierra el papel y sale el botón de WhatsApp. */
export function alMandar(dialogo: HTMLDialogElement, evento: Event, sitio: Sitio) {
  if (apagada()) return; // la temporada ya acabó: el enlace abre WhatsApp directo
  evento.preventDefault();
  history.pushState({ cierre: 1 }, '');
  import('./cierre').then(
    ({ envolver }) => envolver(dialogo, sitio.quieto),
    () => dialogo.open || dialogo.showModal(),
  );
}
