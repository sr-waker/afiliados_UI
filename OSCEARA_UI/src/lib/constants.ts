// Constantes del proyecto
// Estados, opciones y listados reutilizables

import type { Parentesco, Sexo, TipoDocumento } from './types';

export const ESTADOS_FICHAS = ['guardado', 'completo', 'enviado'] as const;
export type EstadoFicha = (typeof ESTADOS_FICHAS)[number];

export const TIPOS_DOCUMENTO: { value: TipoDocumento; label: string }[] = [
  { value: 'dni', label: 'DNI' },
  { value: 'cuit', label: 'CUIT' },
  { value: 'cuil', label: 'CUIL' },
  { value: 'pasaporte', label: 'Pasaporte' },
  { value: 'otro', label: 'Otro' },
];

export const SEXOS: { value: Sexo; label: string }[] = [
  { value: 'F', label: 'Femenino' },
  { value: 'M', label: 'Masculino' },
];

export const ESTADOS_CIVIL: string[] = [
  'Soltero/a',
  'Casado/a',
  'Divorciado/a',
  'Viudo/a',
  'Unión libre',
];

export const PARENTECES: { value: Parentesco; label: string }[] = [
  { value: 'cónyuge', label: 'Cónyuge' },
  { value: 'concubino/a', label: 'Concubino/a' },
  { value: 'hijo/a', label: 'Hijo/a' },
  { value: 'otro', label: 'Otro' },
];

export const PROVINCIAS_ARGENTINA = [
  'Ciudad Autónoma de Buenos Aires',
  'Buenos Aires',
  'Catamarca',
  'Chaco',
  'Chubut',
  'Córdoba',
  'Corrientes',
  'Entre Ríos',
  'Formosa',
  'Jujuy',
  'La Pampa',
  'La Rioja',
  'Mendoza',
  'Misiones',
  'Neuquén',
  'Río Negro',
  'Salta',
  'San Juan',
  'San Luis',
  'Santa Cruz',
  'Santa Fe',
  'Santiago del Estero',
  'Tierra del Fuego',
  'Tucumán',
];

export const MASCOTAS_POR_DEFECTO = [0, 1, 2, 3, 4, 5, 6];
