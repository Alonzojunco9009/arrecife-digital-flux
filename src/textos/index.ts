import { textos as deLaCapa } from '@capa/textos';
import { base, type Textos } from './base';

const esObjeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

function juntar(a: Record<string, unknown>, b: Record<string, unknown>): Record<string, unknown> {
  const r = { ...a };
  for (const [k, v] of Object.entries(b)) r[k] = esObjeto(v) && esObjeto(a[k]) ? juntar(a[k], v) : v;
  return r;
}

/** Los textos de hoy: los definitivos con los de la temporada encima. */
export const T = juntar(base, deLaCapa) as Textos;
