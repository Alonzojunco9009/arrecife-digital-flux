// Google Analytics: se carga cuando la página ya se vio y el celular está libre, y sólo en el sitio real.
// Cuenta qué botón se usó. Nunca manda lo que la persona escribe, busca o pide.
import { PRUEBA } from '../ajustes';
import { empresa } from '../datos/empresa';

type Cola = { dataLayer?: unknown[] };
const ventana = window as unknown as Cola;
const activo = !PRUEBA && location.hostname === 'arrecifemkt.com.mx';

function gtag(..._a: unknown[]) {
  // Analytics sólo entiende «arguments».
  // eslint-disable-next-line prefer-rest-params
  (ventana.dataLayer ??= []).push(arguments);
}

export function medir(nombre: string, datos: Record<string, string> = {}) {
  if (activo) gtag('event', nombre, datos);
}

if (activo) {
  gtag('js', new Date());
  // La dirección va sin lo que sigue del «?»: ahí puede venir el pedido.
  gtag('config', empresa.analytics, { page_location: location.origin + location.pathname, anonymize_ip: true });
  let ya = false;
  const cargar = () => {
    if (ya) return;
    ya = true;
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${empresa.analytics}`;
    document.head.append(s);
  };
  const libre = () => ('requestIdleCallback' in window ? requestIdleCallback(cargar, { timeout: 4000 }) : setTimeout(cargar, 1200));
  const trasCarga = () => setTimeout(libre, 2500);
  if (document.readyState === 'complete') trasCarga();
  else addEventListener('load', trasCarga, { once: true });
}
