// Precio regular de la landing page. El precio de temporada vive en su capa.
export const PRECIO_LISTA = 15000;
const IVA = 0.16;

export const cuenta = (precio: number) => ({ subtotal: precio, iva: precio * IVA, total: precio * (1 + IVA) });

/** 12500 → $12,500 · con centavos → $12,500.00 */
export const pesos = (n: number, centavos = false) =>
  '$' + n.toFixed(centavos ? 2 : 0).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
