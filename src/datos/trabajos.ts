// permiso: true = el dueño dijo que sí y sale · false = no sale · null = falta preguntar.
// Con «null» la página se ve en las pruebas, pero NO se publica: la revisión lo detiene.
export const trabajos: { nombre: string; tipo: string; foto: string; url: string; app?: boolean; permiso: boolean | null }[] = [
  { nombre: 'Lexis Business English', tipo: 'Escuela de inglés', foto: 'lexis-escuela', url: 'https://lexisbusinessenglish.com/', permiso: true },
  { nombre: 'Dr. José Pablo', tipo: 'Consultorio', foto: 'dr-jose-pablo', url: 'https://drjosepabloaguilar.com/', permiso: true },
  { nombre: 'Lexis Language Group', tipo: 'Idiomas', foto: 'lexis-language-group', url: 'https://lexislanguagegroup.com/', permiso: true },
  { nombre: 'Junexor', tipo: 'App para obras', foto: 'junexor-app', url: 'https://junexor.com/', app: true, permiso: true },
];
