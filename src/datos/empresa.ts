export const empresa = {
  nombre: 'Arrecife Marketing Group',
  alterno: 'Arrecife MKT',
  telefono: '55 5100 1884',
  telefonoLargo: '+52 55 5100 1884',
  correo: 'zjunco@arrecifemkt.com.mx',
  instagram: 'https://www.instagram.com/arrecife_mkt',
  linkedin: 'https://www.linkedin.com/company/71183468/',
  analytics: 'G-TLDWXR5QEQ',
  /**
   * Los dos datos del aviso de privacidad. Con uno vacío, el aviso sale con
   * noindex y la publicación se detiene (scripts/verificar.mjs).
   */
  legal: { nombre: 'Arrecife Marketing Group', domicilio: 'Moguer 43, Cerro de la Estrella, Iztapalapa, Ciudad de México' },
};

export const AVISO_LISTO = Boolean(empresa.legal.nombre && empresa.legal.domicilio);

/** El nombre legal es el mismo que el comercial: el aviso no lo repite. */
export const MISMO_NOMBRE = empresa.legal.nombre.trim().toLowerCase() === empresa.nombre.toLowerCase();
