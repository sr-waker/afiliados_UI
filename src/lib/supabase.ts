import { createClient } from '@supabase/supabase-js';

// Configuración de Supabase para el entorno de producción (Vercel)
// Usa variables de entorno si estan definidas, sino usa el dominio real de Supabase
function getSupabaseConfig(key: string, fallback: string): string {
  const value = process.env[key];
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : fallback;
}

// Dominio real del proyecto Supabase (usado como fallback si no hay variables de entorno)
const SUPABASE_PROJECT_URL = 'https://metdeabubziekmaooyzi.supabase.co';

const supabaseUrl = getSupabaseConfig('NEXT_PUBLIC_SUPABASE_URL', SUPABASE_PROJECT_URL);
const supabaseAnonKey = getSupabaseConfig('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'sb_publishable_7rhBkvvnYi-ZRh-JutNrMA_GN0PXuu6');

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Tipos de datos para usar en toda la app
export type DbAfiliado = {
  id: string;
  apellido_nombre: string;
  dni_nro: string | null;
  fecha_nacimiento: string | null;
  sexo: 'F' | 'M' | 'O' | null;
  estado_civil: string | null;
  telefono: string | null;
  tipo_ingreso: string | null;
  descripcion: string | null;
  calle: string | null;
  numero: string | null;
  piso: string | null;
  depto: string | null;
  entre_calles: string | null;
  localidad: string | null;
  partido: string | null;
  cp: string | null;
  provincia: string | null;
  razon_social: string | null;
  cuit_empresa: string | null;
  municipio: string | null;
  localidad_empresa: string | null;
  cp_empresa: string | null;
  partido_empresa: string | null;
  provincia_empresa: string | null;
  telefono_empresa: string | null;
  pad_apellido_nombre: string | null;
  pad_edad: number | null;
  pad_cuil: string | null;
  pad_fecha_nacimiento: string | null;
  estado: 'PROCESO' | 'COMPLETO' | 'RECHAZADO';
  created_at: string;
  actualizado: string;
  actualizado_por: string | null;
};

export type Usuario = {
  id: string;
  email: string | null;
  rol: 'admin' | 'operador' | 'observador';
  created_at: string;
};

// Tipos para las respuestas de la API
export type Afiliado = DbAfiliado;
