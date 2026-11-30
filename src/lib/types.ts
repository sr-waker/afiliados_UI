// Modelo de datos para OSCEARA_UI
// Registro de ingreso a obra social: titular + familiares de emergencia
// Flujo: 1) datos personales -> 2) salud -> 3) guardado PDF -> 4) envío

export type TipoDocumento = 'dni' | 'cuit' | 'cuil' | 'pasaporte' | 'otro';
export type Sexo = 'F' | 'M';
export type Parentesco = 'cónyuge' | 'concubino/a' | 'hijo/a' | 'otro';

// Dirección: se repite para real y local
export interface Domicilio {
  calle: string;
  numero: string;   // opcional
  piso: string;     // opcional
  dto: string;      // opcional
  entreCalles: string; // opcional
  localidad: string;
  cp: string;
  partido: string;
  provincia: string;
}

// Una persona que acompaña al titular y que puede ser llamada en emergencia
export interface Familiar {
  id: string;
  parentesco: Parentesco;
  apellidoNombre: string;
  edad: string;
  cuil: string;
  fechaNacimiento: string;
  telefono: string;
}

export interface RegistroTitular {
  // Identificación única
  fichaNumero: string;   // generado automáticamente
  expedienteNumero: string; // generado automáticamente
  fechaRegistro: string;

  // Datos personales
  apellidoNombre: string;
  fechaNacimiento: string;
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
  sexo: Sexo;
  nacionalidad: string;
  estadoCivil: string;

  // Contacto
  telefono1: string;
  telefono2: string;

  // Domicilios
  domicilioReal: Domicilio;
  domicilioLocal: Domicilio;

  // Ocupación
  lugarTrabajo: string;
  cuit: string;

  // Familiares de emergencia (0 a 6 filas, dinámicas)
  familiares: Familiar[];

  // Estado y validación
  estado: 'guardado' | 'completo' | 'enviado';
  camposFaltantes: string[];
  observaciones: string;

  // Front-end ephemeral (no persistir)
  temporal: {
    [key: string]: any;
  };
}

export interface RegistroSalud {
  [key: string]: boolean | string | 'guardado' | 'completo' | 'enviado' | string[] | undefined;

  id: string;
  fichaNumero: string; // referencia al titular
  fechaDeclaracion: string; // fecha actual del sistema

  // Condiciones pre-existentes (sí/no)
  sangre: boolean;
  neurologico: boolean;
  estomagoIntestino: boolean;
  vesicula: boolean;
  piloni: boolean;
  muscularHueso: boolean;
  artritis: boolean;
  congenita: boolean;
  piel: boolean;
  dolorPecho: boolean;
  cardiaco: boolean;
  hipertension: boolean;
  epoc: boolean;
  pulmones: boolean;
  narizOidos: boolean;
  vista: boolean;
  riñones: boolean;

  // Cirugías y tratamientos
  haTenidoCirugia: boolean;
  cirugiaProgramada: boolean;
  medicamento: boolean;
  tratamiento: boolean;

  // Ginecológico/obstétrico
  ginecoObstetrico: boolean;
  genitalMasculino: boolean;
  embarazo: string;

  // Otras condicionantes
  discapacidad: boolean;
  hepatitisTbcvih: boolean;
  trastornosAlimentarios: boolean;
  obesidadCelica: boolean;
  diabetes: boolean;
  colecterol: boolean;
  tiroides: boolean;
  adicciones: boolean;
  fumadoresEnGranada: string;
  internacionAnual: string;
  neonatologia: string;
  prematuro: string;
  pesoNacimiento: string;
  diasNeonatologia: string;
  actividadesRiesgo: string;

  // Controles recientes
  htaUltimoAnio: boolean;
  laboratoriosUltimoAnio: boolean;
  radiografiasUltimoAnio: boolean;
  descuentoFarmacia70: boolean;
  covid: boolean;
  sintomasCovid: string;

  // Observaciones y adjuntos
  observacionGeneral: string;
  fotoAdjunto?: string;
  firmaAdjunto?: string;

  // Estado
  estado: 'guardado' | 'completo' | 'enviado';
  camposFaltantes: string[];
}
