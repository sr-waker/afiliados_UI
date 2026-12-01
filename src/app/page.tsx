'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { generarFichaNumero, generarExpedienteNumero } from '@/lib/ids';
import { validarTitular, esDocumentoValido } from '@/lib/validators';
import { supabase } from '@/lib/supabase';
import type {
  Familiar,
  Parentesco,
  Sexo,
  TipoDocumento,
} from '@/lib/types';

// Listados que se usan en el formulario
const TIPOS_DOCUMENTO: { value: TipoDocumento; label: string }[] = [
  { value: 'dni', label: 'DNI' },
  { value: 'cuit', label: 'CUIT' },
  { value: 'cuil', label: 'CUIL' },
  { value: 'pasaporte', label: 'Pasaporte' },
  { value: 'otro', label: 'Otro' },
];

const SEXOS: { value: Sexo; label: string }[] = [
  { value: 'F', label: 'Femenino' },
  { value: 'M', label: 'Masculino' },
];

const ESTADOS_CIVIL = [
  'Soltero/a',
  'Casado/a',
  'Divorciado/a',
  'Viudo/a',
  'Unión libre',
];

const PROVINCIAS_ARGENTINA = [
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

const PARENTECES: { value: Parentesco; label: string }[] = [
  { value: 'cónyuge', label: 'Cónyuge' },
  { value: 'concubino/a', label: 'Concubino/a' },
  { value: 'hijo/a', label: 'Hijo/a' },
  { value: 'otro', label: 'Otro' },
];

export default function CapturaDatosPersonales() {
  const [apellidoNombre, setApellidoNombre] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
  const [tipoDocumento, setTipoDocumento] = useState<TipoDocumento>('dni');
  const [numeroDocumento, setNumeroDocumento] = useState('');
  const [sexo, setSexo] = useState<Sexo>('F');
  const [nacionalidad, setNacionalidad] = useState('');
  const [estadoCivil, setEstadoCivil] = useState('Soltero/a');
  const [telefono1, setTelefono1] = useState('');
  const [telefono2, setTelefono2] = useState('');
  const [lugarTrabajo, setLugarTrabajo] = useState('');
  const [cuit, setCuit] = useState('');
  const [observaciones, setObservaciones] = useState('');

  // Domicilios
  const [domRealCalle, setDomRealCalle] = useState('');
  const [domRealNumero, setDomRealNumero] = useState('');
  const [domRealPiso, setDomRealPiso] = useState('');
  const [domRealDto, setDomRealDto] = useState('');
  const [domRealEntre, setDomRealEntre] = useState('');
  const [domRealLocalidad, setDomRealLocalidad] = useState('');
  const [domRealCp, setDomRealCp] = useState('');
  const [domRealPartido, setDomRealPartido] = useState('');
  const [domRealProvincia, setDomRealProvincia] = useState('');

  const [domLocalCalle, setDomLocalCalle] = useState('');
  const [domLocalNumero, setDomLocalNumero] = useState('');
  const [domLocalPiso, setDomLocalPiso] = useState('');
  const [domLocalDto, setDomLocalDto] = useState('');
  const [domLocalEntre, setDomLocalEntre] = useState('');
  const [domLocalLocalidad, setDomLocalLocalidad] = useState('');
  const [domLocalCp, setDomLocalCp] = useState('');
  const [domLocalPartido, setDomLocalPartido] = useState('');
  const [domLocalProvincia, setDomLocalProvincia] = useState('');

  // Familiares
  const [familiares, setFamiliares] = useState<Familiar[]>([]);

  useEffect(() => {
    const tmp: Familiar[] = [
      { id: crypto.randomUUID(), parentesco: 'cónyuge', apellidoNombre: '', edad: '', cuil: '', fechaNacimiento: '', telefono: '' },
      { id: crypto.randomUUID(), parentesco: 'hijo/a', apellidoNombre: '', edad: '', cuil: '', fechaNacimiento: '', telefono: '' },
    ];
    setFamiliares(tmp);
  }, []);

  const [mensajes, setMensajes] = useState<{ type: 'error' | 'warning' | 'info'; text: string }[]>([]);
  const [guardando, setGuardando] = useState(false);
  const [afiliados, setAfiliados] = useState<any[]>([]);
  const [fichaNumero, setFichaNumero] = useState<string | null>(null);
  const [expedienteNumero, setExpedienteNumero] = useState<string | null>(null);
  const [fechaRegistro, setFechaRegistro] = useState<string | null>(null);

  // Carga la lista de afiliados registrados (se usan en la sección de resumen / historial)
  const cargarAfiliados = async () => {
    try {
      const { data, error } = await supabase
        .from('afiliados')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) {
        console.error('Error al cargar afiliados:', error);
        return;
      }
      setAfiliados(data || []);
      if (data && data.length > 0) {
        const ultimo = data[0];
        setFichaNumero(ultimo.numero_ficha ?? null);
        setExpedienteNumero(ultimo.expediente_nro ?? null);
        setFechaRegistro(ultimo.created_at ? new Date(ultimo.created_at).toLocaleDateString('es-AR') : null);
      }
    } catch (err) {
      console.error('Error inesperado al cargar afiliados:', err);
    }
  };

  useEffect(() => {
    cargarAfiliados();
  }, []);

  // Indicador de que el cliente (navegador) ya está listo para
  // calcular fechas y números. El servidor no puede usar `new Date()`
  // durante el prerender de Next.js sin lanzar un error.
  const [clientReady, setClientReady] = useState(false);

  useEffect(() => {
    setClientReady(true);
    // Generar ficha y expediente una vez, al montar el cliente.
    setFichaNumero(generarFichaNumero());
    setExpedienteNumero(generarExpedienteNumero());
    setFechaRegistro(new Date().toISOString().slice(0, 10));
  }, []);

  // Control de filas de familiares
  const agregarFamiliar = () => {
    setFamiliares((prev) => [
      ...prev,
      { id: crypto.randomUUID(), parentesco: 'hijo/a', apellidoNombre: '', edad: '', cuil: '', fechaNacimiento: '', telefono: '' },
    ]);
  };

  const quitarFamiliar = (id: string) => {
    setFamiliares((prev) => prev.filter((f) => f.id !== id));
  };

  const cambiarParentesco = (id: string, parentesco: Parentesco) => {
    setFamiliares((prev) =>
      prev.map((f) => (f.id === id ? { ...f, parentesco } : f))
    );
  };

  const actualizarFamiliar = (id: string, campo: keyof Familiar, valor: string) => {
    setFamiliares((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [campo]: valor } : f))
    );
  };

  // Validación al intentar guardar
  const validarYMostrar = (): boolean => {
    const faltantes = validarTitular({
      apellidoNombre,
      fechaNacimiento,
      tipoDocumento,
      numeroDocumento,
      telefono1,
      domicilioReal: {
        calle: domRealCalle,
        numero: domRealNumero,
        piso: domRealPiso,
        dto: domRealDto,
        entreCalles: domRealEntre,
        localidad: domRealLocalidad,
        cp: domRealCp,
        partido: domRealPartido,
        provincia: domRealProvincia,
      },
      domicilioLocal: {
        calle: domLocalCalle,
        numero: domLocalNumero,
        piso: domLocalPiso,
        dto: domLocalDto,
        entreCalles: domLocalEntre,
        localidad: domLocalLocalidad,
        cp: domLocalCp,
        partido: domLocalPartido,
        provincia: domLocalProvincia,
      },
      familiares,
    });

    setMensajes([]);
    if (faltantes.length > 0) {
      setMensajes([
        {
          type: 'warning',
          text: `Complete los campos que faltan (en naranja): ${faltantes.join(', ')}.`,
        },
      ]);
      return false;
    }

    // Validación de documento
    if (!esDocumentoValido(tipoDocumento, numeroDocumento)) {
      setMensajes([
        {
          type: 'error',
          text: 'El número de documento no tiene el formato esperado para el tipo seleccionado.',
        },
      ]);
      return false;
    }

    return true;
  };

  // Guardado de la ficha en Supabase (antes Firebase)
  const manejarGuardar = async () => {
    if (!validarYMostrar()) return;

    setGuardando(true);
    setMensajes([]);
    try {
      const payload = {
        apellido_nombre: apellidoNombre.trim(),
        dni_nro: numeroDocumento.trim(),
        dni: numeroDocumento.trim(),
        tipo_documento: tipoDocumento || 'dni',
        nacionalidad: nacionalidad.trim() || 'Argentina',
        fecha_nacimiento: fechaNacimiento || null,
        sexo: sexo,
        estado_civil: estadoCivil || null,
        telefono: telefono1.trim() || null,
        cuit: cuit.trim() || '00-00000000-0',
        cuit_empresa: cuit.trim() || '00-00000000-0',
        lugar_trabajo: lugarTrabajo.trim() || 'No especificado',
        razon_social: lugarTrabajo.trim() || null,
        datos_completos: { apellidoNombre, fechaNacimiento, tipoDocumento, numeroDocumento, telefono1, cuit: cuit.trim() || "00-00000000-0", lugarTrabajo: lugarTrabajo.trim() || "No especificado", observaciones: observaciones.trim() || null },
        observaciones: observaciones.trim() || null,
        calle: domRealCalle.trim(),
        numero: domRealNumero.trim() || null,
        piso: domRealPiso.trim() || null,
        depto: domRealDto.trim() || null,
        entre_calles: domRealEntre.trim() || null,
        localidad: domRealLocalidad.trim() || null,
        partido: domRealPartido.trim(),
        provincia: domRealProvincia,
        cp: domRealCp.trim(),
        municipio: '', // no se captura
        localidad_empresa: '', // no se captura
        cp_empresa: '', // no se captura
        partido_empresa: '', // no se captura
        provincia_empresa: '', // no se captura
        telefono_empresa: '', // no se captura
        pad_apellido_nombre: familiares.find(f => f.apellidoNombre.trim())?.apellidoNombre || null,
        pad_edad: familiares.find(f => f.apellidoNombre.trim())?.edad ? Number(familiares.find(f => f.apellidoNombre.trim())?.edad) : null,
        pad_cuil: familiares.find(f => f.apellidoNombre.trim())?.cuil || null,
        pad_fecha_nacimiento: familiares.find(f => f.apellidoNombre.trim())?.fechaNacimiento || null,
        estado: 'PROCESO',
        created_at: new Date().toISOString(),
        actualizado: new Date().toISOString(),
        actualizado_por: null,
      };

      const { data, error } = await supabase
        .from('afiliados')
        .insert([payload])
        .select('id, numero_ficha, nombre, dni, estado')
        .single();

      if (error) {
        console.error('Error Supabase:', error);
        setMensajes([
          {
            type: 'error',
            text: `Error al guardar en Supabase: ${error.message}`,
          },
        ]);
        return;
      }

      const nroFicha = data?.numero_ficha ?? null;
      setMensajes([
        {
          type: 'info',
          text: `Ficha guardada en la base de datos${nroFicha ? ` · N.º de ficha asignado: #${nroFicha}` : ''}.`,
        },
      ]);

      await cargarAfiliados();
    } catch (err) {
      setMensajes([
        {
          type: 'error',
          text: 'Error al guardar: ' + (err instanceof Error ? err.message : 'desconocido'),
        },
      ]);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="app-wrapper">
      <header className="app-header">
        <div className="logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="2" width="20" height="20" rx="2" />
            <path d="M8 2v6M16 2v6M2 12h6M2 17h6M16 12h6M16 17h6" />
          </svg>
          OSCEARA_UI
        </div>
        <nav>
          <Link href="/fichas" className="btn btn-secondary">Ver fichas creadas</Link>
          <a href="#datos">Datos personales</a>
          <a href="#familiares">Familiares</a>
          <a href="#resumen">Resumen</a>
        </nav>
      </header>

      <main className="app-main">
        <div className="section-card" id="datos">
          <h2>Datos personales del titular</h2>
          <p className="subtitle">
            Primera parte del formulario. Se recogen los datos básicos de la persona
            que va a ser inscrita en la obra social.
          </p>

          <div className="form-grid">
            {/* Datos principales */}
            <div className="field">
              <label htmlFor="apellido-nombre">Apellido y nombre *</label>
              <input
                id="apellido-nombre"
                className="input"
                value={apellidoNombre}
                onChange={(e) => setApellidoNombre(e.target.value)}
                placeholder="Apellido, nombre completo"
              />
            </div>

            <div className="field">
              <label htmlFor="fecha-nac">Fecha de nacimiento *</label>
              <input
                id="fecha-nac"
                className="input"
                type="date"
                value={fechaNacimiento}
                onChange={(e) => setFechaNacimiento(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="tipo-doc">Tipo de documento *</label>
              <select
                id="tipo-doc"
                className="select"
                value={tipoDocumento}
                onChange={(e) => setTipoDocumento(e.target.value as TipoDocumento)}
              >
                {TIPOS_DOCUMENTO.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="nro-doc">Número de documento *</label>
              <input
                id="nro-doc"
                className="input"
                value={numeroDocumento}
                onChange={(e) => setNumeroDocumento(e.target.value)}
                placeholder="Sin puntos ni guiones"
              />
            </div>

            <div className="field">
              <label>Sexo *</label>
              <div className="radio-group">
                {SEXOS.map((s) => (
                  <label key={s.value}>
                    <input
                      type="radio"
                      name="sexo"
                      value={s.value}
                      checked={sexo === s.value}
                      onChange={() => setSexo(s.value as Sexo)}
                    />
                    {s.label}
                  </label>
                ))}
              </div>
            </div>

            <div className="field">
              <label htmlFor="nac">Nacionalidad</label>
              <input
                id="nac"
                className="input"
                value={nacionalidad}
                onChange={(e) => setNacionalidad(e.target.value)}
                placeholder="P. ej. Argentina, Paraguaya..."
              />
            </div>

            <div className="field">
              <label htmlFor="estado-civil">Estado civil</label>
              <select
                id="estado-civil"
                className="select"
                value={estadoCivil}
                onChange={(e) => setEstadoCivil(e.target.value)}
              >
                {ESTADOS_CIVIL.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="tel1">Teléfono 1 *</label>
              <input
                id="tel1"
                className="input"
                value={telefono1}
                onChange={(e) => setTelefono1(e.target.value)}
                placeholder="Ej: 11 1234-5678"
              />
            </div>

            <div className="field">
              <label htmlFor="tel2">Teléfono 2 <span className="hint">(opcional)</span></label>
              <input
                id="tel2"
                className="input"
                value={telefono2}
                onChange={(e) => setTelefono2(e.target.value)}
                placeholder="Ej: 15 8765-4321"
              />
            </div>
          </div>

          {/* Domicilio real */}
          <div className="field">
            <label htmlFor="dom-real-calle">Domicilio real</label>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="dom-real-calle">Calle *</label>
                <input
                  id="dom-real-calle"
                  className="input"
                  value={domRealCalle}
                  onChange={(e) => setDomRealCalle(e.target.value)}
                  placeholder="Indicar calle"
                />
              </div>
              <div className="field">
                <label htmlFor="dom-real-nro">Número <span className="hint">(opcional)</span></label>
                <input
                  id="dom-real-nro"
                  className="input"
                  value={domRealNumero}
                  onChange={(e) => setDomRealNumero(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-real-piso">Piso <span className="hint">(opcional)</span></label>
                <input
                  id="dom-real-piso"
                  className="input"
                  value={domRealPiso}
                  onChange={(e) => setDomRealPiso(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-real-dto">Dto <span className="hint">(opcional)</span></label>
                <input
                  id="dom-real-dto"
                  className="input"
                  value={domRealDto}
                  onChange={(e) => setDomRealDto(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-real-entre">Entre calles <span className="hint">(opcional)</span></label>
                <input
                  id="dom-real-entre"
                  className="input"
                  value={domRealEntre}
                  onChange={(e) => setDomRealEntre(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-real-loc">Localidad *</label>
                <input
                  id="dom-real-loc"
                  className="input"
                  value={domRealLocalidad}
                  onChange={(e) => setDomRealLocalidad(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-real-cp">Código postal *</label>
                <input
                  id="dom-real-cp"
                  className="input"
                  value={domRealCp}
                  onChange={(e) => setDomRealCp(e.target.value)}
                  placeholder="Ej: 1234"
                />
              </div>
              <div className="field">
                <label htmlFor="dom-real-part">Partido *</label>
                <input
                  id="dom-real-part"
                  className="input"
                  value={domRealPartido}
                  onChange={(e) => setDomRealPartido(e.target.value)}
                  placeholder="Ej: Capital"
                />
              </div>
              <div className="field">
                <label htmlFor="dom-real-prov">Provincia *</label>
                <select
                  id="dom-real-prov"
                  className="select"
                  value={domRealProvincia}
                  onChange={(e) => setDomRealProvincia(e.target.value)}
                >
                  {PROVINCIAS_ARGENTINA.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Domicilio local */}
          <div className="field">
            <label htmlFor="dom-loc-calle">Domicilio local</label>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="dom-loc-calle">Calle *</label>
                <input
                  id="dom-loc-calle"
                  className="input"
                  value={domLocalCalle}
                  onChange={(e) => setDomLocalCalle(e.target.value)}
                  placeholder="Indicar calle"
                />
              </div>
              <div className="field">
                <label htmlFor="dom-loc-nro">Número <span className="hint">(opcional)</span></label>
                <input
                  id="dom-loc-nro"
                  className="input"
                  value={domLocalNumero}
                  onChange={(e) => setDomLocalNumero(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-loc-piso">Piso <span className="hint">(opcional)</span></label>
                <input
                  id="dom-loc-piso"
                  className="input"
                  value={domLocalPiso}
                  onChange={(e) => setDomLocalPiso(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-loc-dto">Dto <span className="hint">(opcional)</span></label>
                <input
                  id="dom-loc-dto"
                  className="input"
                  value={domLocalDto}
                  onChange={(e) => setDomLocalDto(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-loc-entre">Entre calles <span className="hint">(opcional)</span></label>
                <input
                  id="dom-loc-entre"
                  className="input"
                  value={domLocalEntre}
                  onChange={(e) => setDomLocalEntre(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-loc-loc">Localidad *</label>
                <input
                  id="dom-loc-loc"
                  className="input"
                  value={domLocalLocalidad}
                  onChange={(e) => setDomLocalLocalidad(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-loc-cp">Código postal *</label>
                <input
                  id="dom-loc-cp"
                  className="input"
                  value={domLocalCp}
                  onChange={(e) => setDomLocalCp(e.target.value)}
                  placeholder="Ej: 1234"
                />
              </div>
              <div className="field">
                <label htmlFor="dom-loc-part">Partido *</label>
                <input
                  id="dom-loc-part"
                  className="input"
                  value={domLocalPartido}
                  onChange={(e) => setDomLocalPartido(e.target.value)}
                  placeholder="Ej: Capital"
                />
              </div>
              <div className="field">
                <label htmlFor="dom-loc-prov">Provincia *</label>
                <select
                  id="dom-loc-prov"
                  className="select"
                  value={domLocalProvincia}
                  onChange={(e) => setDomLocalProvincia(e.target.value)}
                >
                  {PROVINCIAS_ARGENTINA.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Ocupación */}
          <div className="field">
            <label htmlFor="lugar-trabajo">Lugar de trabajo</label>
            <input
              id="lugar-trabajo"
              className="input"
              value={lugarTrabajo}
              onChange={(e) => setLugarTrabajo(e.target.value)}
              placeholder="Empresa u organización"
            />
          </div>

          <div className="field">
            <label htmlFor="cuit">CUIT / CUIL</label>
            <input
              id="cuit"
              className="input"
              value={cuit}
              onChange={(e) => setCuit(e.target.value)}
              placeholder="Ej: 20-12345678-9"
            />
          </div>

          {/* Botones de acción */}
          <div className="button-group">
            <button
              className="btn btn-primary"
              onClick={manejarGuardar}
              disabled={guardando}
            >
              {guardando ? 'Guardando...' : `Guardar ficha ${fichaNumero ?? ''}`}
            </button>
            <button className="btn btn-secondary">
              Continuar a salud
            </button>
          </div>

          {/* Mensajes */}
          {mensajes.length > 0 && (
            <div className="messages">
              {mensajes.map((m, i) => (
                <div key={i} className={`message ${m.type}`}>
                  <span>{m.text}</span>
                </div>
              ))}
            </div>
          )}

          {/* Ficha generada */}
          <div className="ficha-badge">
            <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18">
              <path d="M8 2a1 1 0 0 1 1 1v1.586l1.414-1.414A1 1 0 0 1 10.914 4L11 5.586l-1.414-1.414A1 1 0 0 1 9.586 4v1.586a1 1 0 0 1-1-1H8zm2 5.586L10 10.414l1.414-1.414a1 1 0 0 1 1.414 1.414L11 10.414l1.414-1.414a1 1 0 0 1 1.414 1.414l-1.414 1.414a1 1 0 0 1-1.414 0L12 11.414V14a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1V10zm-2 3a1 1 0 0 1 1 1v1.586l1.414-1.414a1 1 0 0 1 1.414 1.414L13 12.414l1.414-1.414a1 1 0 0 1 1.414 1.414l-1.414 1.414a1 1 0 0 1-1.414 0L14 15.414v1.586a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1V14.414l-1.414 1.414a1 1 0 0 1-1.414-1.414L12.586 16H11a1 1 0 0 1-1-1V12z" />
            </svg>
            {fichaNumero && expedienteNumero ? (
              <>
                Ficha {fichaNumero} · Expediente {expedienteNumero}
              </>
            ) : (
              'Cargando ficha...'
            )}
          </div>
        </div>

        {/* Familiares */}
        <div className="section-card" id="familiares">
          <h2>Familiares de emergencia</h2>
          <p className="subtitle">
            Agregue hasta 6 personas que puedan ser contactadas en caso de urgencia.
            Se usan solo para llamadas de emergencia.
          </p>

          <div className="familiares-list">
            {familiares.map((f) => (
              <div key={f.id} className="fila">
                <div className="field">
                  <label htmlFor={`par-${f.id}`}>Parentesco</label>
                  <select
                    id={`par-${f.id}`}
                    className="select"
                    value={f.parentesco}
                    onChange={(e) => cambiarParentesco(f.id, e.target.value as Parentesco)}
                  >
                    {PARENTECES.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor={`nome-${f.id}`}>Apellido y nombre *</label>
                  <input
                    id={`nome-${f.id}`}
                    className="input"
                    value={f.apellidoNombre}
                    onChange={(e) => actualizarFamiliar(f.id, 'apellidoNombre', e.target.value)}
                    placeholder="Apellido, nombre"
                  />
                </div>
                <div className="field">
                  <label htmlFor={`edad-${f.id}`}>Edad</label>
                  <input
                    id={`edad-${f.id}`}
                    className="input"
                    value={f.edad}
                    onChange={(e) => actualizarFamiliar(f.id, 'edad', e.target.value)}
                    placeholder="Ej: 45"
                  />
                </div>
                <div className="field">
                  <label htmlFor={`cuil-${f.id}`}>CUIL *</label>
                  <input
                    id={`cuil-${f.id}`}
                    className="input"
                    value={f.cuil}
                    onChange={(e) => actualizarFamiliar(f.id, 'cuil', e.target.value)}
                    placeholder="Ej: 20-12345678-9"
                  />
                </div>
                <div className="field">
                  <label htmlFor={`tel-${f.id}`}>Teléfono *</label>
                  <input
                    id={`tel-${f.id}`}
                    className="input"
                    value={f.telefono}
                    onChange={(e) => actualizarFamiliar(f.id, 'telefono', e.target.value)}
                    placeholder="Ej: 15 1234-5678"
                  />
                </div>
                <button
                  className="remove-btn"
                  onClick={() => quitarFamiliar(f.id)}
                  aria-label={`Quitar familiar ${f.apellidoNombre || 'sin nombre'}`}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <button className="add-row" onClick={agregarFamiliar}>
            + Agregar familiar
          </button>

          <div className="field">
            <label htmlFor="observaciones">Observaciones generales</label>
            <textarea
              id="observaciones"
              className="textarea"
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Notas, situaciones especiales, etc."
            />
          </div>
        </div>

        {/* Resumen rápido */}
        <div className="section-card" id="resumen">
          <h2>Resumen de la ficha</h2>
          <div className="form-grid">
            <div className="field">
              <label>Ficha</label>
              <div className="ficha-badge">
                <span className="badge-number">{fichaNumero ?? 'Cargando'}</span>
              </div>
            </div>
            <div className="field">
              <label>Expediente</label>
              <div className="ficha-badge">
                <span className="badge-number">{expedienteNumero ?? 'Cargando'}</span>
              </div>
            </div>
            <div className="field">
              <label>Fecha de registro</label>
              <div className="input">{fechaRegistro ?? '—'}</div>
            </div>
            <div className="field">
              <label>Apellido y nombre</label>
              <div className="input">{apellidoNombre || '—'}</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
