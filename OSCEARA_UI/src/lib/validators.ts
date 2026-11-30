// Validación del formulario de datos personales
// Retorna la lista de campos que faltan por completar.
// El usuario puede guardar incompleto y avisar con mensajes en naranja.

import type { TipoDocumento, RegistroTitular } from './types';

const CAMPOS_OBLIGATORIOS_PERSONALES = [
  { label: 'Apellido y nombre', key: 'apellidoNombre' },
  { label: 'Fecha de nacimiento', key: 'fechaNacimiento' },
  { label: 'Tipo de documento', key: 'tipoDocumento' },
  { label: 'Número de documento', key: 'numeroDocumento' },
  { label: 'Teléfono 1', key: 'telefono1' },
];

const CAMPOS_OBLIGATORIOS_DOMICILIO = [
  { label: 'Calle (domicilio real)', key: 'domicilioReal.calle' },
  { label: 'Código postal (domicilio real)', key: 'domicilioReal.cp' },
  { label: 'Localidad (domicilio real)', key: 'domicilioReal.localidad' },
  { label: 'Provincia (domicilio real)', key: 'domicilioReal.provincia' },
  { label: 'Calle (domicilio local)', key: 'domicilioLocal.calle' },
  { label: 'Código postal (domicilio local)', key: 'domicilioLocal.cp' },
  { label: 'Localidad (domicilio local)', key: 'domicilioLocal.localidad' },
  { label: 'Provincia (domicilio local)', key: 'domicilioLocal.provincia' },
];

const CAMPOS_OBLIGATORIOS_FAMILIARES = [
  { label: 'Apellido y nombre', key: 'apellidoNombre' },
  { label: 'Teléfono', key: 'telefono' },
];

export function validarTitular(registro: Partial<RegistroTitular>): string[] {
  const faltantes: string[] = [];

  for (const campo of CAMPOS_OBLIGATORIOS_PERSONALES) {
    const valor = obtenerValor(registro, campo.key);
    if (valor === undefined || valor === null || String(valor).trim() === '') {
      faltantes.push(campo.label);
    }
  }

  for (const campo of CAMPOS_OBLIGATORIOS_DOMICILIO) {
    const valor = obtenerValor(registro, campo.key);
    if (valor === undefined || valor === null || String(valor).trim() === '') {
      faltantes.push(campo.label);
    }
  }

  // Familiares con información relevante (nombres o teléfono)
  if (
    registro.familiares &&
    Array.isArray(registro.familiares) &&
    registro.familiares.length > 0
  ) {
    const conInfo = registro.familiares.filter(
      (f): f is RegistroTitular['familiares'][number] =>
        f.apellidoNombre.trim() !== '' || f.telefono.trim() !== ''
    );
    if (conInfo.length > 0) {
      for (const familiar of conInfo) {
        for (const campo of CAMPOS_OBLIGATORIOS_FAMILIARES) {
          const valor = obtenerValor(familiar, campo.key);
          if (valor === undefined || valor === null || String(valor).trim() === '') {
            faltantes.push(`Familiar: ${campo.label}`);
          }
        }
      }
    }
  }

  return faltantes;
}

function obtenerValor<T extends object>(
  registro: T,
  clave: string
): unknown {
  const partes = clave.split('.');
  let valor: unknown = registro;
  for (const parte of partes) {
    if (valor == null || typeof valor !== 'object') return undefined;
    valor = (valor as Record<string, unknown>)[parte];
  }
  return valor;
}

export function esDocumentoValido(tipo: TipoDocumento, numero: string): boolean {
  const soloDigitos = numero.replace(/\D/g, '');
  if (soloDigitos.length < 5) return false;
  if (tipo === 'dni') return soloDigitos.length >= 6;
  if (tipo === 'cuit' || tipo === 'cuil') return soloDigitos.length === 11;
  if (tipo === 'pasaporte') return soloDigitos.length >= 6;
  return true;
}
