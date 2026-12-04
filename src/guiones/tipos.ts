/** Lo que la persona eligió. Vive sólo en su celular; nunca se manda a ningún servidor. */
export interface Estado {
  v: 1;
  bolsa: boolean;
  color: string;
  corazones: string[];
}

/** Lo que la capa de temporada puede usar de la página. */
export interface Sitio {
  estado: Estado;
  /** false si el navegador no deja guardar. */
  guardar(): boolean;
  medir(nombre: string, datos?: Record<string, string>): void;
  refrescar(): void;
  quieto: boolean;
}
