// Sin temporada: la página no necesita nada más.
import type { Sitio } from '../../guiones/tipos';

export const iniciarCapa = (_sitio: Sitio) => {};
/** El botón del pedido abre WhatsApp y deja la última pantalla detrás, por si falla. */
export const alMandar = (dialogo: HTMLDialogElement, _evento: Event, _sitio: Sitio) => {
  history.pushState({ cierre: 1 }, '');
  dialogo.showModal();
};
