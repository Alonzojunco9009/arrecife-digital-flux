// Los estilos se escriben en los px del dibujo (390 de ancho). Al construir se vuelven rem,
// para que todo crezca junto con la letra que cada quien elige en su celular.
// · 1 y 2 px se quedan (rayas) · PX en mayúsculas no se toca · ninguna letra baja de 12 px.
const numero = (n) => String(+n.toFixed(5)).replace(/^(-?)0\./, '$1.');

export const cssRem = () => ({
  postcssPlugin: 'arrecife-rem',
  Declaration(d) {
    if (d.parent?.type === 'atrule' && d.parent.name === 'font-face') return;
    if (!/\dpx/.test(d.value) || /url\(/.test(d.value)) return;
    if (d[cssRem.hecho] === d.value) return;
    if (d.prop === 'font-size' && /^[\d.]+px$/.test(d.value)) {
      const n = parseFloat(d.value);
      d.value = n < 13.1 ? `max(12PX, ${numero(n / 16)}rem)` : `${numero(n / 16)}rem`;
    } else {
      d.value = d.value.replace(/(-?\d*\.?\d+)px\b/g, (todo, n) => (Math.abs(+n) <= 2 ? todo : `${numero(+n / 16)}rem`));
    }
    d[cssRem.hecho] = d.value;
  },
});
cssRem.hecho = Symbol('hecho');
cssRem.postcss = true;
